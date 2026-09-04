import {z} from "zod";
import {demoApplications} from "@/lib/demo-data";
import {isDemoMode} from "@/lib/env";
import {createAdminClient,requireUserId} from "@/lib/supabase/server";

const status=z.enum(["interested","tailoring","applied","screening","interview","offer","rejected","archived"]);
const eventSchema=z.object({type:z.enum(["follow_up_planned","interview_scheduled","manual_note"]),eventAt:z.string().datetime().nullable(),note:z.string().trim().max(1000).default("")});
const schema=z.object({id:z.string().uuid(),status:status.optional(),notes:z.string().max(10000).optional(),event:eventSchema.optional()}).refine(body=>body.status!==undefined||body.notes!==undefined||body.event!==undefined,"No application change supplied");

export async function GET(){
  if(isDemoMode)return Response.json({applications:demoApplications});
  try{
    const {supabase}=await requireUserId();
    const {data,error}=await supabase.from("applications").select("id,status,updated_at,jobs(company,title,location,job_analyses(score))").order("updated_at",{ascending:false});
    if(error)throw error;
    return Response.json({applications:(data??[]).map(row=>{const job=Array.isArray(row.jobs)?row.jobs[0]:row.jobs;return {id:row.id,status:row.status,company:job?.company??"",role:job?.title??"Untitled role",location:job?.location??"",matchScore:job?.job_analyses?.[0]?.score??0,updatedAt:new Date(row.updated_at).toLocaleDateString()}})});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not load applications"},{status:401})}
}

export async function PATCH(request:Request){
  try{
    const input=await request.json();
    if(isDemoMode)return Response.json({application:{id:typeof input?.id==="string"?input.id:"app-1",status:input?.status},event:input?.event??null});
    const body=schema.parse(input);
    const {userId}=await requireUserId();
    const {data,error}=await createAdminClient().rpc("update_application_atomic",{requested_user_id:userId,requested_application_id:body.id,requested_status:body.status,requested_notes:body.notes,requested_event_type:body.event?.type,requested_event_at:body.event?.eventAt??undefined,requested_event_note:body.event?.note});if(error)throw error;
    return Response.json(data);
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not update application"},{status:error instanceof z.ZodError?400:401})}
}
