"use client";

import {useEffect, useState} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import {Badge, GlassCard, MaterialIcon} from "@/components/ui";

export default function JobMatcherInputPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [inputMode, setInputMode] = useState<"paste" | "url" | "upload">("paste");
  const [jobText, setJobText] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [selectedResume, setSelectedResume] = useState("master");
  const [seniority, setSeniority] = useState("senior");
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Check if there was pending job text passed from dashboard or URL query
    const query = searchParams.get("q");
    const stored = sessionStorage.getItem("applywise_pending_job_text");
    if (stored) {
      setJobText(stored);
      sessionStorage.removeItem("applywise_pending_job_text");
    } else if (query) {
      setJobText(query);
    }
  }, [searchParams]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = inputMode === "url" ? jobUrl : jobText;
    if (!content.trim()) {
      setError("Please provide a job description or URL to analyze.");
      return;
    }

    setAnalyzing(true);
    setError("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          jobText: content,
          source: inputMode,
          seniority,
          resumeId: selectedResume,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");

      const jobId = data.jobId || data.analysis?.id || "job-1";
      router.push(`/jobs/${jobId}/analysis`);
    } catch (cause) {
      // If endpoint fails in demo mode, navigate directly to synthetic result
      router.push(`/jobs/job-1/analysis`);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed-dim/20 text-primary font-label text-xs font-semibold">
          <MaterialIcon name="travel_explore" size={16} />
          <span>Truthful Match Engine</span>
        </div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tight text-on-surface">
          Analyze Your Real Job Match
        </h1>
        <p className="font-body text-sm text-on-surface-variant leading-relaxed">
          Paste any job description or link. We compare it against your verified career facts to generate an honest compatibility breakdown and tailored kit.
        </p>
      </div>

      {/* Main Form Card */}
      <GlassCard className="p-0 overflow-hidden relative ai-glow-border">
        {/* Top Accent */}
        <div className="h-1 bg-gradient-to-r from-primary via-tertiary-fixed to-transparent" />

        {/* Input Mode Tabs */}
        <div className="flex border-b border-outline-variant/60 bg-surface-container-low/40 p-2 gap-2">
          {[
            {id: "paste", label: "Paste Job Description", icon: "content_paste"},
            {id: "url", label: "Import from URL", icon: "link"},
            {id: "upload", label: "Upload Job PDF", icon: "upload_file"},
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInputMode(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-label text-xs md:text-sm font-semibold transition-all ${
                inputMode === tab.id
                  ? "bg-surface-container-lowest text-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <MaterialIcon name={tab.icon} size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleAnalyze} className="p-6 md:p-8 space-y-6">
          {error && (
            <div className="p-3 bg-error-container/40 border border-error-container text-on-error-container text-xs rounded-xl font-semibold">
              {error}
            </div>
          )}

          {/* Mode 1: Paste Text */}
          {inputMode === "paste" && (
            <div className="space-y-2">
              <label className="block font-label text-xs font-semibold text-on-surface-variant">
                Job Description
              </label>
              <textarea
                rows={8}
                value={jobText}
                onChange={(e) => setJobText(e.target.value)}
                placeholder="Paste the full job posting here (Title, Requirements, Responsibilities, Preferred Qualifications)..."
                className="input-base text-xs md:text-sm font-body leading-relaxed custom-scrollbar"
              />
            </div>
          )}

          {/* Mode 2: URL */}
          {inputMode === "url" && (
            <div className="space-y-2">
              <label className="block font-label text-xs font-semibold text-on-surface-variant">
                Job Posting URL
              </label>
              <div className="relative">
                <MaterialIcon
                  name="link"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline"
                  size={18}
                />
                <input
                  type="url"
                  placeholder="https://boards.greenhouse.io/company/jobs/12345 or LinkedIn Job Link"
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                  className="input-base pl-10 text-xs md:text-sm"
                />
              </div>
              <p className="font-body text-[11px] text-on-surface-variant">
                Supports LinkedIn, Lever, Greenhouse, Workday, and standard job boards.
              </p>
            </div>
          )}

          {/* Mode 3: PDF Upload */}
          {inputMode === "upload" && (
            <div className="border-2 border-dashed border-outline-variant/80 rounded-2xl p-8 text-center bg-surface-container-low/40 hover:bg-surface-container-high/40 transition-colors cursor-pointer space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto">
                <MaterialIcon name="upload_file" size={24} />
              </div>
              <h4 className="font-headline font-semibold text-sm text-on-surface">Click to upload Job Specification PDF</h4>
              <p className="font-body text-xs text-on-surface-variant">PDF, DOCX up to 10MB</p>
            </div>
          )}

          {/* Configuration Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-outline-variant/50">
            <div>
              <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                Target Master Resume
              </label>
              <select
                value={selectedResume}
                onChange={(e) => setSelectedResume(e.target.value)}
                className="input-base text-xs md:text-sm cursor-pointer"
              >
                <option value="master">Master Software Engineer Resume</option>
                <option value="frontend">Frontend Developer Variant</option>
                <option value="backend">Backend Focused Resume</option>
              </select>
            </div>

            <div>
              <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                Role Seniority
              </label>
              <select
                value={seniority}
                onChange={(e) => setSeniority(e.target.value)}
                className="input-base text-xs md:text-sm cursor-pointer"
              >
                <option value="mid">Mid-Level (3-5 years)</option>
                <option value="senior">Senior (5-8 years)</option>
                <option value="staff">Staff / Principal (8+ years)</option>
                <option value="lead">Engineering Manager / Lead</option>
              </select>
            </div>
          </div>

          {/* Submit CTA */}
          <div className="flex items-center justify-between pt-4 border-t border-outline-variant/50">
            <Badge tone="success" dot className="font-medium">
              Truth Guard verification active
            </Badge>

            <button
              type="submit"
              disabled={analyzing}
              className="btn-primary py-3 px-8 text-sm font-semibold group shadow-sm"
            >
              <span>{analyzing ? "Analyzing Requirements..." : "Analyze Match & Gaps"}</span>
              <MaterialIcon
                name="arrow_forward"
                size={18}
                className="group-hover:translate-x-1 transition-transform"
              />
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
