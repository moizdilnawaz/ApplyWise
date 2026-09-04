import {z} from "zod";
import {isDemoMode} from "@/lib/env";
import {demoApplications} from "@/lib/demo-data";
import {requireUserId} from "@/lib/supabase/server";

const idSchema=z.string().uuid();

export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  if(isDemoMode){const application=demoApplications.find(item=>item.id===id)??demoApplications[0];return Response.json({application:{...application,jobId:"demo",notes:"",resumeVersionId:"demo",hasKit:true,events:[{eventType:"application_created",details:{},eventAt:null,createdAt:new Date().toISOString()}]}})}
  try{
    const applicationId=idSchema.parse(id);
    const {supabase}=await requireUserId();
    const {data,error}=await supabase.from("applications").select("id,job_id,status,notes,updated_at,applied_at,jobs(company,title,location,job_analyses(score)),application_events(event_type,details,event_at,created_at)").eq("id",applicationId).single();
    if(error)throw error;
    const job=Array.isArray(data.jobs)?data.jobs[0]:data.jobs;
    const {data:kit,error:kitError}=await supabase.from("application_kits").select("resume_version_id").eq("job_id",data.job_id).maybeSingle();if(kitError)throw kitError;
    return Response.json({application:{id:data.id,jobId:data.job_id,status:data.status,notes:data.notes,updatedAt:data.updated_at,appliedAt:data.applied_at,company:job?.company??"",role:job?.title??"",location:job?.location??"",matchScore:job?.job_analyses?.[0]?.score??0,resumeVersionId:kit?.resume_version_id??null,hasKit:Boolean(kit),events:(data.application_events??[]).sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime()).map(event=>({eventType:event.event_type,details:event.details,eventAt:event.event_at,createdAt:event.created_at}))}},{headers:{"Cache-Control":"private, no-store"}});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Application not found"},{status:error instanceof z.ZodError?400:404})}
}
