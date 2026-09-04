"use client";

import {useEffect, useMemo, useState} from "react";
import Link from "next/link";
import {Badge, MaterialIcon} from "@/components/ui";
import type {AtsReview, AtsReviewSection, ResumeSections} from "@/lib/types";

type BulletPoint = {
  id: string;
  text: string;
  score: number;
  suggestion?: string;
};

type ExperienceItem = {
  id: string;
  title: string;
  company: string;
  period: string;
  bullets: BulletPoint[];
};

type PersonalInfo = {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
};

type ProjectEntry = {
  id: string;
  title: string;
  meta: string;
  bullets: BulletPoint[];
};

type EducationEntry = {
  id: string;
  degree: string;
  school: string;
  period: string;
};

type CertEntry = {
  id: string;
  name: string;
  issuer: string;
  year: string;
};

type ExtraSection =
  | {id: string; type: "projects"; title: string; entries: ProjectEntry[]}
  | {id: string; type: "achievements"; title: string; items: string[]}
  | {id: string; type: "education"; title: string; entries: EducationEntry[]}
  | {id: string; type: "certifications"; title: string; entries: CertEntry[]}
  | {id: string; type: "custom"; title: string; items: string[]};

type ExtraSectionType = ExtraSection["type"];

const SECTION_META: Record<ExtraSectionType, {label: string; icon: string; singleton: boolean}> = {
  projects: {label: "Projects", icon: "deployed_code", singleton: true},
  achievements: {label: "Achievements & Awards", icon: "emoji_events", singleton: true},
  education: {label: "Education", icon: "school", singleton: true},
  certifications: {label: "Certifications", icon: "verified", singleton: true},
  custom: {label: "Custom Section", icon: "dashboard_customize", singleton: false},
};

const CORE_SECTIONS = [
  {id: "personal", label: "Personal Info", icon: "person"},
  {id: "summary", label: "Summary", icon: "summarize"},
  {id: "experience", label: "Work Experience", icon: "work"},
  {id: "skills", label: "Skills & Tech", icon: "psychology"},
] as const;

