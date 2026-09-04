"use client";

import {useEffect, useState} from "react";
import {useParams, useRouter} from "next/navigation";
import Link from "next/link";
import {Badge, GlassCard, MaterialIcon, ScoreRadial} from "@/components/ui";

type RequirementItem = {
  id: string;
  name: string;
  importance: "Must Have" | "Preferred" | "Responsibility" | "Soft Skill";
  evidence: string;
  status: "strong" | "partial" | "missing";
};

type AnalysisData = {
  role: string;
  company: string;
  location: string;
  overallScore: number;
  skillsScore: number;
  experienceScore: number;
  keywordsScore: number;
  educationScore: number;
  seniorityScore: number;
  industryScore: number;
  requirements: RequirementItem[];
  missingKeywords: string[];
  semanticMatches: {original: string; target: string}[];
  foundKeywords: string[];
};

const defaultAnalysis: AnalysisData = {
  role: "Senior Backend Engineer",
  company: "Microsoft",
  location: "Seattle, WA / Remote",
  overallScore: 78,
  skillsScore: 81,
  experienceScore: 76,
  keywordsScore: 72,
  educationScore: 100,
  seniorityScore: 84,
  industryScore: 68,
  requirements: [
    {id: "r1", name: "Java / Node.js Microservices", importance: "Must Have", evidence: "3 verified positions", status: "strong"},
    {id: "r2", name: "Docker & Container Orchestration", importance: "Must Have", evidence: "2 verified projects", status: "strong"},
    {id: "r3", name: "Distributed Systems Architecture", importance: "Must Have", evidence: "TechNova migration", status: "strong"},
    {id: "r4", name: "Spring Boot / Enterprise Frameworks", importance: "Must Have", evidence: "Not explicitly listed", status: "missing"},
    {id: "r5", name: "AWS / Azure Cloud Deployment", importance: "Preferred", evidence: "CloudScale CI/CD", status: "partial"},
    {id: "r6", name: "Kubernetes cluster management", importance: "Preferred", evidence: "Docker Compose listed", status: "partial"},
  ],
  missingKeywords: ["Spring Boot", "Kubernetes", "Microservices Governance"],
  semanticMatches: [
    {original: "SQL Server / PostgreSQL", target: "Relational Database Design"},
    {original: "Express / NestJS", target: "Backend API Frameworks"},
  ],
  foundKeywords: ["Node.js", "Docker", "AWS", "Redis", "TypeScript", "REST APIs", "CI/CD", "Git", "Agile"],
};

