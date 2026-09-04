import {createHash} from "node:crypto";
import {z} from "zod";
import {proposeTailoring,validateEditedClaim} from "@/lib/ai/provider";
import {completeRun,failAndRefundRun,reserveBillableRun} from "@/lib/ai/run-ledger";
import {demoChanges,demoFacts} from "@/lib/demo-data";
import {env,isDemoMode} from "@/lib/env";
import {createAdminClient,requireUserId} from "@/lib/supabase/server";
import {validateTailoringChange} from "@/lib/truth-guard";
import type {Json} from "@/lib/supabase/database.types";
import type {CareerFact,TailoringChange} from "@/lib/types";

const idSchema=z.string().uuid();
const decisionSchema=z.object({
  changeId:z.string().min(1),
  state:z.enum(["accepted","rejected"]),
  proposed:z.string().trim().min(10).max(1600).optional(),
});

function mapFacts(rows:Array<{id:string;kind:CareerFact["kind"];label:string;detail:string;source_excerpt:string;confidence:number;verification_state:CareerFact["verificationState"];usable:boolean}>):CareerFact[]{
  return rows.map(row=>({id:row.id,kind:row.kind,label:row.label,detail:row.detail,sourceExcerpt:row.source_excerpt,confidence:Number(row.confidence),verificationState:row.verification_state,usable:row.usable}));
}

function mapChange(row:{id:string;section:string;original_text:string;proposed_text:string;user_text:string|null;rationale:string;fact_ids:string[];decision:string}):TailoringChange{
  return {id:row.id,section:row.section as TailoringChange["section"],original:row.original_text,proposed:row.user_text??row.proposed_text,rationale:row.rationale,factIds:row.fact_ids,state:row.decision as TailoringChange["state"]};
}

async function loadPayload(supabase:Awaited<ReturnType<typeof requireUserId>>["supabase"],jobId:string){
  const {data:session,error:sessionError}=await supabase.from("tailoring_sessions").select("id,state,source_resume_version_id").eq("job_id",jobId).maybeSingle();
  if(sessionError)throw sessionError;
  if(!session)return null;
  const [{data:changes,error:changesError},{data:factRows,error:factsError}]=await Promise.all([
    supabase.from("tailoring_changes").select("id,section,original_text,proposed_text,user_text,rationale,fact_ids,decision").eq("session_id",session.id).order("created_at"),
    supabase.from("career_facts").select("id,kind,label,detail,source_excerpt,confidence,verification_state,usable").eq("verification_state","verified").eq("usable",true).order("created_at"),
  ]);
  if(changesError||factsError)throw changesError??factsError;
  return {sessionId:session.id,state:session.state,sourceResumeVersionId:session.source_resume_version_id,changes:(changes??[]).map(mapChange),facts:mapFacts(factRows??[])};
}

export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  if(isDemoMode)return Response.json({sessionId:"demo",state:"ready",sourceResumeVersionId:null,changes:demoChanges,facts:demoFacts});
  try{
    const jobId=idSchema.parse(id);
    const {supabase}=await requireUserId();
    const payload=await loadPayload(supabase,jobId);
    if(!payload)return Response.json({error:"Tailoring session not found"},{status:404});
    return Response.json(payload,{headers:{"Cache-Control":"private, no-store"}});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not load tailoring"},{status:error instanceof z.ZodError?400:500})}
}

