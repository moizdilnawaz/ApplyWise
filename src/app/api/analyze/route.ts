import {createHash} from "node:crypto";
import {z} from "zod";
import {analyzeJob} from "@/lib/ai/provider";
import {completeRun,failAndRefundRun,reserveBillableRun} from "@/lib/ai/run-ledger";
import {demoAnalysis} from "@/lib/demo-data";
import {env,isDemoMode} from "@/lib/env";
import {calculateMatchScore} from "@/lib/scoring";
import {createAdminClient,requireUserId} from "@/lib/supabase/server";
import type {Json} from "@/lib/supabase/database.types";
import type {CareerFact,JobAnalysis,Requirement,ScoreBreakdown} from "@/lib/types";

const promptVersion="analysis-v2";
const requestSchema=z.object({description:z.string().trim().min(100).max(30000),company:z.string().trim().max(200).default(""),role:z.string().trim().min(2).max(200),location:z.string().trim().max(200).default("")});

function mapFacts(rows:Array<{id:string;kind:CareerFact["kind"];label:string;detail:string;source_excerpt:string;confidence:number;verification_state:CareerFact["verificationState"];usable:boolean}>):CareerFact[]{return rows.map(row=>({id:row.id,kind:row.kind,label:row.label,detail:row.detail,sourceExcerpt:row.source_excerpt,confidence:Number(row.confidence),verificationState:row.verification_state,usable:row.usable}))}

async function loadCached(supabase:Awaited<ReturnType<typeof requireUserId>>["supabase"],cacheKey:string){
  const {data:analysis,error}=await supabase.from("job_analyses").select("id,job_id,score_breakdown,requirements,cautions").eq("cache_key",cacheKey).maybeSingle();if(error)throw error;if(!analysis)return null;
  const {data:job,error:jobError}=await supabase.from("jobs").select("company,title,location").eq("id",analysis.job_id).single();if(jobError)throw jobError;
  const payload:JobAnalysis={id:analysis.id,jobId:analysis.job_id,role:job.title,company:job.company,location:job.location,requirements:analysis.requirements as unknown as Requirement[],cautions:analysis.cautions as unknown as string[],score:analysis.score_breakdown as unknown as ScoreBreakdown};
  return payload;
}

export async function POST(request:Request){
  try{
    const body=requestSchema.parse(await request.json());
    if(isDemoMode)return Response.json({...demoAnalysis,jobId:"demo"});
    const {supabase,userId}=await requireUserId();
    const {data:rows,error:factsError}=await supabase.from("career_facts").select("id,kind,label,detail,source_excerpt,confidence,verification_state,usable").eq("verification_state","verified").eq("usable",true).order("created_at");if(factsError)throw factsError;
    const facts=mapFacts(rows??[]);if(!facts.length)return Response.json({error:"Verify at least one career fact before analyzing a job."},{status:409});
    const normalizedDescription=body.description.replace(/\s+/g," ").trim();
    const cacheKey=createHash("sha256").update(JSON.stringify({company:body.company.toLowerCase(),role:body.role.toLowerCase(),location:body.location.toLowerCase(),description:normalizedDescription,facts:facts.map(f=>({id:f.id,detail:f.detail,sourceExcerpt:f.sourceExcerpt})),provider:env.AI_PROVIDER,model:env.OLLAMA_MODEL,promptVersion})).digest("hex");
    const cached=await loadCached(supabase,cacheKey);if(cached)return Response.json({...cached,cached:true});
    const run=await reserveBillableRun(userId,"job_analysis",promptVersion);
    let jobId:string|undefined;
    try{
      const result=await analyzeJob({...body,description:normalizedDescription,facts});
      const score=calculateMatchScore(result.requirements,Math.min(100,facts.length*12));
      const admin=createAdminClient();
      const {data:job,error:jobError}=await admin.from("jobs").insert({user_id:userId,company:body.company,title:body.role,location:body.location,raw_description:body.description,normalized:{requirements:result.requirements} as Json}).select("id").single();if(jobError)throw jobError;jobId=job.id;
      const {data:analysis,error:analysisError}=await admin.from("job_analyses").insert({user_id:userId,job_id:job.id,score:score.overall,score_breakdown:score as unknown as Json,requirements:result.requirements as unknown as Json,cautions:result.cautions as Json,cache_key:cacheKey,model:env.OLLAMA_MODEL,prompt_version:promptVersion}).select("id").single();
      if(analysisError){
        if(analysisError.code==="23505"){await admin.from("jobs").delete().eq("id",job.id).eq("user_id",userId);await failAndRefundRun(run);const raced=await loadCached(supabase,cacheKey);if(raced)return Response.json({...raced,cached:true})}
        throw analysisError;
      }
      await completeRun(run);
      return Response.json({...result,id:analysis.id,jobId:job.id,score},{status:201});
    }catch(error){if(jobId)await createAdminClient().from("jobs").delete().eq("id",jobId).eq("user_id",userId);await failAndRefundRun(run);throw error}
  }catch(error){const message=error instanceof Error?error.message:"Analysis failed";return Response.json({error:message},{status:error instanceof z.ZodError?400:message.includes("allowance")?429:message.includes("disabled")||message.includes("safety limit")?503:500})}
}