export default function JobAnalysisPage() {
  const {id} = useParams<{id: string}>();
  const router = useRouter();
  const [data, setData] = useState<AnalysisData>(defaultAnalysis);
  const [activeReqTab, setActiveReqTab] = useState<string>("all");
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    fetch(`/api/jobs/${encodeURIComponent(id)}/analysis`, {cache: "no-store"})
      .then(async (res) => {
        if (res.ok) {
          const resData = await res.json();
          if (resData.analysis) {
            // merge with structure
            setData((prev) => ({
              ...prev,
              role: resData.analysis.role || prev.role,
              company: resData.analysis.company || prev.company,
              location: resData.analysis.location || prev.location,
              overallScore: resData.analysis.score?.overall || prev.overallScore,
            }));
          }
        }
      })
      .catch(() => {});
  }, [id]);

  const filteredRequirements = data.requirements.filter((req) => {
    if (activeReqTab === "all") return true;
    if (activeReqTab === "must_have") return req.importance === "Must Have";
    if (activeReqTab === "preferred") return req.importance === "Preferred";
    return true;
  });

  return (
    <div className="space-y-6 pb-16">
      {/* Role Hero Card */}
      <GlassCard className="p-6 md:p-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative overflow-hidden">
        {/* Left Indicator Strip */}
        <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-tertiary-container" />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <h1 className="font-headline text-2xl md:text-3xl font-bold text-on-surface tracking-tight">
              {data.role}
            </h1>
            <button
              onClick={() => setBookmarked(!bookmarked)}
              className="text-on-surface-variant hover:text-primary transition-colors p-1"
              title="Bookmark Job"
            >
              <MaterialIcon name="bookmark" fill={bookmarked} size={22} className={bookmarked ? "text-primary" : ""} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm font-body text-on-surface-variant mb-6">
            <span className="flex items-center gap-1 font-semibold text-on-surface">
              <MaterialIcon name="corporate_fare" size={16} />
              {data.company}
            </span>
            <span className="flex items-center gap-1">
              <MaterialIcon name="location_on" size={16} />
              {data.location}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/jobs/${id}/tailor`}
              className="btn-primary py-2.5 px-6 shadow-sm flex items-center gap-2"
            >
              <MaterialIcon name="edit_document" size={18} />
              Tailor My Resume
            </Link>
            <Link
              href={`/applications`}
              className="btn-secondary py-2.5 px-5"
            >
              View in Applications
            </Link>
          </div>
        </div>

        {/* Right Radial Match Score Card */}
        <div className="bg-surface-container-low/70 rounded-2xl p-5 border border-outline-variant/60 flex items-center gap-5 w-full lg:w-auto shrink-0">
          <ScoreRadial score={data.overallScore} size={100} label="" color="#006e4b" />
          <div className="max-w-[200px]">
            <Badge tone="success" dot className="mb-1.5">
              Good Match
            </Badge>
            <p className="font-body text-xs text-on-surface-variant leading-relaxed">
              You meet most core requirements. Addressing 2 minor keyword gaps will maximize interview callbacks.
            </p>
          </div>
        </div>
      </GlassCard>

      {/* 6-Metric Breakdown Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          {label: "Skills", score: `${data.skillsScore}%`, tone: "text-tertiary-container"},
          {label: "Experience", score: `${data.experienceScore}%`, tone: "text-tertiary-container"},
          {label: "Keywords", score: `${data.keywordsScore}%`, tone: "text-amber-600"},
          {label: "Education", score: "100%", tone: "text-tertiary-container", verified: true},
          {label: "Seniority", score: `${data.seniorityScore}%`, tone: "text-tertiary-container"},
          {label: "Industry", score: `${data.industryScore}%`, tone: "text-on-surface"},
        ].map((metric) => (
          <GlassCard key={metric.label} className="p-4 hover:shadow-sm transition-all text-center">
            <span className="font-label text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">
              {metric.label}
            </span>
            <div className={`font-headline text-2xl font-bold ${metric.tone} flex items-center justify-center gap-1`}>
              {metric.score}
              {metric.verified && <MaterialIcon name="verified" size={16} className="text-tertiary-container" />}
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Detailed Requirements Table */}
      <GlassCard className="p-0 overflow-hidden">
        <div className="border-b border-outline-variant/60 px-6 pt-5 bg-surface-container-low/40">
          <h2 className="font-headline text-lg font-bold text-on-surface mb-4">Detailed Requirements Breakdown</h2>
          <div className="flex gap-6 overflow-x-auto no-scrollbar font-label text-xs font-semibold">
            {[
              {id: "all", label: "All Requirements"},
              {id: "must_have", label: "Must Have"},
              {id: "preferred", label: "Preferred"},
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveReqTab(tab.id)}
                className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
                  activeReqTab === tab.id
                    ? "border-primary text-primary font-bold"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant/60 font-label uppercase text-on-surface-variant tracking-wider font-semibold">
                <th className="px-6 py-3">Requirement</th>
                <th className="px-6 py-3">Importance</th>
                <th className="px-6 py-3">Resume Evidence</th>
                <th className="px-6 py-3 text-right">Truth Match</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 font-body">
              {filteredRequirements.map((req) => (
                <tr key={req.id} className="hover:bg-surface-container-low/40 transition-colors">
                  <td className="px-6 py-3.5 font-headline font-semibold text-on-surface text-xs md:text-sm">
                    {req.name}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        req.importance === "Must Have"
                          ? "bg-surface-container-high text-on-surface font-bold"
                          : "bg-surface-container text-on-surface-variant"
                      }`}
                    >
                      {req.importance}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-on-surface-variant">
                    {req.evidence}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    {req.status === "strong" && (
                      <span className="inline-flex items-center gap-1 text-tertiary-container bg-tertiary-container/10 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                        <MaterialIcon name="check_circle" size={14} />
                        Strong Match
                      </span>
                    )}
                    {req.status === "partial" && (
                      <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-500/10 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                        <MaterialIcon name="remove" size={14} />
                        Partial Match
                      </span>
                    )}
                    {req.status === "missing" && (
                      <span className="inline-flex items-center gap-1 text-error bg-error-container/40 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                        <MaterialIcon name="error" size={14} />
                        Missing Keyword
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Keyword Gap Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Missing */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline font-bold text-sm text-on-surface">Missing Keywords</h3>
            <span className="text-xs font-semibold text-error">{data.missingKeywords.length} gaps</span>
          </div>
          <p className="font-body text-xs text-on-surface-variant">
            These terms appear frequently in the job description but are missing from your resume.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {data.missingKeywords.map((kw) => (
              <span
                key={kw}
                className="bg-error-container/30 border border-error-container/60 text-on-error-container text-xs px-2.5 py-1 rounded-lg font-medium"
              >
                {kw}
              </span>
            ))}
          </div>
        </GlassCard>

        {/* Semantic Matches */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline font-bold text-sm text-on-surface">Semantic Alignments</h3>
            <MaterialIcon name="auto_awesome" size={16} className="text-primary" />
          </div>
          <p className="font-body text-xs text-on-surface-variant">
            Equivalent experiences translated truthfully into employer terminology.
          </p>
          <div className="space-y-2 pt-1">
            {data.semanticMatches.map((sm, i) => (
              <div
                key={i}
                className="bg-surface-container-low p-2.5 rounded-xl border border-outline-variant/60 text-xs flex items-center justify-between"
              >
                <span className="text-on-surface font-medium">{sm.original}</span>
                <MaterialIcon name="arrow_forward" size={14} className="text-outline mx-1" />
                <span className="text-primary font-semibold">{sm.target}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Found */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline font-bold text-sm text-on-surface">Verified Matches</h3>
            <span className="text-xs font-semibold text-tertiary-container">{data.foundKeywords.length} matched</span>
          </div>
          <p className="font-body text-xs text-on-surface-variant">
            Exact matching terms verified from your career profile.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {data.foundKeywords.map((kw) => (
              <span
                key={kw}
                className="bg-surface-container-high border border-outline-variant/60 text-on-surface text-xs px-2.5 py-1 rounded-lg font-medium"
              >
                {kw}
              </span>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
