import {z} from "zod";
export const requirementSchema=z.object({id:z.string(),text:z.string(),category:z.enum(["must_have","preferred","responsibility","keyword"]),covered:z.boolean(),evidenceFactIds:z.array(z.string())});
export const analysisSchema=z.object({role:z.string(),company:z.string(),location:z.string(),requirements:z.array(requirementSchema),cautions:z.array(z.string())});
export const extractedFactsSchema=z.object({facts:z.array(z.object({kind:z.enum(["employment","education","project","skill","certification","achievement"]),label:z.string(),detail:z.string(),sourceExcerpt:z.string(),confidence:z.number().min(0).max(1)}))});
export const tailoringSchema=z.object({changes:z.array(z.object({id:z.string(),section:z.enum(["summary","skills","experience","projects"]),original:z.string(),proposed:z.string(),rationale:z.string(),factIds:z.array(z.string()).min(1),state:z.literal("pending")})).max(20)});
export const kitSchema=z.object({coverLetter:z.string(),recruiterEmail:z.string(),linkedinMessage:z.string(),interviewQuestions:z.array(z.string()).min(3).max(12)});
export const claimValidationSchema=z.object({supported:z.boolean(),reasons:z.array(z.string()).max(6),factIds:z.array(z.string())});
// Full resume structure. `extras` is a discriminated union so recognized headings
// map to the Studio's structured Projects/Education/Certifications sections while any
// other heading becomes a `custom` section that preserves its title and lines. This is
// the canonical stored/edited shape (Studio hydration + ATS input); extraction uses the
// union-free schema below and is normalized back to this one.
export const resumeSectionsSchema=z.object({
  personal:z.object({name:z.string(),headline:z.string(),email:z.string(),phone:z.string(),location:z.string(),linkedinUrl:z.string(),githubUrl:z.string(),portfolioUrl:z.string()}),
  summary:z.string(),
  experiences:z.array(z.object({title:z.string(),company:z.string(),period:z.string(),bullets:z.array(z.string())})),
  skills:z.array(z.string()),
  extras:z.array(z.discriminatedUnion("type",[
    z.object({type:z.literal("projects"),title:z.string(),entries:z.array(z.object({title:z.string(),meta:z.string(),bullets:z.array(z.string())}))}),
    z.object({type:z.literal("achievements"),title:z.string(),items:z.array(z.string())}),
    z.object({type:z.literal("education"),title:z.string(),entries:z.array(z.object({degree:z.string(),school:z.string(),period:z.string()}))}),
    z.object({type:z.literal("certifications"),title:z.string(),entries:z.array(z.object({name:z.string(),issuer:z.string(),year:z.string()}))}),
    z.object({type:z.literal("custom"),title:z.string(),items:z.array(z.string())}),
  ])),
});
// Extraction-only schema. Ollama/llama.cpp constrains decoding by compiling the JSON
// schema to a grammar, and a multi-branch `oneOf` (what a discriminatedUnion becomes)
// makes small models silently drop the structured branches — so Projects/Education/
// Certifications never got emitted. We instead extract into ONE uniform, union-free
// `extras` shape where each section is just its heading + verbatim lines (`items`).
// Abstract per-entry fields (title/subtitle/timeframe) were tried and abandoned: small
// models echo the heading into them, hallucinate dates, and lose the real text. Keeping
// the shape flat preserves content faithfully; `normalizeExtractedSections` does the
// structuring (e.g. bullet-grouping projects) deterministically afterward.
export const resumeSectionsExtractSchema=z.object({
  personal:z.object({name:z.string(),headline:z.string(),email:z.string(),phone:z.string(),location:z.string(),linkedinUrl:z.string(),githubUrl:z.string(),portfolioUrl:z.string()}),
  summary:z.string(),
  experiences:z.array(z.object({title:z.string(),company:z.string(),period:z.string(),bullets:z.array(z.string())})),
  skills:z.array(z.string()),
  extras:z.array(z.object({
    type:z.enum(["projects","achievements","education","certifications","custom"]),
    title:z.string(),
    items:z.array(z.string()),
  })),
});
export type ExtractedResumeSections=z.infer<typeof resumeSectionsExtractSchema>;
// Per-section ATS verdict plus overall score/metrics. `key` echoes the key supplied
// in the request so the Studio can map a verdict back to the section that produced it.
export const atsReviewSchema=z.object({
  overall:z.number().min(0).max(100),
  summary:z.string(),
  metrics:z.object({parsing:z.number().min(0).max(100),formatting:z.number().min(0).max(100),readability:z.number().min(0).max(100),impact:z.number().min(0).max(100)}),
  sections:z.array(z.object({key:z.string(),label:z.string(),severity:z.enum(["good","warning","critical"]),issues:z.array(z.string()),suggestion:z.string()})),
});
