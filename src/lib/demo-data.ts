import { calculateMatchScore } from "@/lib/scoring";
import type { Application, AtsReview, CareerFact, JobAnalysis, Requirement, ResumeSections, TailoringChange } from "@/lib/types";

export const demoFacts: CareerFact[] = [
  { id: "fact-react", kind: "skill", label: "Frontend technologies", detail: "Built production web interfaces with HTML, CSS, JavaScript, React, TypeScript, and Next.js.", sourceExcerpt: "HTML, CSS, JavaScript, React, TypeScript, Next.js", confidence: 0.98, verificationState: "verified", usable: true },
  { id: "fact-scale", kind: "achievement", label: "Performance improvement", detail: "Improved page-load performance by 35% through bundle and rendering optimization.", sourceExcerpt: "Improved page-load performance by 35%", confidence: 0.94, verificationState: "verified", usable: true },
  { id: "fact-team", kind: "employment", label: "Frontend Engineer · Nova Labs", detail: "Owned customer-facing frontend features and collaborated with product and design.", sourceExcerpt: "Frontend Engineer, Nova Labs", confidence: 0.96, verificationState: "verified", usable: true },
  { id: "fact-aws", kind: "skill", label: "AWS", detail: "AWS exposure requires confirmation before it can be used.", sourceExcerpt: "Familiar with cloud platforms", confidence: 0.42, verificationState: "pending", usable: false },
];

const requirements: Requirement[] = [
  { id: "req-1", text: "Strong React and TypeScript experience", category: "must_have", covered: true, evidenceFactIds: ["fact-react"] },
  { id: "req-2", text: "Track record improving frontend performance", category: "must_have", covered: true, evidenceFactIds: ["fact-scale"] },
  { id: "req-3", text: "AWS production experience", category: "preferred", covered: false, evidenceFactIds: [] },
  { id: "req-4", text: "Partner with product and design", category: "responsibility", covered: true, evidenceFactIds: ["fact-team"] },
  { id: "req-5", text: "Next.js", category: "keyword", covered: true, evidenceFactIds: ["fact-react"] },
];

export const demoAnalysis: JobAnalysis = {
  id: "analysis-demo",
  jobId: "00000000-0000-0000-0000-000000000000",
  role: "Senior Frontend Engineer",
  company: "Orbit Systems",
  location: "Remote · EMEA",
  requirements,
  cautions: ["AWS experience is requested but not yet verified.", "Confirm that the EMEA working-hours requirement fits your availability."],
  score: calculateMatchScore(requirements, 84),
};

export const demoChanges: TailoringChange[] = [
  { id: "change-1", section: "summary", original: "Frontend engineer building modern web products.", proposed: "Frontend engineer specializing in React and TypeScript, with measurable success improving product performance and collaborating across product and design.", rationale: "Leads with two role-critical strengths supported by your profile.", factIds: ["fact-react", "fact-scale", "fact-team"], state: "pending" },
  { id: "change-2", section: "experience", original: "Worked on frontend performance.", proposed: "Improved page-load performance by 35% through bundle and rendering optimization.", rationale: "Uses your verified metric and matches the role’s performance focus.", factIds: ["fact-scale"], state: "pending" },
  { id: "change-3", section: "skills", original: "HTML, CSS, JavaScript, React, TypeScript, Next.js", proposed: "React, TypeScript, Next.js, JavaScript, HTML, CSS", rationale: "Reorders verified skills to mirror the job’s priorities without adding new claims.", factIds: ["fact-react"], state: "pending" },
];

export const demoApplications: Application[] = [
  { id: "app-1", company: "Orbit Systems", role: "Senior Frontend Engineer", location: "Remote · EMEA", status: "tailoring", matchScore: 88, updatedAt: "Today" },
  { id: "app-2", company: "Systems Ltd", role: "Product Engineer", location: "Lahore · Hybrid", status: "applied", matchScore: 82, updatedAt: "Yesterday" },
  { id: "app-3", company: "Careem", role: "Software Engineer II", location: "Karachi · Hybrid", status: "screening", matchScore: 79, updatedAt: "3 days ago" },
  { id: "app-4", company: "Deel", role: "Frontend Engineer", location: "Remote", status: "interested", matchScore: 91, updatedAt: "4 days ago" },
];

// Sections shown in the Studio when demo mode is on (no account/import). Includes a
// custom section ("Volunteering") to demonstrate that unrecognized headings are kept.
export const demoResumeSections: ResumeSections = {
  personal: {
    name: "Muhammad",
    headline: "Senior Software Engineer",
    email: "muhammad@example.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    linkedinUrl: "linkedin.com/in/muhammad-eng",
    githubUrl: "github.com/muhammad-dev",
    portfolioUrl: "muhammad.dev",
  },
  summary:
    "Results-driven Senior Software Engineer with 6+ years of experience designing, developing, and deploying scalable web services. Proven track record leading migrations to microservices architecture, optimizing latency by 40%, and mentoring high-growth engineering teams.",
  experiences: [
    {
      title: "Senior Software Engineer",
      company: "TechNova Solutions",
      period: "2021 – Present",
      bullets: [
        "Led the migration of legacy monolithic architecture to microservices using Node.js and Docker, improving system scalability and reducing p99 latency by 40%.",
        "Architected distributed caching layer using Redis, reducing database load by 55% across 10M+ daily active sessions.",
      ],
    },
    {
      title: "Full Stack Engineer",
      company: "CloudScale Systems",
      period: "2018 – 2021",
      bullets: [
        "Developed automated CI/CD deployment pipelines on AWS ECS, decreasing release cycles from bi-weekly to daily deployments.",
      ],
    },
  ],
  skills: ["TypeScript", "React", "Node.js", "Python", "Docker", "Kubernetes", "AWS", "PostgreSQL", "Redis", "GraphQL", "CI/CD", "Microservices"],
  extras: [
    {
      type: "education",
      title: "Education",
      entries: [{degree: "B.S. Computer Science", school: "UC Berkeley", period: "2014 – 2018"}],
    },
    {
      type: "custom",
      title: "Volunteering",
      items: ["Mentor at Code2College, coaching 20+ students on web fundamentals and interview prep."],
    },
  ],
};

// Pre-baked ATS review returned in demo mode, flagging one section as a warning.
export const demoAtsReview: AtsReview = {
  overall: 88,
  summary: "Strong, parseable resume — the summary and volunteering section have small opportunities to improve.",
  metrics: {parsing: 96, formatting: 93, readability: 90, impact: 84},
  sections: [
    {key: "personal", label: "Personal Info & Contact", severity: "good", issues: [], suggestion: ""},
    {key: "summary", label: "Professional Summary", severity: "warning", issues: ["No target role keyword in the first line."], suggestion: "Open with the exact title you're applying for so ATS keyword matching ranks it higher."},
    {key: "experience", label: "Experience", severity: "good", issues: [], suggestion: ""},
    {key: "skills", label: "Skills & Technologies", severity: "good", issues: [], suggestion: ""},
    {key: "extra-0", label: "Education", severity: "good", issues: [], suggestion: ""},
    {key: "extra-1", label: "Volunteering", severity: "warning", issues: ["Non-standard heading may be skipped by strict parsers."], suggestion: "Rename to a recognized heading like \"Community & Leadership\" or fold it into your experience."},
  ],
};
