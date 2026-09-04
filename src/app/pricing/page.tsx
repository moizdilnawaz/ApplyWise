"use client";

import {useState} from "react";
import Link from "next/link";
import {Badge, GlassCard, MaterialIcon} from "@/components/ui";

export default function PricingPage() {
  const [annualBilling, setAnnualBilling] = useState(true);

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 space-y-12 pb-24">
      {/* Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <Badge tone="primary" className="font-semibold text-xs py-1 px-3">
          Transparent Career Investment
        </Badge>
        <h1 className="font-headline text-3xl md:text-5xl font-bold tracking-tight text-on-surface">
          Invest in truthful career acceleration.
        </h1>
        <p className="font-body text-sm md:text-base text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
          Choose the plan that matches your job search velocity. Every plan guarantees 100% truthful, evidence-backed resumes with zero AI hallucinations.
        </p>

        {/* Monthly / Annual Toggle */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <span className={`font-label text-xs font-semibold ${!annualBilling ? "text-primary font-bold" : "text-on-surface-variant"}`}>
            Monthly Billing
          </span>
          <button
            type="button"
            onClick={() => setAnnualBilling(!annualBilling)}
            className="w-12 h-6 bg-surface-container-highest rounded-full p-0.5 transition-colors relative border border-outline-variant"
          >
            <div
              className={`w-5 h-5 rounded-full bg-primary transition-transform ${
                annualBilling ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
          <span className={`font-label text-xs font-semibold flex items-center gap-1.5 ${annualBilling ? "text-primary font-bold" : "text-on-surface-variant"}`}>
            <span>Annual Billing</span>
            <span className="bg-tertiary-container/15 text-tertiary-container font-bold text-[10px] px-2 py-0.5 rounded-full">
              Save 20%
            </span>
          </span>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Tier 1: Free */}
        <GlassCard className="p-6 md:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">Free Explorer</h3>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                Perfect for evaluating your master resume ATS score and test-driving Truth Guard.
              </p>
            </div>

            <div className="flex items-baseline gap-1">
              <span className="font-headline text-4xl font-bold text-on-surface">$0</span>
              <span className="font-body text-xs text-on-surface-variant">/ month</span>
            </div>

            <div className="w-full h-px bg-outline-variant/60" />

            <div className="space-y-3">
              <span className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                What's Included:
              </span>
              {[
                "2 Job Match Analyses / month",
                "1 Tailored Resume generation",
                "Master Resume ATS Audit (99% Safe)",
                "Truth Guard Fact Verification",
                "Community Support",
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs font-body text-on-surface">
                  <MaterialIcon name="check" size={16} className="text-tertiary-container shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <Link href="/dashboard" className="btn-secondary w-full text-center text-xs py-2.5 font-semibold">
            Current Plan
          </Link>
        </GlassCard>

        {/* Tier 2: Pro (Featured) */}
        <GlassCard className="p-6 md:p-8 flex flex-col justify-between space-y-6 relative border-primary shadow-lg ai-glow-border">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-on-primary font-label text-[11px] font-bold px-3 py-1 rounded-full shadow-xs">
            Most Popular Choice
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">ApplyWise Pro</h3>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                For active job seekers who want maximum interview conversion and unlimited tailoring.
              </p>
            </div>

            <div className="flex items-baseline gap-1">
              <span className="font-headline text-4xl font-bold text-primary">
                ${annualBilling ? "15" : "19"}
              </span>
              <span className="font-body text-xs text-on-surface-variant">/ month</span>
            </div>

            <div className="w-full h-px bg-outline-variant/60" />

            <div className="space-y-3">
              <span className="font-label text-xs font-bold text-primary uppercase tracking-wider">
                Everything in Free, plus:
              </span>
              {[
                "Unlimited Job Match Analyses",
                "Unlimited Resume Tailoring",
                "Full Application Kits (Cover Letter + Outreach)",
                "24/7 AI Career Coach Aura",
                "Interactive Mock Interview Simulator",
                "Priority Truth Guard verification",
                "Export to PDF, DOCX, & JSON Resume",
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs font-body text-on-surface">
                  <MaterialIcon name="check_circle" size={16} className="text-primary shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <button className="btn-primary w-full text-center text-xs py-2.5 font-semibold">
            Upgrade to Pro
          </button>
        </GlassCard>

        {/* Tier 3: Founding Member */}
        <GlassCard className="p-6 md:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">Founding Lifetime</h3>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                One-time investment for lifelong career acceleration and all future AI model updates.
              </p>
            </div>

            <div className="flex items-baseline gap-1">
              <span className="font-headline text-4xl font-bold text-on-surface">$149</span>
              <span className="font-body text-xs text-on-surface-variant">/ one-time payment</span>
            </div>

            <div className="w-full h-px bg-outline-variant/60" />

            <div className="space-y-3">
              <span className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                Lifetime Privileges:
              </span>
              {[
                "Lifetime Pro access across all devices",
                "Access to all future AI models & tools",
                "Early access to beta features",
                "Founding Member badge on profile",
                "Direct Slack/Discord access to founders",
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs font-body text-on-surface">
                  <MaterialIcon name="verified" size={16} className="text-tertiary-container shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <button className="btn-secondary w-full text-center text-xs py-2.5 font-semibold">
            Join as Founding Member
          </button>
        </GlassCard>
      </div>

      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto space-y-4 pt-8">
        <h2 className="font-headline text-2xl font-bold text-center text-on-surface mb-6">
          Frequently Asked Questions
        </h2>

        {[
          {
            q: "How is ApplyWise different from generic AI resume builders?",
            a: "Unlike generic tools that hallucinate metrics or invent skills, ApplyWise is built on our Truth Guard™ engine. Every generated bullet and keyword is strictly tied to verified evidence from your career history, protecting your reputation during technical interviews.",
          },
          {
            q: "Will my resumes pass ATS (Applicant Tracking Systems)?",
            a: "Yes. All our templates are engineered and tested against major ATS platforms (Greenhouse, Lever, Workday, Taleo). They maintain clean typographic hierarchies without complex tables or images that break parsers.",
          },
          {
            q: "Can I cancel my subscription anytime?",
            a: "Yes, you can cancel your Pro subscription anytime with a single click from your Settings page. You'll retain access until the end of your billing cycle.",
          },
        ].map((faq, i) => (
          <GlassCard key={i} className="p-5 space-y-2">
            <h4 className="font-headline font-bold text-sm text-on-surface">{faq.q}</h4>
            <p className="font-body text-xs text-on-surface-variant leading-relaxed">{faq.a}</p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
