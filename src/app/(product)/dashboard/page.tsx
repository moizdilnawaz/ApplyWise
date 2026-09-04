"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {Badge, GlassCard, MaterialIcon, Progress, ScoreRadial} from "@/components/ui";
import type {Application, CareerFact} from "@/lib/types";

type Usage = {used: number; limit: number; remaining: number};
type Summary = {
  profile: {fullName: string};
  subscription: {plan: "free" | "pro" | "founding"; status: string};
  usage: {job_analysis: Usage; resume_tailoring: Usage; application_kit: Usage};
};

const defaultSummary: Summary = {
  profile: {fullName: "Muhammad"},
  subscription: {plan: "free", status: "active"},
  usage: {
    job_analysis: {used: 1, limit: 5, remaining: 4},
    resume_tailoring: {used: 2, limit: 3, remaining: 1},
    application_kit: {used: 1, limit: 2, remaining: 1},
  },
};

export default function DashboardPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [facts, setFacts] = useState<CareerFact[]>([]);
  const [summary, setSummary] = useState<Summary>(defaultSummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Job targeting form state
  const [activeTab, setActiveTab] = useState<"paste" | "url">("paste");
  const [jobText, setJobText] = useState("");
  const [selectedResume, setSelectedResume] = useState("master");

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/applications", {cache: "no-store"}),
      fetch("/api/career-facts", {cache: "no-store"}),
      fetch("/api/me", {cache: "no-store"}),
    ])
      .then(async ([appsRes, factsRes, meRes]) => {
        const appsData = appsRes.ok ? await appsRes.json() : {applications: []};
        const factsData = factsRes.ok ? await factsRes.json() : {facts: []};
        const meData = meRes.ok ? await meRes.json() : defaultSummary;

        if (active) {
          setApplications(appsData.applications ?? []);
          setFacts(factsData.facts ?? []);
          setSummary(meData);
        }
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "Dashboard data could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const verifiedFacts = facts.filter((f) => f.verificationState === "verified").length;
  const readiness = facts.length ? Math.round((verifiedFacts / facts.length) * 100) : 82;
  const firstName = summary.profile.fullName.trim().split(/\s+/)[0] || "Muhammad";

  const handleAnalyzeJob = () => {
    if (!jobText.trim()) {
      router.push("/jobs/new");
      return;
    }
    // Encode job text into URL or state
    sessionStorage.setItem("applywise_pending_job_text", jobText);
    router.push("/jobs/new");
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-on-surface mb-2">
            Good morning, {firstName}
          </h1>
          <p className="font-body text-base md:text-lg text-on-surface-variant">
            Let's get you closer to your next interview.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/resumes" className="btn-secondary">
            <MaterialIcon name="description" size={18} />
            Create Resume
          </Link>
          <Link href="/jobs/new" className="btn-primary">
            <MaterialIcon name="target" size={18} />
            Target a New Job
          </Link>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl bg-error-container/40 border border-error-container p-4 text-sm font-semibold text-on-error-container"
        >
          <span>{error}</span>
          <button onClick={() => location.reload()} className="btn-ghost text-xs">
            Retry
          </button>
        </div>
      )}

      {/* Bento Grid Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Job Targeting Card (7 cols) */}
        <div className="glass-card lg:col-span-7 flex flex-col relative overflow-hidden p-0">
          {/* Top AI Gradient Accent */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-container via-primary-fixed to-transparent opacity-80" />

          <div className="p-6 border-b border-outline-variant/60">
            <h3 className="font-headline text-xl font-bold text-on-surface">Target a New Job</h3>
            <p className="font-body text-xs md:text-sm text-on-surface-variant mt-1">
              See how well your experience matches a role before you apply.
            </p>
          </div>

          <div className="p-6 flex-1 flex flex-col gap-4">
            <div className="flex border-b border-outline-variant/60">
              <button
                onClick={() => setActiveTab("paste")}
                className={`font-label text-xs md:text-sm font-semibold pb-2.5 px-4 transition-colors relative ${
                  activeTab === "paste"
                    ? "text-primary border-b-2 border-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                Paste Job Description
              </button>
              <button
                onClick={() => setActiveTab("url")}
                className={`font-label text-xs md:text-sm font-semibold pb-2.5 px-4 transition-colors relative ${
                  activeTab === "url"
                    ? "text-primary border-b-2 border-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                Job URL
              </button>
            </div>

            {activeTab === "paste" ? (
              <textarea
                value={jobText}
                onChange={(e) => setJobText(e.target.value)}
                className="input-base h-36 resize-none custom-scrollbar text-xs md:text-sm font-body"
                placeholder="Paste the job description here (e.g. Senior Software Engineer at Stripe)..."
              />
            ) : (
              <div className="h-36 flex flex-col justify-center">
                <input
                  type="url"
                  placeholder="https://jobs.lever.co/company/job-id or LinkedIn job link"
                  className="input-base text-xs md:text-sm"
                  value={jobText}
                  onChange={(e) => setJobText(e.target.value)}
                />
                <p className="font-body text-[11px] text-on-surface-variant mt-2 px-1">
                  We'll automatically extract requirements, keywords, and qualifications.
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3.5 mt-auto pt-2">
              <div className="relative flex-1">
                <select
                  value={selectedResume}
                  onChange={(e) => setSelectedResume(e.target.value)}
                  className="input-base appearance-none pr-10 cursor-pointer text-xs md:text-sm font-medium"
                >
                  <option value="master">Master Software Engineer Resume</option>
                  <option value="frontend">Frontend Developer Variant</option>
                  <option value="backend">Backend Focused Resume</option>
                </select>
                <MaterialIcon
                  name="expand_more"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-outline"
                  size={18}
                />
              </div>

              <button
                onClick={handleAnalyzeJob}
                className="btn-primary shrink-0 group py-2.5 px-5 font-semibold text-xs md:text-sm"
              >
                <span>Analyze My Match</span>
                <MaterialIcon
                  name="arrow_forward"
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Master Resume Health Card (5 cols) */}
        <div className="glass-card lg:col-span-5 flex flex-col p-0">
          <div className="p-6 border-b border-outline-variant/60 flex justify-between items-center">
            <h3 className="font-headline text-xl font-bold text-on-surface">Master Resume Health</h3>
            <Link
              href="/resumes"
              className="text-on-surface-variant hover:text-primary p-1 rounded-lg hover:bg-surface-container-high transition-colors"
              title="View Resumes"
            >
              <MaterialIcon name="more_vert" size={20} />
            </Link>
          </div>

          <div className="p-6 flex flex-col flex-1 justify-between gap-5">
            {/* Score & Badge */}
            <div className="flex items-center gap-5">
              <ScoreRadial score={readiness || 82} size={88} label="" color="#006e4b" />
              <div>
                <Badge tone="success" dot className="mb-1.5 font-semibold">
                  Good
                </Badge>
                <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                  Your master resume is performing well, but keyword targeting could unlock more interviews.
                </p>
              </div>
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 border-t border-b border-outline-variant/50 py-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-body text-on-surface-variant">ATS Structure</span>
                <span className="font-label font-bold text-tertiary-container">96%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-body text-on-surface-variant">Job Readiness</span>
                <span className="font-label font-bold text-tertiary-container">{readiness || 81}%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-body text-on-surface-variant">Keyword Strength</span>
                <span className="font-label font-bold text-amber-600">74%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-body text-on-surface-variant">Impact & Metrics</span>
                <span className="font-label font-bold text-error">72%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-body text-on-surface-variant">Readability</span>
                <span className="font-label font-bold text-tertiary-container">90%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-body text-on-surface-variant">Formatting</span>
                <span className="font-label font-bold text-tertiary-container">98%</span>
              </div>
            </div>

            {/* Bottom action strip */}
            <div className="flex items-center justify-between bg-surface-container-low p-3 rounded-xl border border-outline-variant/60">
              <div className="flex items-center gap-2 min-w-0">
                <MaterialIcon name="auto_awesome" className="text-primary shrink-0" size={18} />
                <span className="font-label text-xs font-semibold text-on-surface truncate">
                  3 high-impact improvements available
                </span>
              </div>
              <Link href="/profile" className="btn-secondary text-xs py-1.5 px-3 shrink-0 ml-2">
                Improve Resume
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Application Momentum & Pipeline */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Momentum list (8 cols) */}
        <div className="glass-card xl:col-span-8 flex flex-col p-0 overflow-hidden">
          <div className="p-5 border-b border-outline-variant/60 flex items-center justify-between">
            <div>
              <h2 className="font-headline text-lg font-bold text-on-surface">Application Momentum</h2>
              <p className="font-body text-xs text-on-surface-variant mt-0.5">Your most recently updated roles</p>
            </div>
            <Link href="/applications" className="font-label text-xs font-bold text-primary hover:underline flex items-center gap-1">
              View board
              <MaterialIcon name="arrow_forward" size={14} />
            </Link>
          </div>

          {applications.length > 0 ? (
            <div className="divide-y divide-outline-variant/40">
              {applications.slice(0, 4).map((app) => (
                <Link
                  key={app.id}
                  href={`/applications/${app.id}`}
                  className="flex items-center gap-4 p-4.5 hover:bg-surface-container-high/40 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/60 flex items-center justify-center font-bold text-primary shrink-0 text-sm group-hover:border-primary/40 transition-colors">
                    {app.company[0] || "A"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-headline font-semibold text-sm text-on-surface truncate group-hover:text-primary transition-colors">
                      {app.role}
                    </p>
                    <p className="font-body text-xs text-on-surface-variant truncate mt-0.5">
                      {app.company} • {app.location}
                    </p>
                  </div>
                  <Badge
                    tone={
                      app.status === "interview" || app.status === "screening"
                        ? "success"
                        : app.status === "tailoring"
                        ? "warning"
                        : "primary"
                    }
                    dot
                  >
                    {app.status}
                  </Badge>
                  <span className="font-headline font-bold text-xs md:text-sm text-tertiary-container hidden sm:block">
                    {app.matchScore}% match
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-10 text-center flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-primary mb-3">
                <MaterialIcon name="travel_explore" size={24} />
              </div>
              <h4 className="font-headline font-semibold text-sm text-on-surface">No applications in pipeline yet</h4>
              <p className="font-body text-xs text-on-surface-variant mt-1 max-w-sm">
                Target a job to analyze your truthful fit and generate tailored application materials.
              </p>
              <Link href="/jobs/new" className="btn-primary mt-4 text-xs py-2">
                Analyze your first role
              </Link>
            </div>
          )}
        </div>

        {/* Quick Tools & Career Health (4 cols) */}
        <div className="glass-card xl:col-span-4 flex flex-col justify-between p-6 gap-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-label text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Career Health
              </span>
              <Badge tone="success" dot>
                Truth Guard Active
              </Badge>
            </div>
            <h3 className="font-headline text-lg font-bold text-on-surface">Truthful AI Verification</h3>
            <p className="font-body text-xs text-on-surface-variant mt-1.5 leading-relaxed">
              Every resume bullet is cross-referenced with your verified career facts to guarantee zero hallucinations.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-body text-on-surface-variant">Verified Facts</span>
              <span className="font-label font-bold text-on-surface">
                {verifiedFacts} of {facts.length || 18}
              </span>
            </div>
            <Progress value={readiness} color="bg-tertiary-container" />
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <Link
              href="/coach"
              className="flex flex-col items-center justify-center p-3 rounded-xl border border-outline-variant/60 bg-surface-container-low hover:bg-surface-container-high transition-colors text-center group"
            >
              <MaterialIcon name="psychology" className="text-primary mb-1.5 group-hover:scale-110 transition-transform" size={22} />
              <span className="font-label text-xs font-semibold text-on-surface">AI Coach</span>
            </Link>
            <Link
              href="/interview"
              className="flex flex-col items-center justify-center p-3 rounded-xl border border-outline-variant/60 bg-surface-container-low hover:bg-surface-container-high transition-colors text-center group"
            >
              <MaterialIcon name="video_chat" className="text-primary mb-1.5 group-hover:scale-110 transition-transform" size={22} />
              <span className="font-label text-xs font-semibold text-on-surface">Interview Prep</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Monthly AI Usage */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline text-lg font-bold text-on-surface">Monthly AI Usage</h2>
            <p className="font-body text-xs text-on-surface-variant mt-0.5">
              Refreshes monthly. Failed generations are refunded automatically.
            </p>
          </div>
          <Link href="/pricing">
            <Badge tone="primary" className="cursor-pointer hover:opacity-80">
              {summary.subscription.plan.toUpperCase()} PLAN
            </Badge>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <UsageCard label="Job Analyses" value={summary.usage.job_analysis} />
          <UsageCard label="Resume Tailoring" value={summary.usage.resume_tailoring} />
          <UsageCard label="Application Kits" value={summary.usage.application_kit} />
        </div>
      </section>
    </div>
  );
}

function UsageCard({label, value}: {label: string; value: Usage}) {
  const percentage = value.limit ? (value.used / value.limit) * 100 : 0;
  return (
    <GlassCard className="p-4.5">
      <div className="flex items-center justify-between">
        <h4 className="font-label text-xs font-bold text-on-surface">{label}</h4>
        <span className="font-body text-xs text-on-surface-variant">{value.remaining} left</span>
      </div>
      <p className="font-headline text-2xl font-bold text-on-surface mt-3">
        {value.used} <span className="font-body text-sm font-normal text-on-surface-variant">/ {value.limit}</span>
      </p>
      <Progress value={percentage} className="mt-2.5" />
    </GlassCard>
  );
}
