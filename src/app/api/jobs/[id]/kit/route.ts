import {z} from "zod";
import {generateApplicationKit} from "@/lib/ai/provider";
import {completeRun,failAndRefundRun,reserveBillableRun} from "@/lib/ai/run-ledger";
import {isDemoMode} from "@/lib/env";
import {createAdminClient,requireUserId} from "@/lib/supabase/server";
import {validateClaimText,validateTailoringChange} from "@/lib/truth-guard";
import type {Json} from "@/lib/supabase/database.types";
import type {CareerFact,TailoringChange} from "@/lib/types";

const idSchema=z.string().uuid();
const editSchema=z.object({coverLetter:z.string().min(20).max(12000).optional(),recruiterEmail:z.string().min(10).max(4000).optional(),linkedinMessage:z.string().min(10).max(2000).optional()}).refine(value=>Object.keys(value).length>0,"At least one artifact is required");
const demoKit={coverLetter:"Dear Hiring Team,\n\nI am applying for the Senior Frontend Engineer role. My verified experience includes React and TypeScript product work and a measured 35% page-load improvement.\n\nKind regards,\nMuhammad Khan",recruiterEmail:"Hi — I’ve applied for the Senior Frontend Engineer role. My recent work centers on React and TypeScript products, including a verified 35% page-load improvement.",linkedinMessage:"Hi — I’m interested in your Senior Frontend Engineer role. I work with React and TypeScript and recently improved page-load performance by 35%.",interviewQuestions:["Tell me about the performance improvement.","How do you collaborate with product and design?","How do you structure a Next.js application?"]};

function mapFacts(rows:Array<{id:string;kind:CareerFact["kind"];label:string;detail:string;source_excerpt:string;confidence:number;verification_state:CareerFact["verificationState"];usable:boolean}>):CareerFact[]{return rows.map(row=>({id:row.id,kind:row.kind,label:row.label,detail:row.detail,sourceExcerpt:row.source_excerpt,confidence:Number(row.confidence),verificationState:row.verification_state,usable:row.usable}))}

async function loadKit(supabase:Awaited<ReturnType<typeof requireUserId>>["supabase"],jobId:string){
  const [{data:kit,error:kitError},{data:job,error:jobError}]=await Promise.all([
    supabase.from("application_kits").select("cover_letter,recruiter_email,linkedin_message,interview_questions,resume_version_id,updated_at").eq("job_id",jobId).maybeSingle(),
    supabase.from("jobs").select("company,title,location").eq("id",jobId).maybeSingle(),
  ]);
  if(kitError||jobError)throw kitError??jobError;
  if(!job)return null;
  if(!kit)return {job,kit:null};
  return {job,kit:{coverLetter:kit.cover_letter,recruiterEmail:kit.recruiter_email,linkedinMessage:kit.linkedin_message,interviewQuestions:kit.interview_questions as unknown as string[]},resumeVersionId:kit.resume_version_id,updatedAt:kit.updated_at};
}

export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  if(isDemoMode)return Response.json({job:{company:"Orbit Systems",title:"Senior Frontend Engineer",location:"Remote · EMEA"},kit:demoKit,resumeVersionId:"demo"});
  try{
    const jobId=idSchema.parse(id);
    const {supabase}=await requireUserId();
    const payload=await loadKit(supabase,jobId);
    if(!payload)return Response.json({error:"Job not found"},{status:404});
    if(!payload.kit)return Response.json({error:"Application kit not found",job:payload.job},{status:404});
    return Response.json(payload,{headers:{"Cache-Control":"private, no-store"}});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not load application kit"},{status:error instanceof z.ZodError?400:500})}
}

