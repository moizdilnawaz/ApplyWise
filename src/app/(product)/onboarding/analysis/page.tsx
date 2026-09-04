"use client";

import Link from "next/link";
import {Badge, GlassCard, MaterialIcon, ScoreRadial} from "@/components/ui";

export default function AfterOnboardingAnalysisPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8 pb-16">
      {/* Header Banner */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container/15 text-tertiary-container font-label text-xs font-semibold">
          <MaterialIcon name="verified" size={16} />
          <span>Profile Ingestion & Verification Complete</span>
        </div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tight text-on-surface">
          Your Career Baseline Report
        </h1>
        <p className="font-body text-sm text-on-surface-variant leading-relaxed">
          We analyzed your verified accomplishments against active market trends. Here is your initial health score and high-impact recommendations.
        </p>
      </div>

      {/* Main Score & Breakdown Hero */}
      <GlassCard className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8 ai-glow-border">
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <ScoreRadial score={87} size={110} label="" color="#006e4b" />
          <div className="space-y-1.5">
            <Badge tone="success" dot className="mb-1">
              Strong Baseline
            </Badge>
            <h2 className="font-headline text-2xl font-bold text-on-surface">87 / 100 Overall Health</h2>
            <p className="font-body text-xs text-on-surface-variant max-w-sm leading-relaxed">
              Your technical background in microservices and distributed systems places you in the top 15% of Senior Engineer applicants.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full md:w-auto shrink-0 text-center">
          <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/60">
            <span className="font-label text-[10px] font-bold text-on-surface-variant uppercase block">Experience</span>
            <span className="font-headline text-lg font-bold text-tertiary-container">92%</span>
          </div>
          <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/60">
            <span className="font-label text-[10px] font-bold text-on-surface-variant uppercase block">Skill Match</span>
            <span className="font-headline text-lg font-bold text-tertiary-container">88%</span>
          </div>
          <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/60">
            <span className="font-label text-[10px] font-bold text-on-surface-variant uppercase block">Metrics</span>
            <span className="font-headline text-lg font-bold text-amber-600">74%</span>
          </div>
          <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/60">
            <span className="font-label text-[10px] font-bold text-on-surface-variant uppercase block">ATS Parse</span>
            <span className="font-headline text-lg font-bold text-tertiary-container">99%</span>
          </div>
        </div>
      </GlassCard>

      {/* Recommended Next Actions */}
      <div className="space-y-4">
        <h3 className="font-headline text-xl font-bold text-on-surface">Immediate Next Steps</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <GlassCard className="p-5 flex flex-col justify-between space-y-4 hover:border-primary/50 transition-all">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <MaterialIcon name="target" size={20} />
              </div>
              <h4 className="font-headline font-semibold text-sm text-on-surface">Target Your First Role</h4>
              <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                Paste a live job listing to generate an ATS compatibility breakdown and tailored resume.
              </p>
            </div>
            <Link href="/jobs/new" className="btn-primary text-xs py-2 w-full text-center">
              Analyze Job Match
            </Link>
          </GlassCard>

          <GlassCard className="p-5 flex flex-col justify-between space-y-4 hover:border-primary/50 transition-all">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-tertiary-container/10 text-tertiary-container flex items-center justify-center">
                <MaterialIcon name="psychology" size={20} />
              </div>
              <h4 className="font-headline font-semibold text-sm text-on-surface">Meet Coach Aura</h4>
              <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                Get personalized advice on salary negotiations, career transitions, and interview strategies.
              </p>
            </div>
            <Link href="/coach" className="btn-secondary text-xs py-2 w-full text-center">
              Start Coaching Session
            </Link>
          </GlassCard>

          <GlassCard className="p-5 flex flex-col justify-between space-y-4 hover:border-primary/50 transition-all">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-primary-fixed-dim/20 text-primary flex items-center justify-center">
                <MaterialIcon name="video_chat" size={20} />
              </div>
              <h4 className="font-headline font-semibold text-sm text-on-surface">Practice Mock Interview</h4>
              <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                Test your response structure with STAR framework simulations and instant feedback.
              </p>
            </div>
            <Link href="/interview" className="btn-secondary text-xs py-2 w-full text-center">
              Open Interview Prep
            </Link>
          </GlassCard>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="flex justify-center pt-4">
        <Link href="/dashboard" className="btn-primary py-3 px-8 text-sm font-semibold shadow-md">
          <span>Enter ApplyWise Dashboard →</span>
        </Link>
      </div>
    </div>
  );
}
