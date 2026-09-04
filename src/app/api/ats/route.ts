import {z} from "zod";
import {analyzeResumeAts} from "@/lib/ai/provider";
import {resumeSectionsSchema} from "@/lib/ai/schemas";
import {demoAtsReview} from "@/lib/demo-data";
import {isDemoMode} from "@/lib/env";
import {buildAtsSections} from "@/lib/resume-sections";
import {requireUserId} from "@/lib/supabase/server";

// On-demand ATS review of the Studio's CURRENT sections (so it reflects unsaved edits).
// The body is the live ResumeSections; we flatten it to keyed sections and ask the model
// for a per-section verdict. Unmetered for now: the run-ledger's operation enum has no
// ATS value and adding one needs a DB migration (tracked as a follow-up).
export async function POST(request: Request) {
  if (isDemoMode) return Response.json(demoAtsReview);
  try {
    await requireUserId();
    const sections = resumeSectionsSchema.parse(await request.json());
    const input = {sections: buildAtsSections(sections).filter((s) => s.content.trim().length > 0)};
    if (!input.sections.length) return Response.json({error: "Add some resume content before running an ATS analysis."}, {status: 400});
    const review = await analyzeResumeAts(input);
    return Response.json(review, {headers: {"Cache-Control": "private, no-store"}});
  } catch (error) {
    const message = error instanceof Error ? error.message : "ATS analysis failed";
    return Response.json({error: message}, {status: error instanceof z.ZodError ? 400 : message === "Unauthorized" ? 401 : 500});
  }
}
