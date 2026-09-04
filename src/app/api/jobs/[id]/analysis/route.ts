import {z} from "zod";
import {demoAnalysis} from "@/lib/demo-data";
import {isDemoMode} from "@/lib/env";
import {requireUserId} from "@/lib/supabase/server";
import type {JobAnalysis,Requirement,ScoreBreakdown} from "@/lib/types";

const idSchema=z.string().uuid();

export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  if(isDemoMode)return Response.json({analysis:{...demoAnalysis,jobId:id}});
  try{
    const jobId=idSchema.parse(id);
    const {supabase}=await requireUserId();
    const [{data:job,error:jobError},{data:analysis,error:analysisError}]=await Promise.all([
      supabase.from("jobs").select("id,company,title,location").eq("id",jobId).single(),
      supabase.from("job_analyses").select("id,score_breakdown,requirements,cautions").eq("job_id",jobId).order("created_at",{ascending:false}).limit(1).maybeSingle(),
    ]);
    if(jobError||!job)return Response.json({error:"Job not found"},{status:404});
    if(analysisError)throw analysisError;
    if(!analysis)return Response.json({error:"Analysis not found"},{status:404});
    const payload:JobAnalysis={
      id:analysis.id,
      jobId:job.id,
      role:job.title,
      company:job.company,
      location:job.location,
      requirements:analysis.requirements as unknown as Requirement[],
      cautions:analysis.cautions as unknown as string[],
      score:analysis.score_breakdown as unknown as ScoreBreakdown,
    };
    return Response.json({analysis:payload},{headers:{"Cache-Control":"private, no-store"}});
  }catch(error){
    const status=error instanceof z.ZodError?400:500;
    return Response.json({error:error instanceof Error?error.message:"Could not load analysis"},{status});
  }
}
