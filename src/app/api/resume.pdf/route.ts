import {isDemoMode} from "@/lib/env";
import {demoChanges,demoFacts} from "@/lib/demo-data";
import {buildResumePdf,type ResumeHighlight} from "@/lib/resume-pdf";
import {requireUserId} from "@/lib/supabase/server";
import type {CareerFact} from "@/lib/types";

export const runtime="nodejs";

const highlightSections=new Set<ResumeHighlight["section"]>(["summary","skills","experience","projects"]);

function parseHighlights(value:unknown):ResumeHighlight[]{
  if(!Array.isArray(value))return [];
  return value.flatMap(item=>{
    if(!item||typeof item!=="object"||!("proposed" in item))return [];
    const proposed=String((item as {proposed:unknown}).proposed).trim();
    const rawSection="section" in item?String((item as {section:unknown}).section):"summary";
    if(!proposed||!highlightSections.has(rawSection as ResumeHighlight["section"]))return [];
    return [{section:rawSection as ResumeHighlight["section"],text:proposed}];
  });
}

export async function GET(request:Request){
  try{
    let profile={name:"Muhammad Khan",headline:"Frontend Engineer",email:"muhammad@example.com",phone:"+92 300 1234567",location:"Karachi, Pakistan",linkedinUrl:"linkedin.com/in/muhammad-khan",githubUrl:"github.com/muhammad-khan",portfolioUrl:""};
    let facts:CareerFact[]=demoFacts.filter(f=>f.verificationState==="verified"&&f.usable);
    let highlights:ResumeHighlight[]=demoChanges.filter(c=>c.state!=="rejected").map(c=>({section:c.section,text:c.proposed}));

    if(!isDemoMode){
      const {supabase}=await requireUserId();
      const requested=new URL(request.url).searchParams.get("version");
      const [{data:profileRow,error:profileError},{data:rows,error:factsError},{data:userData,error:userError}]=await Promise.all([
        supabase.from("profiles").select("full_name,headline,phone,linkedin_url,github_url,portfolio_url,preferred_locations").single(),
        supabase.from("career_facts").select("id,kind,label,detail,source_excerpt,confidence,verification_state,usable").eq("verification_state","verified").eq("usable",true).order("created_at"),
        supabase.auth.getUser(),
      ]);
      if(profileError||factsError||userError)throw profileError??factsError??userError;
      profile={
        name:profileRow.full_name||"ApplyWise User",
        headline:profileRow.headline||"Professional",
        email:userData.user.email??"",
        phone:profileRow.phone,
        location:profileRow.preferred_locations.join(", "),
        linkedinUrl:profileRow.linkedin_url,
        githubUrl:profileRow.github_url,
        portfolioUrl:profileRow.portfolio_url,
      };
      facts=(rows??[]).map(row=>({id:row.id,kind:row.kind,label:row.label,detail:row.detail,sourceExcerpt:row.source_excerpt,confidence:Number(row.confidence),verificationState:row.verification_state,usable:row.usable})) as CareerFact[];

      let versionId=requested;
      if(!versionId){
        const {data:latest,error:latestError}=await supabase.from("resumes").select("current_version_id").not("current_version_id","is",null).order("updated_at",{ascending:false}).limit(1).maybeSingle();
        if(latestError)throw latestError;
        versionId=latest?.current_version_id??null;
      }
      if(versionId){
        const {data:version,error:versionError}=await supabase.from("resume_versions").select("accepted_changes").eq("id",versionId).single();
        if(versionError)throw versionError;
        highlights=parseHighlights(version.accepted_changes);
      }
    }

    const bytes=await buildResumePdf({...profile,facts,highlights});
    return new Response(Buffer.from(bytes),{headers:{"Content-Type":"application/pdf","Content-Disposition":"attachment; filename=applywise-ats-resume.pdf","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  }catch(error){
    const message=error instanceof Error?error.message:"Resume export failed";
    return Response.json({error:message},{status:message==="Unauthorized"?401:500});
  }
}
