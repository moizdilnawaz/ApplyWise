import {isDemoMode} from "@/lib/env";
import {requireUserId} from "@/lib/supabase/server";

const operations=["job_analysis","resume_tailoring","application_kit"] as const;
type Operation=typeof operations[number];

function limits(plan:"free"|"pro"|"founding"):Record<Operation,number>{return plan==="free"?{job_analysis:2,resume_tailoring:1,application_kit:1}:{job_analysis:30,resume_tailoring:15,application_kit:15}}
function initials(name:string){return name.trim().split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()??"").join("")||"AW"}

export async function GET(){
  if(isDemoMode)return Response.json({profile:{fullName:"Muhammad Khan",email:"demo@applywise.pk",initials:"MK",onboardingCompleted:true},subscription:{plan:"free",status:"active",renewsAt:null,endsAt:null},usage:{job_analysis:{used:1,limit:2,remaining:1},resume_tailoring:{used:0,limit:1,remaining:1},application_kit:{used:0,limit:1,remaining:1}}});
  try{
    const {supabase}=await requireUserId();
    const monthStart=new Date();monthStart.setUTCDate(1);monthStart.setUTCHours(0,0,0,0);
    const [{data:userData,error:userError},{data:profile,error:profileError},{data:subscription,error:subscriptionError},{data:ledger,error:ledgerError}]=await Promise.all([
      supabase.auth.getUser(),
      supabase.from("profiles").select("full_name,onboarding_completed").single(),
      supabase.from("subscriptions").select("plan,status,renews_at,ends_at").single(),
      supabase.from("usage_ledger").select("operation,units").gte("created_at",monthStart.toISOString()).in("operation",operations),
    ]);
    if(userError||profileError||subscriptionError||ledgerError)throw userError??profileError??subscriptionError??ledgerError;
    const plan=subscription.plan;const allowance=limits(plan);const used=Object.fromEntries(operations.map(operation=>[operation,0])) as Record<Operation,number>;
    for(const entry of ledger??[])if(operations.includes(entry.operation as Operation))used[entry.operation as Operation]-=entry.units;
    const usage=Object.fromEntries(operations.map(operation=>[operation,{used:Math.max(0,used[operation]),limit:allowance[operation],remaining:Math.max(0,allowance[operation]-used[operation])}])) as Record<Operation,{used:number;limit:number;remaining:number}>;
    return Response.json({profile:{fullName:profile.full_name||"ApplyWise user",email:userData.user.email??"",initials:initials(profile.full_name),onboardingCompleted:profile.onboarding_completed},subscription:{plan,status:subscription.status,renewsAt:subscription.renews_at,endsAt:subscription.ends_at},usage},{headers:{"Cache-Control":"private, no-store"}});
  }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not load account summary"},{status:401})}
}
