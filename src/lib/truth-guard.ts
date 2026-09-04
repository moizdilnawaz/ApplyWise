import type { CareerFact, TailoringChange } from "@/lib/types";

export interface TruthGuardResult {
  valid: boolean;
  unsupportedFactIds: string[];
  reasons: string[];
}

const protectedTerms=[
  "aws","azure","gcp","google cloud","kubernetes","docker","terraform","python","java","react","typescript","javascript","next.js","node.js","sql","postgresql","mongodb","salesforce","sap","figma",
  "production","enterprise","global","infrastructure","architected","managed","mentored","certified","licensed","expert","advanced","fluent","native","security clearance","work authorization","visa sponsorship",
] as const;

export function validateClaimText(text:string,facts:CareerFact[],allowedText=""):TruthGuardResult{
  const verifiedFacts=facts.filter(fact=>fact.verificationState==="verified"&&fact.usable);
  const supportedText=(verifiedFacts.map(fact=>fact.label+" "+fact.detail+" "+fact.sourceExcerpt).join(" ")+" "+allowedText).toLowerCase();
  const candidate=text.toLowerCase();
  const reasons:string[]=[];
  const proposedMetrics=extractMetrics(text);
  const evidencedMetrics=extractMetrics(supportedText);
  if(proposedMetrics.some(metric=>!evidencedMetrics.includes(metric)))reasons.push("The claim introduces a metric that does not appear in verified evidence.");
  const unsupportedTerms=protectedTerms.filter(term=>containsTerm(candidate,term)&&!containsTerm(supportedText,term));
  if(unsupportedTerms.length)reasons.push("The claim introduces protected terms not present in verified evidence: "+unsupportedTerms.join(", ")+".");
  return {valid:reasons.length===0,unsupportedFactIds:[],reasons};
}

export function validateTailoringChange(change: TailoringChange, facts: CareerFact[]): TruthGuardResult {
  const verified = new Set(
    facts.filter((fact) => fact.verificationState === "verified" && fact.usable).map((fact) => fact.id),
  );
  const unsupportedFactIds = change.factIds.filter((factId) => !verified.has(factId));
  const reasons: string[] = [];
  if (!change.factIds.length) reasons.push("Every proposed claim must reference at least one verified career fact.");
  if (unsupportedFactIds.length) reasons.push("The proposal references unverified or unusable facts.");
  const claimValidation=validateClaimText(change.proposed,facts.filter(fact=>change.factIds.includes(fact.id)));
  reasons.push(...claimValidation.reasons.map(reason=>reason.replace("The claim","The proposal")));
  return { valid: reasons.length === 0, unsupportedFactIds, reasons };
}

function extractMetrics(value:string){return [...value.matchAll(/\b\d+(?:\.\d+)?\s*(?:%|percent|years?|months?|x)?\b/gi)].map(match=>match[0].toLowerCase().replace(/\s+/g,""))}
function containsTerm(value:string,term:string){const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");return new RegExp("(^|[^a-z0-9])"+escaped+"([^a-z0-9]|$)","i").test(value)}
