import {z} from "zod";
import {isDemoMode} from "@/lib/env";
import {requireUserId} from "@/lib/supabase/server";

const urlField=z.union([z.literal(""),z.string().url().max(500)]);
const schema=z.object({
  fullName:z.string().trim().max(200),
  headline:z.string().trim().max(200),
  phone:z.string().trim().max(50),
  linkedinUrl:urlField,
  githubUrl:urlField,
  portfolioUrl:urlField,
  targetRoles:z.array(z.string().trim().min(1).max(100)).max(10),
  preferredLocations:z.array(z.string().trim().min(1).max(100)).max(10),
  currentLevel:z.enum(["","entry","mid","senior","lead"]),
  onboardingCompleted:z.boolean(),
});

const demoProfile={fullName:"Muhammad Khan",headline:"Senior Frontend Engineer",phone:"",linkedinUrl:"https://linkedin.com/in/muhammad-khan",githubUrl:"",portfolioUrl:"",targetRoles:["Senior Frontend Engineer"],preferredLocations:["Pakistan","Remote","UAE"],currentLevel:"senior" as const,onboardingCompleted:true};

function mapProfile(row:{full_name:string;headline:string;phone:string;linkedin_url:string;github_url:string;portfolio_url:string;target_roles:string[];preferred_locations:string[];current_level:string;onboarding_completed:boolean}){
  return {fullName:row.full_name,headline:row.headline,phone:row.phone,linkedinUrl:row.linkedin_url,githubUrl:row.github_url,portfolioUrl:row.portfolio_url,targetRoles:row.target_roles,preferredLocations:row.preferred_locations,currentLevel:row.current_level,onboardingCompleted:row.onboarding_completed};
}

function errorMessage(error:unknown){
  if(error instanceof Error)return error.message;
  if(error&&typeof error==="object"&&"message" in error&&typeof error.message==="string")return error.message;
  return "";
}

export async function GET(){
  if(isDemoMode)return Response.json({profile:demoProfile});
  try{
    const {supabase}=await requireUserId();
    const {data,error}=await supabase.from("profiles").select("full_name,headline,phone,linkedin_url,github_url,portfolio_url,target_roles,preferred_locations,current_level,onboarding_completed").single();
    if(error)throw error;
    return Response.json({profile:mapProfile(data)},{headers:{"Cache-Control":"private, no-store"}});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not load profile"},{status:401})}
}

export async function PATCH(request:Request){
  try{
    const body=schema.parse(await request.json());
    if(isDemoMode)return Response.json({profile:body});
    const {supabase,userId}=await requireUserId();
    const {data,error}=await supabase.from("profiles").update({full_name:body.fullName,headline:body.headline,phone:body.phone,linkedin_url:body.linkedinUrl,github_url:body.githubUrl,portfolio_url:body.portfolioUrl,target_roles:[...new Set(body.targetRoles)],preferred_locations:[...new Set(body.preferredLocations)],current_level:body.currentLevel,onboarding_completed:body.onboardingCompleted,updated_at:new Date().toISOString()}).eq("user_id",userId).select("full_name,headline,phone,linkedin_url,github_url,portfolio_url,target_roles,preferred_locations,current_level,onboarding_completed").single();
    if(error)throw error;
    return Response.json({profile:mapProfile(data)});
  }catch(error){
    const message=errorMessage(error);
    const unauthorized=message==="Unauthorized";
    if(!unauthorized&&!(error instanceof z.ZodError))console.error("Could not save profile",error);
    const publicMessage=error instanceof z.ZodError?"Profile details are invalid":unauthorized?"Your session expired. Please sign in again.":process.env.NODE_ENV==="development"&&message?`Could not save profile: ${message}`:"Could not save profile";
    return Response.json({error:publicMessage},{status:error instanceof z.ZodError?400:unauthorized?401:500,headers:{"Cache-Control":"private, no-store","X-ApplyWise-Auth":"cookie"}});
  }
}