let idCounter = 0;
function uid(prefix: string) {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

// Lightweight, backend-free "impact" heuristic so optional bullet sections feel alive.
function mockScore(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  let score = 55;
  if (/\d/.test(t)) score += 20;
  if (/%|\$|\bx\b|reduc|increas|improv|led|built|launch|scal|optimi/i.test(t)) score += 15;
  if (t.length > 60) score += 6;
  return Math.min(score, 96);
}

function newExtra(type: ExtraSectionType): ExtraSection {
  const id = uid(type);
  switch (type) {
    case "projects":
      return {
        id,
        type,
        title: SECTION_META.projects.label,
        entries: [{id: uid("proj"), title: "", meta: "", bullets: [{id: uid("b"), text: "", score: 0}]}],
      };
    case "achievements":
      return {id, type, title: SECTION_META.achievements.label, items: [""]};
    case "education":
      return {id, type, title: SECTION_META.education.label, entries: [{id: uid("edu"), degree: "", school: "", period: ""}]};
    case "certifications":
      return {id, type, title: SECTION_META.certifications.label, entries: [{id: uid("cert"), name: "", issuer: "", year: ""}]};
    case "custom":
      return {id, type, title: "Custom Section", items: [""]};
  }
}

function extraHasContent(section: ExtraSection): boolean {
  switch (section.type) {
    case "projects":
      return section.entries.some((e) => e.title.trim() || e.bullets.some((b) => b.text.trim()));
    case "achievements":
    case "custom":
      return section.items.some((i) => i.trim());
    case "education":
      return section.entries.some((e) => e.degree.trim() || e.school.trim());
    case "certifications":
      return section.entries.some((e) => e.name.trim());
  }
}

// Maps saved sections (from /api/resumes/master) into the Studio's editable state,
// re-adding the client-only ids and heuristic bullet scores the UI needs.
function sectionsToStudioState(sections: ResumeSections): {
  personal: PersonalInfo;
  summary: string;
  experiences: ExperienceItem[];
  skills: string[];
  extras: ExtraSection[];
} {
  const toBullets = (texts: string[]): BulletPoint[] => texts.map((text) => ({id: uid("b"), text, score: mockScore(text)}));
  return {
    personal: {...sections.personal},
    summary: sections.summary,
    experiences: sections.experiences.map((e) => ({id: uid("exp"), title: e.title, company: e.company, period: e.period, bullets: toBullets(e.bullets)})),
    skills: sections.skills,
    extras: sections.extras.map((extra): ExtraSection => {
      switch (extra.type) {
        case "projects":
          return {id: uid("projects"), type: "projects", title: extra.title || SECTION_META.projects.label, entries: extra.entries.map((en) => ({id: uid("proj"), title: en.title, meta: en.meta, bullets: toBullets(en.bullets)}))};
        case "education":
          return {id: uid("education"), type: "education", title: extra.title || SECTION_META.education.label, entries: extra.entries.map((en) => ({id: uid("edu"), degree: en.degree, school: en.school, period: en.period}))};
        case "certifications":
          return {id: uid("certifications"), type: "certifications", title: extra.title || SECTION_META.certifications.label, entries: extra.entries.map((en) => ({id: uid("cert"), name: en.name, issuer: en.issuer, year: en.year}))};
        case "achievements":
          return {id: uid("achievements"), type: "achievements", title: extra.title || SECTION_META.achievements.label, items: extra.items};
        case "custom":
        default:
          return {id: uid("custom"), type: "custom", title: extra.title || "Custom Section", items: extra.items};
      }
    }),
  };
}

// Score → color band shared by the overall badge and per-metric readouts.
function metricColor(v: number): string {
  if (v >= 85) return "text-tertiary-container";
  if (v >= 70) return "text-amber-600";
  return "text-error";
}

// Inline ATS callout shown on a section card once an analysis flags it. Renders nothing
// for healthy (or not-yet-analyzed) sections, so the editor is quiet until a run happens.
function AtsSectionNote({verdict}: {verdict?: AtsReviewSection}) {
  if (!verdict || verdict.severity === "good") return null;
  const critical = verdict.severity === "critical";
  return (
    <div
      className={`mx-4 mt-4 rounded-lg border p-3 text-xs flex flex-col gap-2 animate-in fade-in ${
        critical ? "border-error-container/60 bg-error-container/20" : "border-amber-500/30 bg-amber-500/10"
      }`}
    >
      <div className={`flex items-center gap-1.5 font-label font-semibold ${critical ? "text-error" : "text-amber-600"}`}>
        <MaterialIcon name={critical ? "error" : "warning"} size={14} />
        <span>{critical ? "ATS: needs attention" : "ATS: could be stronger"}</span>
      </div>
      {verdict.issues.length > 0 && (
        <ul className="list-disc pl-4 space-y-0.5 text-on-surface leading-relaxed">
          {verdict.issues.map((issue, i) => (
            <li key={i}>{issue}</li>
          ))}
        </ul>
      )}
      {verdict.suggestion && <p className="text-on-surface-variant leading-relaxed">{verdict.suggestion}</p>}
    </div>
  );
}

function BulletRow({
  bullet,
  onChangeText,
  onDelete,
  onApply,
}: {
  bullet: BulletPoint;
  onChangeText: (text: string) => void;
  onDelete: () => void;
  onApply: (text: string) => void;
}) {
  const hasText = bullet.text.trim().length > 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-start gap-2 group">
        <div className="relative flex-1">
          <textarea
            rows={2}
            value={bullet.text}
            placeholder="Describe an achievement with a measurable result…"
            onChange={(e) => onChangeText(e.target.value)}
            className="input-base text-xs pr-16 resize-none font-body leading-relaxed"
          />
          {hasText && (
            <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
              <span
                className={`font-label font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 ${
                  bullet.score >= 80
                    ? "bg-tertiary-container/15 text-tertiary-container"
                    : bullet.score >= 60
                    ? "bg-amber-500/15 text-amber-600"
                    : "bg-error/15 text-error"
                }`}
              >
                {bullet.score}
              </span>
            </div>
          )}
        </div>

        <button
          onClick={onDelete}
          className="text-outline hover:text-error p-1 opacity-40 group-hover:opacity-100 transition-opacity"
          title="Delete Bullet"
        >
          <MaterialIcon name="close" size={16} />
        </button>
      </div>

      {bullet.suggestion && (
        <div className="bg-primary-fixed-dim/15 border border-primary/20 rounded-lg p-3 text-xs flex flex-col gap-2 animate-in fade-in">
          <div className="flex items-center gap-1.5 font-label font-semibold text-primary">
            <MaterialIcon name="auto_awesome" size={14} />
            <span>AI Strength Recommendation</span>
          </div>
          <p className="font-body text-on-surface leading-relaxed text-[11px]">{bullet.suggestion}</p>
          <div className="flex justify-end">
            <button onClick={() => onApply(bullet.suggestion!)} className="btn-primary text-[11px] py-1 px-3">
              Apply Suggestion
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResumeStudioPage() {
  const [docTitle, setDocTitle] = useState("Master Software Engineer Resume");
  const [activeSection, setActiveSection] = useState<string>("personal");
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  const [personal, setPersonal] = useState<PersonalInfo>({
    name: "Muhammad",
    headline: "Senior Software Engineer",
    email: "muhammad@example.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    linkedinUrl: "linkedin.com/in/muhammad-eng",
    githubUrl: "github.com/muhammad-dev",
    portfolioUrl: "muhammad.dev",
  });

  const [summary, setSummary] = useState(
    "Results-driven Senior Software Engineer with 6+ years of experience designing, developing, and deploying scalable web services. Proven track record leading migrations to microservices architecture, optimizing latency by 40%, and mentoring high-growth engineering teams."
  );

  const [experiences, setExperiences] = useState<ExperienceItem[]>([
    {
      id: "exp-1",
      title: "Senior Software Engineer",
      company: "TechNova Solutions",
      period: "2021 – Present",
      bullets: [
        {
          id: "b1",
          text: "Led the migration of legacy monolithic architecture to microservices using Node.js and Docker, improving system scalability and reducing p99 latency by 40%.",
          score: 88,
        },
        {
          id: "b2",
          text: "Architected distributed caching layer using Redis, reducing database load by 55% across 10M+ daily active sessions.",
          score: 92,
        },
        {
          id: "b3",
          text: "Worked on frontend bugs and added new features to the dashboard.",
          score: 45,
          suggestion:
            "Enhanced frontend performance by refactoring React components, reducing bundle size by 28% and resolving 40+ customer-facing issues.",
        },
      ],
    },
    {
      id: "exp-2",
      title: "Full Stack Engineer",
      company: "CloudScale Systems",
      period: "2018 – 2021",
      bullets: [
        {
          id: "b4",
          text: "Developed automated CI/CD deployment pipelines on AWS ECS, decreasing release cycles from bi-weekly to daily deployments.",
          score: 85,
        },
      ],
    },
  ]);

  const [skills, setSkills] = useState([
    "TypeScript", "React", "Node.js", "Python", "Docker", "Kubernetes", "AWS", "PostgreSQL", "Redis", "GraphQL", "CI/CD", "Microservices",
  ]);
  const [skillDraft, setSkillDraft] = useState("");

  const [extraSections, setExtraSections] = useState<ExtraSection[]>([]);

  const [atsDrawerOpen, setAtsDrawerOpen] = useState(true);
  const [activeAiToast, setActiveAiToast] = useState<string | null>(null);

  // Durable load: hydrate from the master resume saved by the import flow. Falls back
  // to the sample scaffold above when there's no saved resume or the load fails.
  const [loading, setLoading] = useState(true);
  const [atsReview, setAtsReview] = useState<AtsReview | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [atsError, setAtsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/resumes/master", {cache: "no-store"});
        if (res.ok) {
          const data = (await res.json()) as {sections: ResumeSections | null; name?: string | null};
          if (active && data.sections) {
            const next = sectionsToStudioState(data.sections);
            setPersonal(next.personal);
            setSummary(next.summary);
            setExperiences(next.experiences);
            setSkills(next.skills);
            setExtraSections(next.extras);
            if (data.name) setDocTitle(data.name);
          }
        }
      } catch {
        // Keep the default scaffold if the load fails.
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    document.getElementById(`section-${id}`)?.scrollIntoView({behavior: "smooth", block: "start"});
  };

  // ---- Experience handlers ----
  const setExperienceField = (expId: string, field: "title" | "company" | "period", value: string) =>
    setExperiences((prev) => prev.map((exp) => (exp.id === expId ? {...exp, [field]: value} : exp)));

  const updateExperienceBullet = (expId: string, bulletId: string, text: string) =>
    setExperiences((prev) =>
      prev.map((exp) =>
        exp.id === expId
          ? {...exp, bullets: exp.bullets.map((b) => (b.id === bulletId ? {...b, text} : b))}
          : exp
      )
    );

  const handleApplySuggestion = (expId: string, bulletId: string, suggestionText: string) => {
    setExperiences((prev) =>
      prev.map((exp) =>
        exp.id === expId
          ? {
              ...exp,
              bullets: exp.bullets.map((b) =>
                b.id === bulletId ? {...b, text: suggestionText, score: 94, suggestion: undefined} : b
              ),
            }
          : exp
      )
    );
    setActiveAiToast("Bullet upgraded with verified metrics (+49 pts)");
    setTimeout(() => setActiveAiToast(null), 3500);
  };

  const handleAddBullet = (expId: string) =>
    setExperiences((prev) =>
      prev.map((exp) =>
        exp.id === expId
          ? {
              ...exp,
              bullets: [
                ...exp.bullets,
                {
                  id: uid("b"),
                  text: "Designed and implemented scalable API endpoints supporting cross-functional platform features.",
                  score: 75,
                },
              ],
            }
          : exp
      )
    );

  const handleDeleteBullet = (expId: string, bulletId: string) =>
    setExperiences((prev) =>
      prev.map((exp) =>
        exp.id === expId ? {...exp, bullets: exp.bullets.filter((b) => b.id !== bulletId)} : exp
      )
    );

  // ---- Skills handlers ----
  const addSkill = () => {
    const value = skillDraft.trim();
    if (!value) return;
    setSkills((prev) => (prev.includes(value) ? prev : [...prev, value]));
    setSkillDraft("");
  };

  // ---- Extra section handlers ----
  const updateExtra = (id: string, updater: (section: ExtraSection) => ExtraSection) =>
    setExtraSections((prev) => prev.map((s) => (s.id === id ? updater(s) : s)));

  const addSection = (type: ExtraSectionType) => {
    const section = newExtra(type);
    setExtraSections((prev) => [...prev, section]);
    setActiveSection(section.id);
    setAddMenuOpen(false);
    setTimeout(
      () => document.getElementById(`section-${section.id}`)?.scrollIntoView({behavior: "smooth", block: "start"}),
      60
    );
  };

  const removeSection = (id: string) => setExtraSections((prev) => prev.filter((s) => s.id !== id));

  const setCustomTitle = (id: string, title: string) =>
    updateExtra(id, (s) => (s.type === "custom" ? {...s, title} : s));

  // Projects
  const addProject = (sid: string) =>
    updateExtra(sid, (s) =>
      s.type === "projects"
        ? {...s, entries: [...s.entries, {id: uid("proj"), title: "", meta: "", bullets: [{id: uid("b"), text: "", score: 0}]}]}
        : s
    );
  const removeProject = (sid: string, eid: string) =>
    updateExtra(sid, (s) => (s.type === "projects" ? {...s, entries: s.entries.filter((e) => e.id !== eid)} : s));
  const setProjectField = (sid: string, eid: string, field: "title" | "meta", value: string) =>
    updateExtra(sid, (s) =>
      s.type === "projects" ? {...s, entries: s.entries.map((e) => (e.id === eid ? {...e, [field]: value} : e))} : s
    );
  const addProjectBullet = (sid: string, eid: string) =>
    updateExtra(sid, (s) =>
      s.type === "projects"
        ? {...s, entries: s.entries.map((e) => (e.id === eid ? {...e, bullets: [...e.bullets, {id: uid("b"), text: "", score: 0}]} : e))}
        : s
    );
  const setProjectBullet = (sid: string, eid: string, bid: string, text: string) =>
    updateExtra(sid, (s) =>
      s.type === "projects"
        ? {
            ...s,
            entries: s.entries.map((e) =>
              e.id === eid
                ? {...e, bullets: e.bullets.map((b) => (b.id === bid ? {...b, text, score: mockScore(text)} : b))}
                : e
            ),
          }
        : s
    );
  const deleteProjectBullet = (sid: string, eid: string, bid: string) =>
    updateExtra(sid, (s) =>
      s.type === "projects"
        ? {...s, entries: s.entries.map((e) => (e.id === eid ? {...e, bullets: e.bullets.filter((b) => b.id !== bid)} : e))}
        : s
    );

  // Achievements + Custom (string item lists)
  const addItem = (sid: string) =>
    updateExtra(sid, (s) => (s.type === "achievements" || s.type === "custom" ? {...s, items: [...s.items, ""]} : s));
  const setItem = (sid: string, index: number, value: string) =>
    updateExtra(sid, (s) =>
      s.type === "achievements" || s.type === "custom"
        ? {...s, items: s.items.map((it, i) => (i === index ? value : it))}
        : s
    );
  const deleteItem = (sid: string, index: number) =>
    updateExtra(sid, (s) =>
      s.type === "achievements" || s.type === "custom" ? {...s, items: s.items.filter((_, i) => i !== index)} : s
    );

  // Education
  const addEducation = (sid: string) =>
    updateExtra(sid, (s) =>
      s.type === "education" ? {...s, entries: [...s.entries, {id: uid("edu"), degree: "", school: "", period: ""}]} : s
    );
  const setEducationField = (sid: string, eid: string, field: keyof Omit<EducationEntry, "id">, value: string) =>
    updateExtra(sid, (s) =>
      s.type === "education" ? {...s, entries: s.entries.map((e) => (e.id === eid ? {...e, [field]: value} : e))} : s
    );
  const removeEducation = (sid: string, eid: string) =>
    updateExtra(sid, (s) => (s.type === "education" ? {...s, entries: s.entries.filter((e) => e.id !== eid)} : s));

  // Certifications
  const addCert = (sid: string) =>
    updateExtra(sid, (s) =>
      s.type === "certifications" ? {...s, entries: [...s.entries, {id: uid("cert"), name: "", issuer: "", year: ""}]} : s
    );
  const setCertField = (sid: string, eid: string, field: keyof Omit<CertEntry, "id">, value: string) =>
    updateExtra(sid, (s) =>
      s.type === "certifications" ? {...s, entries: s.entries.map((e) => (e.id === eid ? {...e, [field]: value} : e))} : s
    );
  const removeCert = (sid: string, eid: string) =>
    updateExtra(sid, (s) => (s.type === "certifications" ? {...s, entries: s.entries.filter((e) => e.id !== eid)} : s));

  const verdictByKey = useMemo(() => {
    const map = new Map<string, AtsReviewSection>();
    atsReview?.sections.forEach((s) => map.set(s.key, s));
    return map;
  }, [atsReview]);

  const ringFor = (key: string) => {
    const v = verdictByKey.get(key);
    if (!v || v.severity === "good") return "";
    return v.severity === "critical" ? "ring-1 ring-error/50" : "ring-1 ring-amber-500/50";
  };

  // Inverse of sectionsToStudioState: the current editor state as a plain ResumeSections
  // for the ATS request. Keeps the `extra-<index>` ordering that verdict keys rely on.
  const studioStateToSections = (): ResumeSections => ({
    personal,
    summary,
    experiences: experiences.map((e) => ({title: e.title, company: e.company, period: e.period, bullets: e.bullets.map((b) => b.text).filter((t) => t.trim().length > 0)})),
    skills,
    extras: extraSections.map((s) => {
      if (s.type === "projects") return {type: "projects" as const, title: s.title, entries: s.entries.map((e) => ({title: e.title, meta: e.meta, bullets: e.bullets.map((b) => b.text).filter((t) => t.trim().length > 0)}))};
      if (s.type === "education") return {type: "education" as const, title: s.title, entries: s.entries.map((e) => ({degree: e.degree, school: e.school, period: e.period}))};
      if (s.type === "certifications") return {type: "certifications" as const, title: s.title, entries: s.entries.map((e) => ({name: e.name, issuer: e.issuer, year: e.year}))};
      return {type: s.type, title: s.title, items: s.items.filter((i) => i.trim().length > 0)};
    }),
  });

  const handleAnalyze = async () => {
    if (analyzing) return;
    setAnalyzing(true);
    setAtsError(null);
    setAtsDrawerOpen(true);
    try {
      const res = await fetch("/api/ats", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(studioStateToSections())});
      const data = (await res.json().catch(() => ({}))) as AtsReview & {error?: string};
      if (!res.ok) {
        setAtsError(
          res.status === 401
            ? "Please sign in to analyze your resume."
            : data.error || `Analysis failed (${res.status}).`
        );
        return;
      }
      setAtsReview(data);
    } catch {
      setAtsError("Analysis failed — check your connection and try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const presentTypes = new Set(extraSections.map((s) => s.type));
  const addableOptions: ExtraSectionType[] = [
    ...(["projects", "achievements", "education", "certifications"] as const).filter((t) => !presentTypes.has(t)),
    "custom",
  ];

  const contactLine = [personal.headline, personal.email, personal.location].filter(Boolean).join(" • ");
  const linksLine = [personal.linkedinUrl, personal.githubUrl, personal.portfolioUrl].filter(Boolean).join("  |  ");

  if (loading) {
    return (
      <div className="-m-4 md:-m-6 lg:-m-8 h-[calc(100vh-64px)] flex flex-col items-center justify-center gap-3 bg-background text-on-surface-variant">
        <MaterialIcon name="progress_activity" size={32} className="animate-spin text-primary" />
        <p className="font-body text-sm">Loading your resume…</p>
      </div>
    );
  }

  return (
    <div className="-m-4 md:-m-6 lg:-m-8 h-[calc(100vh-64px)] flex flex-col overflow-hidden bg-background">
      {/* Studio Header Toolbar */}
      <header className="h-14 bg-surface border-b border-outline-variant px-4 lg:px-6 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/resumes"
            className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg hover:bg-surface-container-high transition-colors shrink-0"
            title="Back to Resumes"
          >
            <MaterialIcon name="arrow_back" size={18} />
          </Link>
          <div className="h-4 w-px bg-outline-variant/60" />
          <div className="flex items-center gap-2 min-w-0">
            <MaterialIcon name="description" size={18} className="text-primary shrink-0" />
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="bg-transparent border-none font-headline font-semibold text-sm text-on-surface focus:ring-0 p-0 truncate w-48 md:w-72"
            />
            <span className="font-label text-[11px] text-tertiary-container hidden sm:flex items-center gap-1 shrink-0">
              <MaterialIcon name="cloud_done" size={14} />
              Saved
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeAiToast && (
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary-container bg-tertiary-container/10 px-3 py-1 rounded-full border border-tertiary-container/20 animate-in fade-in">
              <MaterialIcon name="auto_awesome" size={14} />
              {activeAiToast}
            </span>
          )}

          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-60 disabled:cursor-not-allowed"
            title="Analyze ATS-friendliness with AI"
          >
            <MaterialIcon
              name={analyzing ? "progress_activity" : "fact_check"}
              size={16}
              className={analyzing ? "animate-spin" : ""}
            />
            <span className="hidden sm:inline">{analyzing ? "Analyzing…" : "Analyze with AI"}</span>
          </button>

          <Link href="/templates" className="btn-secondary text-xs py-1.5 px-3">
            <MaterialIcon name="grid_view" size={16} />
            <span className="hidden sm:inline">Templates</span>
          </Link>

          <Link href="/jobs/new" className="btn-primary text-xs py-1.5 px-3.5">
            <MaterialIcon name="target" size={16} />
            <span>Tailor for Job</span>
          </Link>
        </div>
      </header>

      {/* 3-Pane Studio Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* PANE 1: Left Structure Navigator */}
        <aside className="w-60 bg-surface border-r border-outline-variant hidden md:flex flex-col shrink-0">
          <div className="p-3.5 border-b border-outline-variant/60">
            <h3 className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Document Structure
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {CORE_SECTIONS.map((section) => {
              const active = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs font-medium transition-all text-left ${
                    active
                      ? "bg-primary-fixed-dim/20 text-primary font-bold border-l-2 border-primary"
                      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <MaterialIcon name={section.icon} size={16} fill={active} />
                    <span className="truncate">{section.label}</span>
                  </span>
                  <MaterialIcon name="drag_indicator" size={14} className="text-outline/60 opacity-60" />
                </button>
              );
            })}

            {extraSections.length > 0 && (
              <div className="pt-2 mt-1 border-t border-outline-variant/50">
                <p className="px-2.5 pb-1 font-label text-[10px] font-bold text-outline uppercase tracking-wider">
                  Optional
                </p>
              </div>
            )}

            {extraSections.map((s) => {
              const active = activeSection === s.id;
              return (
                <div
                  key={s.id}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs font-medium transition-all ${
                    active
                      ? "bg-primary-fixed-dim/20 text-primary font-bold border-l-2 border-primary"
                      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  }`}
                >
                  <button onClick={() => scrollToSection(s.id)} className="flex items-center gap-2 truncate flex-1 text-left">
                    <MaterialIcon name={SECTION_META[s.type].icon} size={16} fill={active} />
                    <span className="truncate">{s.title}</span>
                  </button>
                  <button
                    onClick={() => removeSection(s.id)}
                    className="text-outline hover:text-error shrink-0 ml-1"
                    title="Remove section"
                  >
                    <MaterialIcon name="close" size={14} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-outline-variant/60 relative">
            {addMenuOpen && (
              <div className="absolute bottom-full left-3 right-3 mb-2 bg-surface-container-high border border-outline-variant rounded-xl shadow-lg overflow-hidden z-40 animate-in fade-in">
                {addableOptions.map((type) => (
                  <button
                    key={type}
                    onClick={() => addSection(type)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-on-surface hover:bg-primary-fixed-dim/20 hover:text-primary transition-colors text-left"
                  >
                    <MaterialIcon name={SECTION_META[type].icon} size={16} />
                    {SECTION_META[type].label}
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => setAddMenuOpen((o) => !o)}
              className="w-full py-2 border border-dashed border-outline-variant rounded-lg text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors flex items-center justify-center gap-1"
            >
              <MaterialIcon name={addMenuOpen ? "close" : "add"} size={14} />
              {addMenuOpen ? "Close" : "Add Section"}
            </button>
          </div>
        </aside>

        {/* PANE 2: Center Editor */}
        <section className="flex-1 bg-surface-container-low overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-2xl mx-auto space-y-6 pb-24">
            {/* Personal Info */}
            <div id="section-personal" className={`glass-card p-0 overflow-hidden scroll-mt-4 ${ringFor("personal")}`}>
              <div className="p-4 border-b border-outline-variant/60 bg-surface-container-lowest flex items-center gap-2">
                <MaterialIcon name="person" className="text-primary" size={18} />
                <h3 className="font-headline font-bold text-sm text-on-surface">Personal Info & Contact</h3>
              </div>
              <AtsSectionNote verdict={verdictByKey.get("personal")} />
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    {key: "name", label: "Full Name", icon: "person"},
                    {key: "headline", label: "Professional Headline", icon: "badge"},
                    {key: "email", label: "Email", icon: "mail"},
                    {key: "phone", label: "Phone", icon: "call"},
                    {key: "location", label: "Location", icon: "location_on"},
                    {key: "linkedinUrl", label: "LinkedIn", icon: "link"},
                    {key: "githubUrl", label: "GitHub", icon: "code"},
                    {key: "portfolioUrl", label: "Portfolio / Website", icon: "language"},
                  ] as const
                ).map((field) => (
                  <div key={field.key}>
                    <label className="block font-label text-[11px] font-semibold text-on-surface-variant mb-1">
                      {field.label}
                    </label>
                    <div className="relative">
                      <MaterialIcon
                        name={field.icon}
                        size={15}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-outline"
                      />
                      <input
                        type="text"
                        value={personal[field.key]}
                        onChange={(e) => setPersonal({...personal, [field.key]: e.target.value})}
                        className="input-base pl-8 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Professional Summary */}
            <div id="section-summary" className={`glass-card p-0 overflow-hidden scroll-mt-4 ${ringFor("summary")}`}>
              <div className="p-4 border-b border-outline-variant/60 bg-surface-container-lowest flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MaterialIcon name="summarize" className="text-primary" size={18} />
                  <h3 className="font-headline font-bold text-sm text-on-surface">Professional Summary</h3>
                </div>
                <button
                  onClick={() =>
                    setSummary(
                      "High-impact Senior Software Engineer specialized in microservices, distributed cloud architectures, and full-stack performance optimization. Proven history leading migrations, scaling systems to 10M+ daily users, and mentoring engineering teams without fabricating experience."
                    )
                  }
                  className="btn-ghost text-xs py-1 px-2.5 flex items-center gap-1"
                >
                  <MaterialIcon name="auto_awesome" size={14} />
                  AI Rephrase
                </button>
              </div>
              <AtsSectionNote verdict={verdictByKey.get("summary")} />
              <div className="p-4">
                <textarea
                  rows={4}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="input-base text-xs md:text-sm font-body leading-relaxed resize-none"
                />
              </div>
            </div>

            {/* Experience */}
            <div id="section-experience" className={`glass-card p-0 overflow-hidden ai-glow-border scroll-mt-4 ${ringFor("experience")}`}>
              <div className="p-4 border-b border-outline-variant/60 bg-surface-container-lowest flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MaterialIcon name="work" className="text-primary" size={18} />
                  <h3 className="font-headline font-bold text-sm text-on-surface">Experience & Achievements</h3>
                </div>
                <Badge tone="success" dot>
                  AI Impact Scoring Active
                </Badge>
              </div>
              <AtsSectionNote verdict={verdictByKey.get("experience")} />

              <div className="p-4 space-y-6">
                {experiences.map((exp) => (
                  <div key={exp.id} className="border border-outline-variant/70 rounded-xl p-4 bg-surface-container-lowest/60 space-y-3.5">
                    <div className="space-y-2.5">
                      <div>
                        <label className="block font-label text-[11px] font-semibold text-on-surface-variant mb-1">
                          Job Title
                        </label>
                        <input
                          type="text"
                          value={exp.title}
                          onChange={(e) => setExperienceField(exp.id, "title", e.target.value)}
                          placeholder="e.g. Senior Software Engineer"
                          className="input-base text-sm font-headline font-bold"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block font-label text-[11px] font-semibold text-on-surface-variant mb-1">
                            Company
                          </label>
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) => setExperienceField(exp.id, "company", e.target.value)}
                            placeholder="e.g. TechNova Solutions"
                            className="input-base text-xs"
                          />
                        </div>
                        <div>
                          <label className="block font-label text-[11px] font-semibold text-on-surface-variant mb-1">
                            Duration
                          </label>
                          <input
                            type="text"
                            value={exp.period}
                            onChange={(e) => setExperienceField(exp.id, "period", e.target.value)}
                            placeholder="e.g. 2021 – Present"
                            className="input-base text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {exp.bullets.map((bullet) => (
                        <BulletRow
                          key={bullet.id}
                          bullet={bullet}
                          onChangeText={(text) => updateExperienceBullet(exp.id, bullet.id, text)}
                          onDelete={() => handleDeleteBullet(exp.id, bullet.id)}
                          onApply={(text) => handleApplySuggestion(exp.id, bullet.id, text)}
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => handleAddBullet(exp.id)}
                      className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 pt-1"
                    >
                      <MaterialIcon name="add" size={14} />
                      Add Bullet
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div id="section-skills" className={`glass-card p-0 overflow-hidden scroll-mt-4 ${ringFor("skills")}`}>
              <div className="p-4 border-b border-outline-variant/60 bg-surface-container-lowest flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MaterialIcon name="psychology" className="text-primary" size={18} />
                  <h3 className="font-headline font-bold text-sm text-on-surface">Skills & Technologies</h3>
                </div>
                <span className="font-label text-xs text-on-surface-variant">{skills.length} skills listed</span>
              </div>
              <AtsSectionNote verdict={verdictByKey.get("skills")} />
              <div className="p-4 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 bg-surface-container-high px-3 py-1 rounded-full text-xs font-medium text-on-surface border border-outline-variant/60"
                    >
                      <span>{skill}</span>
                      <button
                        onClick={() => setSkills(skills.filter((_, i) => i !== index))}
                        className="hover:text-error text-outline"
                      >
                        <MaterialIcon name="close" size={12} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={skillDraft}
                    placeholder="Add a skill and press Enter…"
                    onChange={(e) => setSkillDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    className="input-base text-xs flex-1"
                  />
                  <button onClick={addSkill} className="btn-secondary text-xs py-1.5 px-3 shrink-0">
                    <MaterialIcon name="add" size={14} />
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Optional + custom sections */}
            {extraSections.map((section, index) => (
              <div key={section.id} id={`section-${section.id}`} className={`glass-card p-0 overflow-hidden scroll-mt-4 ${ringFor("extra-" + index)}`}>
                <div className="p-4 border-b border-outline-variant/60 bg-surface-container-lowest flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <MaterialIcon name={SECTION_META[section.type].icon} className="text-primary shrink-0" size={18} />
                    {section.type === "custom" ? (
                      <input
                        type="text"
                        value={section.title}
                        onChange={(e) => setCustomTitle(section.id, e.target.value)}
                        className="bg-transparent border-none font-headline font-bold text-sm text-on-surface focus:ring-0 p-0 truncate"
                      />
                    ) : (
                      <h3 className="font-headline font-bold text-sm text-on-surface truncate">{section.title}</h3>
                    )}
                    <Badge tone="secondary">Optional</Badge>
                  </div>
                  <button
                    onClick={() => removeSection(section.id)}
                    className="text-on-surface-variant hover:text-error p-1 rounded-lg hover:bg-surface-container-high transition-colors shrink-0"
                    title="Remove section"
                  >
                    <MaterialIcon name="delete" size={16} />
                  </button>
                </div>
                <AtsSectionNote verdict={verdictByKey.get("extra-" + index)} />

                <div className="p-4 space-y-4">
                  {/* PROJECTS */}
                  {section.type === "projects" &&
                    section.entries.map((entry) => (
                      <div key={entry.id} className="border border-outline-variant/70 rounded-xl p-4 bg-surface-container-lowest/60 space-y-3">
                        <div className="flex items-start gap-2">
                          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={entry.title}
                              placeholder="Project name"
                              onChange={(e) => setProjectField(section.id, entry.id, "title", e.target.value)}
                              className="input-base text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={entry.meta}
                              placeholder="Stack / role / timeframe"
                              onChange={(e) => setProjectField(section.id, entry.id, "meta", e.target.value)}
                              className="input-base text-xs"
                            />
                          </div>
                          <button
                            onClick={() => removeProject(section.id, entry.id)}
                            className="text-outline hover:text-error p-1 shrink-0"
                            title="Delete project"
                          >
                            <MaterialIcon name="close" size={16} />
                          </button>
                        </div>
                        <div className="space-y-3">
                          {entry.bullets.map((bullet) => (
                            <BulletRow
                              key={bullet.id}
                              bullet={bullet}
                              onChangeText={(text) => setProjectBullet(section.id, entry.id, bullet.id, text)}
                              onDelete={() => deleteProjectBullet(section.id, entry.id, bullet.id)}
                              onApply={(text) => setProjectBullet(section.id, entry.id, bullet.id, text)}
                            />
                          ))}
                        </div>
                        <button
                          onClick={() => addProjectBullet(section.id, entry.id)}
                          className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                        >
                          <MaterialIcon name="add" size={14} />
                          Add Bullet
                        </button>
                      </div>
                    ))}
                  {section.type === "projects" && (
                    <button
                      onClick={() => addProject(section.id)}
                      className="w-full py-2 border border-dashed border-outline-variant rounded-lg text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors flex items-center justify-center gap-1"
                    >
                      <MaterialIcon name="add" size={14} />
                      Add Project
                    </button>
                  )}

                  {/* EDUCATION */}
                  {section.type === "education" &&
                    section.entries.map((entry) => (
                      <div key={entry.id} className="flex items-start gap-2">
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={entry.degree}
                            placeholder="Degree / program"
                            onChange={(e) => setEducationField(section.id, entry.id, "degree", e.target.value)}
                            className="input-base text-xs font-semibold sm:col-span-1"
                          />
                          <input
                            type="text"
                            value={entry.school}
                            placeholder="School / institution"
                            onChange={(e) => setEducationField(section.id, entry.id, "school", e.target.value)}
                            className="input-base text-xs"
                          />
                          <input
                            type="text"
                            value={entry.period}
                            placeholder="Years (e.g. 2014 – 2018)"
                            onChange={(e) => setEducationField(section.id, entry.id, "period", e.target.value)}
                            className="input-base text-xs"
                          />
                        </div>
                        <button
                          onClick={() => removeEducation(section.id, entry.id)}
                          className="text-outline hover:text-error p-1 shrink-0"
                          title="Delete entry"
                        >
                          <MaterialIcon name="close" size={16} />
                        </button>
                      </div>
                    ))}
                  {section.type === "education" && (
                    <button
                      onClick={() => addEducation(section.id)}
                      className="w-full py-2 border border-dashed border-outline-variant rounded-lg text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors flex items-center justify-center gap-1"
                    >
                      <MaterialIcon name="add" size={14} />
                      Add Education
                    </button>
                  )}

                  {/* CERTIFICATIONS */}
                  {section.type === "certifications" &&
                    section.entries.map((entry) => (
                      <div key={entry.id} className="flex items-start gap-2">
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={entry.name}
                            placeholder="Certification"
                            onChange={(e) => setCertField(section.id, entry.id, "name", e.target.value)}
                            className="input-base text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={entry.issuer}
                            placeholder="Issuing body"
                            onChange={(e) => setCertField(section.id, entry.id, "issuer", e.target.value)}
                            className="input-base text-xs"
                          />
                          <input
                            type="text"
                            value={entry.year}
                            placeholder="Year"
                            onChange={(e) => setCertField(section.id, entry.id, "year", e.target.value)}
                            className="input-base text-xs"
                          />
                        </div>
                        <button
                          onClick={() => removeCert(section.id, entry.id)}
                          className="text-outline hover:text-error p-1 shrink-0"
                          title="Delete entry"
                        >
                          <MaterialIcon name="close" size={16} />
                        </button>
                      </div>
                    ))}
                  {section.type === "certifications" && (
                    <button
                      onClick={() => addCert(section.id)}
                      className="w-full py-2 border border-dashed border-outline-variant rounded-lg text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors flex items-center justify-center gap-1"
                    >
                      <MaterialIcon name="add" size={14} />
                      Add Certification
                    </button>
                  )}

                  {/* ACHIEVEMENTS + CUSTOM (item lists) */}
                  {(section.type === "achievements" || section.type === "custom") && (
                    <>
                      {section.items.map((item, index) => (
                        <div key={index} className="flex items-start gap-2 group">
                          <textarea
                            rows={2}
                            value={item}
                            placeholder={
                              section.type === "achievements"
                                ? "e.g. Winner, Company Hackathon 2023 — built an internal tool adopted by 3 teams"
                                : "Add a line for this section…"
                            }
                            onChange={(e) => setItem(section.id, index, e.target.value)}
                            className="input-base text-xs resize-none font-body leading-relaxed flex-1"
                          />
                          <button
                            onClick={() => deleteItem(section.id, index)}
                            className="text-outline hover:text-error p-1 opacity-40 group-hover:opacity-100 transition-opacity"
                            title="Delete item"
                          >
                            <MaterialIcon name="close" size={16} />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => addItem(section.id)}
                        className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                      >
                        <MaterialIcon name="add" size={14} />
                        Add Item
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PANE 3: Right Live Preview & ATS Drawer */}
        <aside className="w-[420px] bg-surface-container-lowest border-l border-outline-variant hidden lg:flex flex-col shrink-0 overflow-hidden">
          <div className="h-10 border-b border-outline-variant/60 px-4 flex items-center justify-between bg-surface text-xs text-on-surface-variant shrink-0">
            <span className="font-label font-semibold flex items-center gap-1">
              <MaterialIcon name="find_in_page" size={16} />
              Page 1 of 1 (ATS Safe)
            </span>
            <Badge tone="success" dot>
              Fit to 1 Page
            </Badge>
          </div>

          <div className="flex-1 bg-surface-container-low overflow-y-auto p-4 flex flex-col items-center custom-scrollbar">
            <div className="w-[360px] bg-white rounded shadow-sm border border-outline-variant p-5 font-body text-[10px] text-slate-800 space-y-2.5 selection:bg-indigo-100">
              {/* Header */}
              <div className="border-b-2 border-slate-800 pb-1.5 text-center">
                <h1 className="font-headline font-bold text-sm text-slate-900 tracking-tight uppercase">
                  {personal.name || "Your Name"}
                </h1>
                {contactLine && <p className="text-[9px] text-slate-600">{contactLine}</p>}
                {linksLine && <p className="text-[8.5px] text-slate-500 mt-0.5">{linksLine}</p>}
              </div>

              {/* Summary */}
              {summary.trim() && (
                <div>
                  <h2 className="font-label font-bold text-[10px] text-primary uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-1">
                    Professional Summary
                  </h2>
                  <p className="text-[9px] leading-relaxed text-slate-700">{summary}</p>
                </div>
              )}

              {/* Experience */}
              <div>
                <h2 className="font-label font-bold text-[10px] text-primary uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-1">
                  Experience
                </h2>
                <div className="space-y-2">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="space-y-0.5">
                      <div className="flex justify-between font-semibold text-[9.5px]">
                        <span>{exp.company} — {exp.title}</span>
                        <span className="text-slate-500 font-normal">{exp.period}</span>
                      </div>
                      <ul className="list-disc pl-3 text-[8.5px] space-y-0.5 text-slate-700 leading-tight">
                        {exp.bullets.map((b) => (
                          <li key={b.id}>{b.text}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills */}
              {skills.length > 0 && (
                <div>
                  <h2 className="font-label font-bold text-[10px] text-primary uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-1">
                    Core Skills
                  </h2>
                  <p className="text-[8.5px] text-slate-700 leading-normal">{skills.join(" • ")}</p>
                </div>
              )}

              {/* Optional + custom sections */}
              {extraSections.filter(extraHasContent).map((section) => (
                <div key={section.id}>
                  <h2 className="font-label font-bold text-[10px] text-primary uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-1">
                    {section.title}
                  </h2>

                  {section.type === "projects" && (
                    <div className="space-y-1.5">
                      {section.entries
                        .filter((e) => e.title.trim() || e.bullets.some((b) => b.text.trim()))
                        .map((entry) => (
                          <div key={entry.id} className="space-y-0.5">
                            <div className="flex justify-between font-semibold text-[9.5px]">
                              <span>{entry.title || "Untitled project"}</span>
                              {entry.meta && <span className="text-slate-500 font-normal">{entry.meta}</span>}
                            </div>
                            <ul className="list-disc pl-3 text-[8.5px] space-y-0.5 text-slate-700 leading-tight">
                              {entry.bullets
                                .filter((b) => b.text.trim())
                                .map((b) => (
                                  <li key={b.id}>{b.text}</li>
                                ))}
                            </ul>
                          </div>
                        ))}
                    </div>
                  )}

                  {section.type === "education" && (
                    <div className="space-y-0.5">
                      {section.entries
                        .filter((e) => e.degree.trim() || e.school.trim())
                        .map((entry) => (
                          <div key={entry.id} className="flex justify-between text-[9px]">
                            <span>
                              <span className="font-semibold">{entry.degree}</span>
                              {entry.school && <span className="text-slate-600">{entry.degree ? ", " : ""}{entry.school}</span>}
                            </span>
                            {entry.period && <span className="text-slate-500">{entry.period}</span>}
                          </div>
                        ))}
                    </div>
                  )}

                  {section.type === "certifications" && (
                    <ul className="list-disc pl-3 text-[8.5px] space-y-0.5 text-slate-700 leading-tight">
                      {section.entries
                        .filter((e) => e.name.trim())
                        .map((entry) => (
                          <li key={entry.id}>
                            <span className="font-semibold">{entry.name}</span>
                            {(entry.issuer || entry.year) && (
                              <span className="text-slate-600">
                                {" "}— {[entry.issuer, entry.year].filter(Boolean).join(", ")}
                              </span>
                            )}
                          </li>
                        ))}
                    </ul>
                  )}

                  {(section.type === "achievements" || section.type === "custom") && (
                    <ul className="list-disc pl-3 text-[8.5px] space-y-0.5 text-slate-700 leading-tight">
                      {section.items
                        .filter((i) => i.trim())
                        .map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ATS Health Drawer — real, on-demand AI results */}
          <div className="border-t border-outline-variant bg-surface shrink-0">
            <button
              onClick={() => setAtsDrawerOpen(!atsDrawerOpen)}
              className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-surface-container-high/40 transition-colors text-left"
            >
              <div className="flex items-center gap-2">
                <MaterialIcon name="health_and_safety" size={18} className="text-tertiary-container" />
                <span className="font-label text-xs font-bold text-on-surface">ATS Health Score</span>
                {atsReview ? (
                  <span className={`font-label text-xs font-bold px-2 py-0.5 rounded-full bg-surface-container-high ${metricColor(atsReview.overall)}`}>
                    {atsReview.overall} / 100
                  </span>
                ) : (
                  <span className="font-label text-[11px] font-medium text-on-surface-variant bg-surface-container-high px-2 py-0.5 rounded-full">
                    Not analyzed
                  </span>
                )}
              </div>
              <MaterialIcon
                name="expand_more"
                size={18}
                className={`text-outline transition-transform duration-200 ${atsDrawerOpen ? "rotate-180" : ""}`}
              />
            </button>

            {atsDrawerOpen && (
              <div className="px-4 pb-4 pt-1 space-y-3 text-xs animate-in fade-in">
                {atsError && (
                  <div className="rounded-lg border border-error-container/60 bg-error-container/20 p-3 text-error flex items-start gap-2">
                    <MaterialIcon name="error" size={16} className="shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{atsError}</span>
                  </div>
                )}

                {atsReview ? (
                  <>
                    <p className="text-on-surface-variant leading-relaxed">{atsReview.summary}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {(
                        [
                          ["Parsing", atsReview.metrics.parsing],
                          ["Formatting", atsReview.metrics.formatting],
                          ["Readability", atsReview.metrics.readability],
                          ["Impact", atsReview.metrics.impact],
                        ] as const
                      ).map(([label, value]) => (
                        <div key={label} className="flex justify-between items-center bg-surface-container-low px-2.5 py-1.5 rounded-lg">
                          <span className="text-on-surface-variant font-medium text-[11px]">{label}</span>
                          <span className={`font-label font-bold text-[11px] ${metricColor(value)}`}>{value}%</span>
                        </div>
                      ))}
                    </div>
                    {(() => {
                      const flagged = atsReview.sections.filter((s) => s.severity !== "good").length;
                      return (
                        <p className="text-[11px] text-on-surface-variant flex items-start gap-1.5">
                          <MaterialIcon
                            name={flagged ? "flag" : "check_circle"}
                            size={14}
                            className={`shrink-0 mt-0.5 ${flagged ? "text-amber-600" : "text-tertiary-container"}`}
                          />
                          <span className="leading-relaxed">
                            {flagged
                              ? `${flagged} section${flagged > 1 ? "s" : ""} flagged — see the highlighted cards to edit or remove.`
                              : "No section issues found — every section looks ATS-friendly."}
                          </span>
                        </p>
                      );
                    })()}
                    <button
                      onClick={handleAnalyze}
                      disabled={analyzing}
                      className="btn-secondary text-xs py-1.5 px-3 w-full justify-center disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <MaterialIcon name={analyzing ? "progress_activity" : "refresh"} size={14} className={analyzing ? "animate-spin" : ""} />
                      {analyzing ? "Analyzing…" : "Re-analyze"}
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center text-center gap-2 py-2">
                    <MaterialIcon
                      name={analyzing ? "progress_activity" : "fact_check"}
                      size={22}
                      className={analyzing ? "animate-spin text-primary" : "text-outline"}
                    />
                    <p className="text-[11px] text-on-surface-variant leading-relaxed">
                      {analyzing
                        ? "Analyzing your resume with AI…"
                        : "Not analyzed yet. Run an AI check to flag sections that aren't ATS-friendly."}
                    </p>
                    {!analyzing && (
                      <button onClick={handleAnalyze} className="btn-primary text-xs py-1.5 px-3.5 mt-1">
                        <MaterialIcon name="fact_check" size={14} />
                        Analyze with AI
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
