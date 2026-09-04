"use client";

import {useState} from "react";
import Link from "next/link";
import {Badge, GlassCard, MaterialIcon} from "@/components/ui";

type Template = {
  id: string;
  name: string;
  category: "all" | "minimal" | "executive" | "modern" | "technical";
  atsScore: number;
  description: string;
  tags: string[];
  recommendedFor: string;
  popular?: boolean;
};

const templates: Template[] = [
  {
    id: "modern-architect",
    name: "ApplyWise Modern Architect",
    category: "modern",
    atsScore: 99,
    description: "Engineered for maximum ATS parseability with clean section hierarchies and crisp typography.",
    tags: ["Single Column", "High Density", "ATS Optimized"],
    recommendedFor: "Software Engineers, Product Managers & Data Scientists",
    popular: true,
  },
  {
    id: "executive-clean",
    name: "Executive Minimalist",
    category: "executive",
    atsScore: 98,
    description: "Sophisticated serif header paired with clean sans-serif body for VP and Director level applications.",
    tags: ["Executive", "Multi-page Ready", "Leadership Focused"],
    recommendedFor: "Engineering Managers, Directors & Executives",
  },
  {
    id: "minimal-compact",
    name: "Standard Technical 1-Page",
    category: "minimal",
    atsScore: 100,
    description: "Ultra-compact single page template designed to pass legacy and modern enterprise ATS filters.",
    tags: ["Ultra Compact", "Pure Text", "1-Page Guarantee"],
    recommendedFor: "FAANG & Tier-1 Tech Applications",
    popular: true,
  },
  {
    id: "technical-split",
    name: "Technical Impact Grid",
    category: "technical",
    atsScore: 97,
    description: "Emphasizes core technical stack, project metrics, and GitHub/system architecture highlights.",
    tags: ["Skills First", "Metrics Emphasized", "Clean Dividers"],
    recommendedFor: "Backend, DevOps & Infrastructure Specialists",
  },
];