export async function POST(_request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  if(isDemoMode)return Response.json({sessionId:"demo",state:"ready",sourceResumeVersionId:null,changes:demoChanges,facts:demoFacts});
  let run:Awaited<ReturnType<typeof reserveBillableRun>>|undefined;
  let sessionId:string|undefined;
  let userId:string|undefined;
  try{
    const jobId=idSchema.parse(id);
    const context=await requireUserId();
    const {supabase}=context;userId=context.userId;
    const existing=await loadPayload(supabase,jobId);
    if(existing&&["ready","consumed"].includes(existing.state))return Response.json(existing);
    if(existing&&["generating","kit_generating"].includes(existing.state))return Response.json({error:"This workflow is already generating. Try again shortly."},{status:409});
    run=await reserveBillableRun(userId,"resume_tailoring","tailoring-v2");
    const [{data:job,error:jobError},{data:factRows,error:factsError},{data:master,error:masterError}]=await Promise.all([
      supabase.from("jobs").select("raw_description").eq("id",jobId).single(),
      supabase.from("career_facts").select("id,kind,label,detail,source_excerpt,confidence,verification_state,usable").eq("verification_state","verified").eq("usable",true).order("created_at"),
      supabase.from("resumes").select("current_version_id").eq("kind","master").maybeSingle(),
    ]);
    if(jobError||factsError||masterError)throw jobError??factsError??masterError;
    const facts=mapFacts(factRows??[]);
    if(!facts.length)throw new Error("Verify at least one career fact before tailoring.");
    let resumeContent:unknown={facts};
    if(master?.current_version_id){const {data:version,error}=await supabase.from("resume_versions").select("content").eq("id",master.current_version_id).single();if(error)throw error;resumeContent=version.content}
    const factSetHash=createHash("sha256").update(JSON.stringify(facts.map(f=>({id:f.id,detail:f.detail,sourceExcerpt:f.sourceExcerpt})))).digest("hex");
    const admin=createAdminClient();
    const {data:session,error:sessionError}=await admin.from("tailoring_sessions").upsert({user_id:userId,job_id:jobId,source_resume_version_id:master?.current_version_id??null,state:"generating",fact_set_hash:factSetHash,model:env.OLLAMA_MODEL,prompt_version:"tailoring-v2",validation_version:"truth-guard-v1",updated_at:new Date().toISOString()},{onConflict:"user_id,job_id"}).select("id").single();
    if(sessionError)throw sessionError;sessionId=session.id;
    const result=await proposeTailoring({jobDescription:job.raw_description,resumeContent,facts});
    const generated=result.changes as TailoringChange[];
    const blocked=generated.find(change=>!validateTailoringChange(change,facts).valid);
    if(blocked)throw new Error(`Truth Guard blocked unsupported change ${blocked.id}`);
    const {error:deleteError}=await admin.from("tailoring_changes").delete().eq("session_id",session.id).eq("user_id",userId);if(deleteError)throw deleteError;
    const {data:rows,error:insertError}=await admin.from("tailoring_changes").insert(generated.map(change=>({user_id:userId!,session_id:session.id,section:change.section,original_text:change.original,proposed_text:change.proposed,rationale:change.rationale,fact_ids:change.factIds,decision:"pending",validated:true,validation_errors:[] as Json}))).select("id,section,original_text,proposed_text,user_text,rationale,fact_ids,decision");
    if(insertError)throw insertError;
    const {error:readyError}=await admin.from("tailoring_sessions").update({state:"ready",updated_at:new Date().toISOString()}).eq("id",session.id).eq("user_id",userId);if(readyError)throw readyError;
    await completeRun(run);
    return Response.json({sessionId:session.id,state:"ready",sourceResumeVersionId:master?.current_version_id??null,changes:(rows??[]).map(mapChange),facts});
  }catch(error){
    if(userId&&sessionId)await createAdminClient().from("tailoring_sessions").update({state:"failed",updated_at:new Date().toISOString()}).eq("id",sessionId).eq("user_id",userId);
    if(run)await failAndRefundRun(run);
    const message=error instanceof Error?error.message:"Tailoring failed";
    return Response.json({error:message},{status:error instanceof z.ZodError?400:message.includes("allowance")?429:message.includes("disabled")||message.includes("safety limit")?503:500});
  }
}

export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  try{
    const body=decisionSchema.parse(await request.json());
    if(isDemoMode){const current=demoChanges.find(change=>change.id===body.changeId)??demoChanges[0];return Response.json({change:{...current,proposed:body.proposed??current.proposed,state:body.state}})}
    const jobId=idSchema.parse(id);const changeId=idSchema.parse(body.changeId);
    const {supabase,userId}=await requireUserId();
    const {data:change,error:changeError}=await supabase.from("tailoring_changes").select("id,session_id,section,original_text,proposed_text,user_text,rationale,fact_ids,decision,validated,validation_errors,edit_count").eq("id",changeId).single();
    if(changeError||!change)return Response.json({error:"Tailoring change not found"},{status:404});
    const {data:session,error:sessionError}=await supabase.from("tailoring_sessions").select("job_id,state").eq("id",change.session_id).single();
    if(sessionError||session.job_id!==jobId)return Response.json({error:"Tailoring change not found"},{status:404});
    if(session.state!=="ready")return Response.json({error:"Tailoring decisions are locked after kit generation"},{status:409});
    const {data:factRows,error:factsError}=await supabase.from("career_facts").select("id,kind,label,detail,source_excerpt,confidence,verification_state,usable").in("id",change.fact_ids).eq("verification_state","verified").eq("usable",true);
    if(factsError)throw factsError;
    const facts=mapFacts(factRows??[]);
    const currentText=change.user_text??change.proposed_text;
    const nextText=body.proposed??currentText;
    const edited=nextText!==currentText;
    if(edited&&change.edit_count>=10)return Response.json({error:"This proposal has reached its edit-validation limit."},{status:429});
    const candidate:TailoringChange={id:change.id,section:change.section as TailoringChange["section"],original:change.original_text,proposed:nextText,rationale:change.rationale,factIds:change.fact_ids,state:body.state};
    const deterministic=validateTailoringChange(candidate,facts);
    let semantic={supported:true,reasons:[] as string[],factIds:change.fact_ids};
    if(edited&&body.state==="accepted")semantic=await validateEditedClaim({proposed:nextText,facts});
    const semanticIdsValid=semantic.factIds.length>0&&semantic.factIds.every(factId=>change.fact_ids.includes(factId));
    const reasons=[...deterministic.reasons,...semantic.reasons,...(!semanticIdsValid&&edited&&body.state==="accepted"?["Edited text was not linked to the approved evidence set."]:[])];
    const valid=deterministic.valid&&semantic.supported&&(!edited||body.state!=="accepted"||semanticIdsValid);
    if(body.state==="accepted"&&!valid)return Response.json({error:"Truth Guard rejected this edit.",reasons},{status:422});
    const admin=createAdminClient();
    const {data:updated,error:updateError}=await admin.from("tailoring_changes").update({decision:body.state,user_text:edited?nextText:change.user_text,validated:body.state==="accepted"?valid:change.validated,validation_errors:reasons as Json,edit_count:edited?change.edit_count+1:change.edit_count,updated_at:new Date().toISOString()}).eq("id",change.id).eq("user_id",userId).select("id,section,original_text,proposed_text,user_text,rationale,fact_ids,decision").single();
    if(updateError)throw updateError;
    return Response.json({change:mapChange(updated)});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not save tailoring decision"},{status:error instanceof z.ZodError?400:500})}
}
