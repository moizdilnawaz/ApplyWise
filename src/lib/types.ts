export type FactKind = "employment" | "education" | "project" | "skill" | "certification" | "achievement";
export type VerificationState = "pending" | "verified" | "rejected";
export type ApplicationStatus = "interested" | "tailoring" | "applied" | "screening" | "interview" | "offer" | "rejected" | "archived";

export interface CareerFact {
  id: string;
  kind: FactKind;
  label: string;
  detail: string;
  sourceExcerpt: string;
  confidence: number;
  verificationState: VerificationState;
  usable: boolean;
}

export interface Requirement {
  id: string;
  text: string;
  category: "must_have" | "preferred" | "responsibility" | "keyword";
  covered: boolean;
  evidenceFactIds: string[];
}

export interface ScoreBreakdown {
  overall: number;
  mustHave: number;
  preferred: number;
  responsibility: number;
  keywords: number;
  profile: number;
}

export interface JobAnalysis {
  id: string;
  jobId?: string;
  role: string;
  company: string;
  location: string;
  requirements: Requirement[];
  cautions: string[];
  score: ScoreBreakdown;
}

export interface TailoringChange {
  id: string;
  section: "summary" | "skills" | "experience" | "projects";
  original: string;
  proposed: string;
  rationale: string;
  factIds: string[];
  state: "pending" | "accepted" | "rejected";
}

export interface Application {
  id: string;
  company: string;
  role: string;
  location: string;
  status: ApplicationStatus;
  matchScore: number;
  updatedAt: string;
}

// ---- Full-resume section model (imported from a file, edited in the Studio) ----
// Mirrors the Resume Studio's editable state minus client-only fields (ids, bullet
// scores), so parsed sections hydrate the Studio directly. Any resume heading that
// does not map to a known section becomes a `custom` extra preserving its title.
export interface ResumePersonal {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
}

export interface ResumeExperience {
  title: string;
  company: string;
  period: string;
  bullets: string[];
}

export interface ResumeProjectEntry {
  title: string;
  meta: string;
  bullets: string[];
}

export interface ResumeEducationEntry {
  degree: string;
  school: string;
  period: string;
}

export interface ResumeCertEntry {
  name: string;
  issuer: string;
  year: string;
}

export type ResumeExtraSection =
  | {type: "projects"; title: string; entries: ResumeProjectEntry[]}
  | {type: "achievements"; title: string; items: string[]}
  | {type: "education"; title: string; entries: ResumeEducationEntry[]}
  | {type: "certifications"; title: string; entries: ResumeCertEntry[]}
  | {type: "custom"; title: string; items: string[]};

export interface ResumeSections {
  personal: ResumePersonal;
  summary: string;
  experiences: ResumeExperience[];
  skills: string[];
  extras: ResumeExtraSection[];
}

// ---- On-demand AI ATS review of the Studio's current sections ----
export type AtsSeverity = "good" | "warning" | "critical";

export interface AtsReviewSection {
  key: string;
  label: string;
  severity: AtsSeverity;
  issues: string[];
  suggestion: string;
}

export interface AtsReview {
  overall: number;
  summary: string;
  sections: AtsReviewSection[];
  metrics: {parsing: number; formatting: number; readability: number; impact: number};
}