export default function TemplatesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  const filteredTemplates = templates.filter(
    (t) => selectedCategory === "all" || t.category === selectedCategory
  );

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-label text-xs font-bold text-primary uppercase tracking-wider">
              ApplyWise Architect
            </span>
            <Badge tone="success" dot>
              100% ATS Verified
            </Badge>
          </div>
          <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tight text-on-surface">
            Resume Template Library
          </h1>
          <p className="font-body text-sm text-on-surface-variant mt-1 max-w-2xl">
            Professionally designed, ATS-optimized templates crafted according to modern recruitment standards.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/studio" className="btn-primary">
            <MaterialIcon name="auto_awesome" size={18} />
            Open Resume Studio
          </Link>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {[
          {id: "all", label: "All Templates"},
          {id: "modern", label: "Modern Tech"},
          {id: "minimal", label: "Minimalist"},
          {id: "executive", label: "Executive"},
          {id: "technical", label: "Technical"},
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedCategory(tab.id)}
            className={`px-4 py-2 rounded-full font-label text-xs md:text-sm font-semibold transition-all shrink-0 ${
              selectedCategory === tab.id
                ? "bg-primary-container text-on-primary shadow-xs"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">
        {filteredTemplates.map((template) => (
          <div
            key={template.id}
            className="glass-card group flex flex-col p-0 overflow-hidden hover:-translate-y-1 hover:border-primary/50 transition-all duration-200"
          >
            {/* Simulated Miniature A4 Card Preview */}
            <div className="relative bg-surface-container-low h-72 border-b border-outline-variant/60 p-4 flex flex-col items-center justify-center overflow-hidden">
              {/* Miniature page representation */}
              <div className="w-[180px] h-[240px] bg-white rounded shadow-sm border border-outline-variant/70 p-3 flex flex-col gap-1.5 pointer-events-none select-none transform group-hover:scale-105 transition-transform duration-200">
                <div className="border-b border-slate-300 pb-1 text-center">
                  <div className="h-2 w-16 bg-slate-800 rounded-xs mx-auto mb-0.5" />
                  <div className="h-1 w-24 bg-slate-400 rounded-xs mx-auto" />
                </div>
                <div className="space-y-1">
                  <div className="h-1.5 w-12 bg-primary rounded-xs" />
                  <div className="h-1 w-full bg-slate-200 rounded-xs" />
                  <div className="h-1 w-5/6 bg-slate-200 rounded-xs" />
                </div>
                <div className="space-y-1">
                  <div className="h-1.5 w-14 bg-primary rounded-xs" />
                  <div className="h-1 w-full bg-slate-200 rounded-xs" />
                  <div className="h-1 w-4/5 bg-slate-200 rounded-xs" />
                  <div className="h-1 w-full bg-slate-200 rounded-xs" />
                </div>
                <div className="space-y-1">
                  <div className="h-1.5 w-10 bg-primary rounded-xs" />
                  <div className="flex gap-1">
                    <div className="h-1.5 w-6 bg-slate-300 rounded-xs" />
                    <div className="h-1.5 w-6 bg-slate-300 rounded-xs" />
                    <div className="h-1.5 w-6 bg-slate-300 rounded-xs" />
                  </div>
                </div>
              </div>

              {/* Badges on Top */}
              <div className="absolute top-3 left-3 flex gap-1.5">
                <span className="bg-tertiary-container/90 text-white font-label font-bold text-[10px] px-2 py-0.5 rounded-full shadow-xs">
                  {template.atsScore}% ATS Score
                </span>
                {template.popular && (
                  <span className="bg-primary text-white font-label font-bold text-[10px] px-2 py-0.5 rounded-full shadow-xs">
                    Popular
                  </span>
                )}
              </div>
            </div>

            {/* Template Info */}
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-headline font-bold text-base text-on-surface group-hover:text-primary transition-colors">
                  {template.name}
                </h3>
                <p className="font-body text-xs text-on-surface-variant mt-1 line-clamp-2 leading-relaxed">
                  {template.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {template.tags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-surface-container-high text-on-surface-variant font-label text-[10px] font-medium px-2 py-0.5 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-outline-variant/40 flex items-center gap-2">
                <Link
                  href={`/studio?template=${template.id}`}
                  className="btn-primary flex-1 text-xs py-2"
                >
                  Use Template
                </Link>
                <button
                  onClick={() => setPreviewTemplate(template)}
                  className="btn-secondary text-xs py-2 px-3"
                  title="Quick Preview"
                >
                  <MaterialIcon name="visibility" size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl max-w-2xl w-full p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline text-xl font-bold text-on-surface">{previewTemplate.name}</h3>
                  <Badge tone="success">{previewTemplate.atsScore}% ATS Safe</Badge>
                </div>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">{previewTemplate.description}</p>
              </div>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="text-on-surface-variant hover:bg-surface-container-high p-1.5 rounded-lg"
              >
                <MaterialIcon name="close" size={20} />
              </button>
            </div>

            <div className="bg-surface-container-low p-6 rounded-xl border border-outline-variant flex justify-center mb-6">
              <div className="w-[320px] bg-white rounded-lg p-6 shadow-md border border-slate-300 font-body text-xs text-slate-800 space-y-3">
                <div className="border-b-2 border-slate-800 pb-2 text-center">
                  <h2 className="font-headline font-bold text-base text-slate-900">MUHAMMAD</h2>
                  <p className="text-[10px] text-slate-600">Senior Software Engineer • muhammad@example.com • San Francisco, CA</p>
                </div>
                <div>
                  <h3 className="font-label font-bold text-[11px] text-primary uppercase border-b border-slate-200 pb-0.5 mb-1">
                    Summary
                  </h3>
                  <p className="text-[10px] leading-relaxed text-slate-700">
                    Results-driven Senior Engineer with 6+ years designing, developing, and deploying scalable web services.
                  </p>
                </div>
                <div>
                  <h3 className="font-label font-bold text-[11px] text-primary uppercase border-b border-slate-200 pb-0.5 mb-1">
                    Experience
                  </h3>
                  <div className="text-[10px] space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span>TechNova Solutions</span>
                      <span>2021 – Present</span>
                    </div>
                    <p className="text-slate-600 italic">Senior Software Engineer</p>
                    <ul className="list-disc pl-3 text-[9.5px] space-y-0.5 text-slate-700">
                      <li>Led migration of legacy monolith to microservices, improving latency by 40%.</li>
                      <li>Architected real-time event pipeline handling 10M+ daily events.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={() => setPreviewTemplate(null)} className="btn-secondary text-xs">
                Close
              </button>
              <Link
                href={`/studio?template=${previewTemplate.id}`}
                className="btn-primary text-xs"
              >
                Use This Template in Studio
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
