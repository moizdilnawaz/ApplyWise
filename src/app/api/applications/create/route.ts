import {z} from "zod";
import {isDemoMode} from "@/lib/env";
import {createAdminClient,requireUserId} from "@/lib/supabase/server";

const schema=z.object({jobId:z.string().uuid(),status:z.enum(["interested","tailoring","applied"]).default("tailoring")});

export async function POST(request:Request){
  try{
    const input=await request.json();
    if(isDemoMode)return Response.json({application:{id:"app-1",status:typeof input==="object"&&input&&"status" in input?String(input.status):"tailoring"}},{status:201});
    const body=schema.parse(input);
    const {userId}=await requireUserId();
    const {data,error}=await createAdminClient().rpc("log_application_atomic",{requested_user_id:userId,requested_job_id:body.jobId,requested_status:body.status});if(error)throw error;
    const application=data?.[0];if(!application)throw new Error("The application could not be logged.");
    return Response.json({application},{status:201});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not log application"},{status:error instanceof z.ZodError?400:500})}
}