export async function POST(_request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  if(isDemoMode)return Response.json({job:{company:"Orbit Systems",title:"Senior Frontend Engineer",location:"Remote · EMEA"},kit:demoKit,resumeVersionId:"demo"});
  let run:Awaited<ReturnType<typeof reserveBillableRun>>|undefined;
  let sessionId:string|undefined;
  let resumeId:string|undefined;
  let userId:string|undefined;
  try{
    const jobId=idSchema.parse(id);
    const context=await requireUserId();const {supabase}=context;userId=context.userId;
    const existing=await loadKit(supabase,jobId);if(existing?.kit)return Response.json(existing);
    const [{data:job,error:jobError},{data:session,error:sessionError},{data:factRows,error:factsError}]=await Promise.all([
      supabase.from("jobs").select("company,title,location,raw_description").eq("id",jobId).single(),
      supabase.from("tailoring_sessions").select("id,state").eq("job_id",jobId).single(),
      supabase.from("career_facts").select("id,kind,label,detail,source_excerpt,confidence,verification_state,usable").eq("verification_state","verified").eq("usable",true),
    ]);
    if(jobError||sessionError||factsError)throw jobError??sessionError??factsError;
    if(session.state!=="ready")return Response.json({error:session.state==="kit_generating"?"The application kit is already generating.":"Complete tailoring review before generating a kit."},{status:409});
    sessionId=session.id;
    const {data:rows,error:changesError}=await supabase.from("tailoring_changes").select("id,section,original_text,proposed_text,user_text,rationale,fact_ids,decision,validated").eq("session_id",session.id).order("created_at");if(changesError)throw changesError;
    if((rows??[]).some(change=>change.decision==="pending"))return Response.json({error:"Accept or reject every tailoring proposal first."},{status:409});
    const facts=mapFacts(factRows??[]);
    const accepted=(rows??[]).filter(change=>change.decision==="accepted").map(change=>({id:change.id,section:change.section as TailoringChange["section"],original:change.original_text,proposed:change.user_text??change.proposed_text,rationale:change.rationale,factIds:change.fact_ids,state:"accepted" as const,validated:change.validated}));
    const blocked=accepted.find(change=>!change.validated||!validateTailoringChange(change,facts).valid);if(blocked)throw new Error("Truth Guard rejected an accepted change that no longer matches verified evidence.");
    const admin=createAdminClient();
    const {data:claim,error:claimError}=await admin.from("tailoring_sessions").update({state:"kit_generating",updated_at:new Date().toISOString()}).eq("id",session.id).eq("user_id",userId).eq("state","ready").select("id").maybeSingle();
    if(claimError)throw claimError;if(!claim)return Response.json({error:"The application kit is already generating."},{status:409});
    run=await reserveBillableRun(userId,"application_kit","kit-v2");
    const acceptedChanges=accepted.map(change=>({id:change.id,section:change.section,original:change.original,proposed:change.proposed,rationale:change.rationale,factIds:change.factIds,state:change.state}));
    const kit=await generateApplicationKit({company:job.company,role:job.title,jobDescription:job.raw_description,facts,acceptedChanges});
    const allowedContext=job.company+" "+job.title;
    const unsafeArtifact=[kit.coverLetter,kit.recruiterEmail,kit.linkedinMessage].map(text=>validateClaimText(text,facts,allowedContext)).find(result=>!result.valid);
    if(unsafeArtifact)throw new Error("Truth Guard rejected generated application-kit content: "+unsafeArtifact.reasons.join(" "));
    const {data:resume,error:resumeError}=await admin.from("resumes").insert({user_id:userId,name:`${job.title} · ${job.company}`,kind:"job_specific"}).select("id").single();if(resumeError)throw resumeError;resumeId=resume.id;
    const {data:version,error:versionError}=await admin.from("resume_versions").insert({user_id:userId,resume_id:resume.id,job_id:jobId,version:1,content:{facts} as unknown as Json,accepted_changes:acceptedChanges as unknown as Json,template:"clean"}).select("id").single();if(versionError)throw versionError;
    const {error:resumeUpdateError}=await admin.from("resumes").update({current_version_id:version.id,updated_at:new Date().toISOString()}).eq("id",resume.id).eq("user_id",userId);if(resumeUpdateError)throw resumeUpdateError;
    const {error:kitError}=await admin.from("application_kits").insert({user_id:userId,job_id:jobId,resume_version_id:version.id,cover_letter:kit.coverLetter,recruiter_email:kit.recruiterEmail,linkedin_message:kit.linkedinMessage,interview_questions:kit.interviewQuestions as Json,accepted_changes:acceptedChanges as unknown as Json}).select("id").single();if(kitError)throw kitError;
    const {error:consumedError}=await admin.from("tailoring_sessions").update({state:"consumed",updated_at:new Date().toISOString()}).eq("id",session.id).eq("user_id",userId);if(consumedError)throw consumedError;
    await completeRun(run);
    return Response.json({job:{company:job.company,title:job.title,location:job.location},kit,resumeVersionId:version.id},{status:201});
  }catch(error){
    if(userId&&resumeId)await createAdminClient().from("resumes").delete().eq("id",resumeId).eq("user_id",userId);
    if(userId&&sessionId)await createAdminClient().from("tailoring_sessions").update({state:"ready",updated_at:new Date().toISOString()}).eq("id",sessionId).eq("user_id",userId).eq("state","kit_generating");
    if(run)await failAndRefundRun(run);
    const message=error instanceof Error?error.message:"Kit generation failed";
    return Response.json({error:message},{status:error instanceof z.ZodError?400:message.includes("allowance")?429:message.includes("disabled")||message.includes("safety limit")?503:500});
  }
}

export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  try{
    const body=editSchema.parse(await request.json());
    if(isDemoMode)return Response.json({kit:{...demoKit,...body}});
    const jobId=idSchema.parse(id);
    const {supabase,userId}=await requireUserId();
    const [{data:existing,error},{data:job,error:jobError},{data:factRows,error:factsError}]=await Promise.all([
      supabase.from("application_kits").select("id").eq("job_id",jobId).single(),
      supabase.from("jobs").select("company,title").eq("id",jobId).single(),
      supabase.from("career_facts").select("id,kind,label,detail,source_excerpt,confidence,verification_state,usable").eq("verification_state","verified").eq("usable",true),
    ]);
    if(error||!existing)return Response.json({error:"Application kit not found"},{status:404});
    if(jobError||factsError)throw jobError??factsError;
    const facts=mapFacts(factRows??[]);
    const allowedContext=job.company+" "+job.title;
    const unsafeEdit=Object.values(body).map(text=>validateClaimText(text,facts,allowedContext)).find(result=>!result.valid);
    if(unsafeEdit)return Response.json({error:"Truth Guard rejected this edit.",reasons:unsafeEdit.reasons},{status:422});
    const updates={...(body.coverLetter!==undefined&&{cover_letter:body.coverLetter}),...(body.recruiterEmail!==undefined&&{recruiter_email:body.recruiterEmail}),...(body.linkedinMessage!==undefined&&{linkedin_message:body.linkedinMessage}),updated_at:new Date().toISOString()};
    const {data:kit,error:updateError}=await createAdminClient().from("application_kits").update(updates).eq("id",existing.id).eq("user_id",userId).select("cover_letter,recruiter_email,linkedin_message,interview_questions").single();if(updateError)throw updateError;
    return Response.json({kit:{coverLetter:kit.cover_letter,recruiterEmail:kit.recruiter_email,linkedinMessage:kit.linkedin_message,interviewQuestions:kit.interview_questions as unknown as string[]}});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not save application kit"},{status:error instanceof z.ZodError?400:500})}
}
