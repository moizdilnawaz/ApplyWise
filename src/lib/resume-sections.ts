import type {ExtractedResumeSections} from "@/lib/ai/schemas";
import type {ResumeExtraSection, ResumeSections} from "@/lib/types";

const clean = (s: string | undefined): string => (s ?? "").trim();
const cleanList = (xs: string[] | undefined): string[] => (xs ?? []).map(clean).filter(Boolean);

const DEFAULT_EXTRA_TITLES: Record<ResumeExtraSection["type"], string> = {
  projects: "Projects",
  achievements: "Achievements",
  education: "Education",
  certifications: "Certifications",
  custom: "Additional",
};

const BULLET_RE = /^[-•*▪◦‣–—·]\s+/;
const stripBullet = (s: string): string => s.replace(BULLET_RE, "").trim();
const isBullet = (s: string): boolean => BULLET_RE.test(s);

// Group verbatim lines into {title, bullets} records: a non-bullet line starts a new
// record (its text becomes the title); bullet lines attach to the current record. The
// extraction prompt asks the model to preserve bullet markers precisely so this works.
function groupLines(items: string[]): Array<{title: string; bullets: string[]}> {
  const groups: Array<{title: string; bullets: string[]}> = [];
  for (const raw of items) {
    const line = clean(raw);
    if (!line) continue;
    if (isBullet(line)) {
      if (!groups.length) groups.push({title: "", bullets: []});
      groups[groups.length - 1].bullets.push(stripBullet(line));
    } else {
      groups.push({title: line, bullets: []});
    }
  }
  return groups.filter((g) => g.title || g.bullets.length);
}

function normalizeExtra(extra: ExtractedResumeSections["extras"][number]): ResumeExtraSection {
  const title = clean(extra.title) || DEFAULT_EXTRA_TITLES[extra.type];
  const lines = cleanList(extra.items);
  switch (extra.type) {
    case "projects":
      return {type: "projects", title, entries: groupLines(lines).map((g) => ({title: g.title, meta: "", bullets: g.bullets}))};
    case "education":
      return {type: "education", title, entries: lines.map((l) => ({degree: stripBullet(l), school: "", period: ""})).filter((e) => e.degree)};
    case "certifications":
      return {type: "certifications", title, entries: lines.map((l) => ({name: stripBullet(l), issuer: "", year: ""})).filter((e) => e.name)};
    case "achievements":
      return {type: "achievements", title, items: lines.map(stripBullet).filter(Boolean)};
    case "custom":
    default:
      return {type: "custom", title, items: lines.map(stripBullet).filter(Boolean)};
  }
}

function nonEmptyExtra(extra: ResumeExtraSection): boolean {
  return extra.type === "achievements" || extra.type === "custom" ? extra.items.length > 0 : extra.entries.length > 0;
}

// Converts the union-free, items-only extraction shape (resumeSectionsExtractSchema)
// into the canonical ResumeSections union the Studio and storage use. Each extra is a
// heading plus verbatim lines; we structure them deterministically here — grouping
// project name/bullet lines into entries, and mapping education/certification lines to
// their single populated field — so faithful extraction survives without the model
// having to fill abstract fields it gets wrong. Empty sections are dropped.
export function normalizeExtractedSections(raw: ExtractedResumeSections): ResumeSections {
  return {
    personal: raw.personal,
    summary: clean(raw.summary),
    experiences: raw.experiences.map((e) => ({
      title: clean(e.title),
      company: clean(e.company),
      period: clean(e.period),
      bullets: cleanList(e.bullets),
    })),
    skills: cleanList(raw.skills),
    extras: raw.extras.map(normalizeExtra).filter(nonEmptyExtra),
  };
}

// Flattens the Studio's current sections into the keyed {key,label,content} list the
// ATS reviewer consumes. The key scheme is deterministic and shared with the Studio so
// each returned verdict maps back to the section that produced it: core sections use
// fixed keys, and each extra uses `extra-<index>` matching its position in `extras`.
export function buildAtsSections(sections: ResumeSections): Array<{key: string; label: string; content: string}> {
  const p = sections.personal;
  const out: Array<{key: string; label: string; content: string}> = [
    {
      key: "personal",
      label: "Personal Info & Contact",
      content: [p.name, p.headline, p.email, p.phone, p.location, p.linkedinUrl, p.githubUrl, p.portfolioUrl].filter(Boolean).join("\n"),
    },
    {key: "summary", label: "Professional Summary", content: sections.summary},
    {
      key: "experience",
      label: "Experience",
      content: sections.experiences
        .map((e) => `${[e.title, e.company, e.period].filter(Boolean).join(" — ")}\n${e.bullets.join("\n")}`.trim())
        .join("\n\n"),
    },
    {key: "skills", label: "Skills & Technologies", content: sections.skills.join(", ")},
  ];

  sections.extras.forEach((extra, index) => {
    let content = "";
    if (extra.type === "projects") {
      content = extra.entries
        .map((e) => `${[e.title, e.meta].filter(Boolean).join(" — ")}\n${e.bullets.join("\n")}`.trim())
        .join("\n\n");
    } else if (extra.type === "education") {
      content = extra.entries.map((e) => [e.degree, e.school, e.period].filter(Boolean).join(", ")).join("\n");
    } else if (extra.type === "certifications") {
      content = extra.entries.map((e) => [e.name, e.issuer, e.year].filter(Boolean).join(" — ")).join("\n");
    } else {
      content = extra.items.join("\n");
    }
    out.push({key: `extra-${index}`, label: extra.title, content});
  });

  return out;
}
