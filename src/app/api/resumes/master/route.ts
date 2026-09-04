import {demoResumeSections} from "@/lib/demo-data";
import {isDemoMode} from "@/lib/env";
import {requireUserId} from "@/lib/supabase/server";
import type {ResumeSections} from "@/lib/types";

// Loads the master resume's latest saved sections so the Studio can hydrate on open.
// Sections are stored additively on `resume_versions.content.sections` by the import
// route. Returns `sections: null` when there is no master/version or no sections yet,
// which tells the Studio to keep its default scaffold.
export async function GET() {
  if (isDemoMode) return Response.json({sections: demoResumeSections, resumeId: "master-demo", versionId: null, name: "Master resume"});
  try {
    const {supabase} = await requireUserId();
    const {data: master, error} = await supabase.from("resumes").select("id,name,current_version_id").eq("kind", "master").maybeSingle();
    if (error) throw error;
    if (!master?.current_version_id) return Response.json({sections: null, resumeId: master?.id ?? null, versionId: null, name: master?.name ?? null});
    const {data: version, error: versionError} = await supabase.from("resume_versions").select("content").eq("id", master.current_version_id).single();
    if (versionError) throw versionError;
    const content = version.content as {sections?: ResumeSections | null} | null;
    return Response.json(
      {sections: content?.sections ?? null, resumeId: master.id, versionId: master.current_version_id, name: master.name},
      {headers: {"Cache-Control": "private, no-store"}},
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load resume";
    return Response.json({error: message}, {status: message === "Unauthorized" ? 401 : 500});
  }
}
