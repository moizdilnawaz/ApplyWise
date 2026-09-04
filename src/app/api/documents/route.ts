import {createHash,randomUUID} from "node:crypto";
import mammoth from "mammoth";
import {extractCareerFacts,extractResumeSections} from "@/lib/ai/provider";
import {isDemoMode} from "@/lib/env";
import {createAdminClient,requireUserId} from "@/lib/supabase/server";
import type {Json} from "@/lib/supabase/database.types";

const allowed=new Set(["application/pdf","application/vnd.openxmlformats-officedocument.wordprocessingml.document"]);

async function extractPdfText(bytes:Uint8Array){
  // pdf-parse bundles pdf.js, whose display layer references the browser globals
  // DOMMatrix/ImageData/Path2D. pdf-parse tries to polyfill them from
  // @napi-rs/canvas via process.getBuiltinModule(), which only exists on Node
  // >=20.16 — so on older runtimes its polyfill silently fails and text
  // extraction throws "DOMMatrix is not defined". Text extraction itself never
  // uses these (pdf.js does its own matrix math), so defining empty stubs — only
  // when absent, so we never clobber a real implementation — is enough to load
  // the module and read text. Kept lazy so the build-time page-data collector
  // never evaluates pdf.js either.
  const g=globalThis as Record<string,unknown>;
  if(typeof g.DOMMatrix==="undefined")g.DOMMatrix=class DOMMatrix{};
  if(typeof g.ImageData==="undefined")g.ImageData=class ImageData{};
  if(typeof g.Path2D==="undefined")g.Path2D=class Path2D{};
  const {PDFParse}=await import("pdf-parse");
  const parser=new PDFParse({data:bytes});
  try{return (await parser.getText()).text}
  finally{await parser.destroy()}
}

export async function POST(request:Request){
  if(isDemoMode)return Response.json({demo:true,message:"Demo resume facts are already loaded."});
  let storagePath:string|undefined;
  let documentId:string|undefined;
  try{
    const {supabase,userId}=await requireUserId();
    const form=await request.formData();const file=form.get("file");
    if(!(file instanceof File))return Response.json({error:"A file is required"},{status:400});
    if(!allowed.has(file.type)||file.size<1||file.size>10*1024*1024)return Response.json({error:"Upload a PDF or DOCX up to 10 MB"},{status:400});
    const bytes=new Uint8Array(await file.arrayBuffer());const sha256=createHash("sha256").update(bytes).digest("hex");const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"-").slice(-120);
    const {data:existing,error:existingError}=await supabase.from("documents").select("id,storage_path,parse_status").eq("user_id",userId).eq("sha256",sha256).eq("kind","source_resume").maybeSingle();
    if(existingError)throw existingError;
    if(existing&&existing.parse_status!=="failed")return Response.json({error:"This resume has already been imported.",documentId:existing.id},{status:409});

    let doc:{id:string};
    if(existing){
      storagePath=existing.storage_path;documentId=existing.id;
      const {error:uploadError}=await supabase.storage.from("career-documents").upload(storagePath,bytes,{contentType:file.type,upsert:true});if(uploadError)throw uploadError;
      const {error:staleFactsError}=await supabase.from("career_facts").delete().eq("source_document_id",existing.id);if(staleFactsError)throw staleFactsError;
      const {data:retried,error:retryError}=await supabase.from("documents").update({filename:file.name,mime_type:file.type,byte_size:file.size,parse_status:"processing"}).eq("id",existing.id).select("id").single();if(retryError)throw retryError;
      doc=retried;
    }else{
      storagePath=`${userId}/${randomUUID()}-${safe}`;
      const {error:uploadError}=await supabase.storage.from("career-documents").upload(storagePath,bytes,{contentType:file.type,upsert:false});if(uploadError)throw uploadError;
      const {data:created,error:docError}=await supabase.from("documents").insert({user_id:userId,kind:"source_resume",filename:file.name,storage_path:storagePath,mime_type:file.type,byte_size:file.size,sha256,parse_status:"processing"}).select("id").single();
      if(docError){await supabase.storage.from("career-documents").remove([storagePath]);throw docError}doc=created;documentId=doc.id;
    }
    try{
      let text="";
      if(file.type==="application/pdf")text=await extractPdfText(bytes);else text=(await mammoth.extractRawText({buffer:Buffer.from(bytes)})).value;
      if(text.trim().length<80)throw new Error("The document contains too little extractable text. Upload a text-based PDF or DOCX.");
      // Facts feed the analyze/tailor pipeline; sections hydrate the Studio. Run both
      // together, but never let a section-extraction failure fail the whole import —
      // the facts pipeline is the critical path, so sections degrade to null.
      const [extracted,sections]=await Promise.all([
        extractCareerFacts(text),
        extractResumeSections(text).catch(error=>{console.warn("Resume section extraction failed; importing without sections.",error);return null}),
      ]);
      const rows=extracted.facts.map(({sourceExcerpt,...fact})=>({...fact,user_id:userId,source_document_id:doc.id,source_excerpt:sourceExcerpt,verification_state:"pending" as const,usable:false}));
      const {error:factsError}=await supabase.from("career_facts").insert(rows);if(factsError)throw factsError;
      const admin=createAdminClient();
      const masterResult=await admin.from("resumes").select("id").eq("user_id",userId).eq("kind","master").maybeSingle();
      let master=masterResult.data;
      if(masterResult.error)throw masterResult.error;
      if(!master){const created=await admin.from("resumes").insert({user_id:userId,name:"Master resume",kind:"master"}).select("id").single();if(created.error)throw created.error;master=created.data}
      const {data:latest,error:latestError}=await admin.from("resume_versions").select("version").eq("resume_id",master.id).order("version",{ascending:false}).limit(1).maybeSingle();if(latestError)throw latestError;
      const content={sourceDocumentId:doc.id,filename:file.name,facts:rows.map(row=>({kind:row.kind,label:row.label,detail:row.detail,sourceExcerpt:row.source_excerpt,confidence:row.confidence})),sections};
      const {data:version,error:versionError}=await admin.from("resume_versions").insert({user_id:userId,resume_id:master.id,version:(latest?.version??0)+1,content:content as unknown as Json,accepted_changes:[] as Json,template:"clean"}).select("id").single();if(versionError)throw versionError;
      const {error:resumeError}=await admin.from("resumes").update({current_version_id:version.id,updated_at:new Date().toISOString()}).eq("id",master.id).eq("user_id",userId);if(resumeError)throw resumeError;
      const {error:completeError}=await supabase.from("documents").update({parse_status:"completed"}).eq("id",doc.id);if(completeError)throw completeError;
      const sectionCount=sections?1+(sections.summary.trim()?1:0)+(sections.experiences.length?1:0)+(sections.skills.length?1:0)+sections.extras.length:0;
      return Response.json({documentId:doc.id,resumeId:master.id,resumeVersionId:version.id,facts:rows.length,sections:sectionCount},{status:201});
    }catch(error){await supabase.from("documents").update({parse_status:"failed"}).eq("id",doc.id);throw error}
  }catch(error){
    const duplicate=error&&typeof error==="object"&&"code" in error&&(error as {code?:string}).code==="23505";
    return Response.json({error:duplicate?"This resume has already been imported.":error instanceof Error?error.message:"Upload failed",documentId},{status:duplicate?409:500});
  }
}
