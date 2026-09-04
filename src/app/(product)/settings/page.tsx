"use client";

import {useState} from "react";
import Link from "next/link";
import {OllamaModelPicker} from "@/components/ollama-model-picker";
import {Badge, GlassCard, MaterialIcon} from "@/components/ui";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [strictMode, setStrictMode] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tight text-on-surface">
          Settings & Preferences
        </h1>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          Manage your account configurations, subscription, and Truth Guard parameters.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-outline-variant/60 gap-4 overflow-x-auto no-scrollbar font-label text-xs md:text-sm font-semibold">
        {[
          {id: "general", label: "General"},
          {id: "billing", label: "Billing & Plans"},
          {id: "truth_guard", label: "Truth Guard™ AI"},
          {id: "security", label: "Security & Data"},
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? "border-primary text-primary font-bold"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: General */}
      {activeTab === "general" && (
        <div className="space-y-6">
          <GlassCard className="p-6 md:p-8 space-y-6">
            <div className="border-b border-outline-variant/60 pb-4">
              <h3 className="font-headline text-lg font-bold text-on-surface">Account Preferences</h3>
              <p className="font-body text-xs text-on-surface-variant mt-0.5">Basic contact and notification defaults.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                  Display Name
                </label>
                <input type="text" defaultValue="Muhammad" className="input-base text-xs md:text-sm" />
              </div>
              <div>
                <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                  Primary Email
                </label>
                <input type="email" defaultValue="muhammad@example.com" className="input-base text-xs md:text-sm" />
              </div>
            </div>

            <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-between">
              <div>
                <h4 className="font-headline font-semibold text-xs text-on-surface">Interview Reminders & Updates</h4>
                <p className="font-body text-[11px] text-on-surface-variant">Receive email alerts for scheduled milestones.</p>
              </div>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="w-4 h-4 text-primary rounded"
              />
            </div>

            <div className="flex justify-end pt-4 border-t border-outline-variant/60">
              <button onClick={handleSave} className="btn-primary text-xs py-2 px-5">
                Save Preferences
              </button>
            </div>
          </GlassCard>

          <GlassCard className="p-6 md:p-8 space-y-6">
            <div className="border-b border-outline-variant/60 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <MaterialIcon name="memory" className="text-primary" size={20} />
                <h3 className="font-headline text-lg font-bold text-on-surface">Local AI Engine</h3>
              </div>
              <p className="font-body text-xs text-on-surface-variant">
                ApplyWise runs entirely on your own Ollama server. Pick which installed model powers it — larger models
                extract resume sections more reliably, smaller ones respond faster.
              </p>
            </div>

            <OllamaModelPicker />
          </GlassCard>
        </div>
      )}

      {/* TAB 2: Billing & Plans */}
      {activeTab === "billing" && (
        <div className="space-y-6">
          <GlassCard className="p-6 md:p-8 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-label text-xs font-bold text-on-surface-variant uppercase">Current Subscription</span>
                <h3 className="font-headline text-2xl font-bold text-on-surface mt-1">Free Plan</h3>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">
                  2 free job analyses and 1 resume tailoring per month.
                </p>
              </div>
              <Badge tone="primary">ACTIVE</Badge>
            </div>

            <div className="p-4 bg-primary-fixed-dim/15 border border-primary/20 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h4 className="font-headline font-semibold text-sm text-primary">Upgrade to ApplyWise Pro</h4>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">
                  Get unlimited job analyses, full application kits, and 24/7 AI Career Coach.
                </p>
              </div>
              <Link href="/pricing" className="btn-primary text-xs py-2 px-4 shrink-0">
                View Pro Plans
              </Link>
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB 3: Truth Guard™ AI Settings */}
      {activeTab === "truth_guard" && (
        <GlassCard className="p-6 md:p-8 space-y-6">
          <div className="border-b border-outline-variant/60 pb-4">
            <div className="flex items-center gap-2 mb-1">
              <MaterialIcon name="verified_user" className="text-tertiary-container" size={20} />
              <h3 className="font-headline text-lg font-bold text-on-surface">Truth Guard™ Integrity Engine</h3>
            </div>
            <p className="font-body text-xs text-on-surface-variant">
              Configure how strictly ApplyWise enforces verified career evidence during resume generation.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/60">
              <div>
                <h4 className="font-headline font-semibold text-xs text-on-surface">Strict Evidence Enforcement</h4>
                <p className="font-body text-[11px] text-on-surface-variant mt-0.5">
                  Block any proposed resume bullet that cannot be cross-referenced with your verified facts.
                </p>
              </div>
              <input
                type="checkbox"
                checked={strictMode}
                onChange={(e) => setStrictMode(e.target.checked)}
                className="w-4 h-4 text-primary rounded"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/60">
              <div>
                <h4 className="font-headline font-semibold text-xs text-on-surface">Auto-Audit ATS Formatting</h4>
                <p className="font-body text-[11px] text-on-surface-variant mt-0.5">
                  Automatically validate document structure against 99%+ ATS parseability rules.
                </p>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-primary rounded" />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-outline-variant/60">
            <button onClick={handleSave} className="btn-primary text-xs py-2 px-5">
              Save AI Settings
            </button>
          </div>
        </GlassCard>
      )}

      {/* TAB 4: Security & Data */}
      {activeTab === "security" && (
        <GlassCard className="p-6 md:p-8 space-y-6">
          <div className="border-b border-outline-variant/60 pb-4">
            <h3 className="font-headline text-lg font-bold text-on-surface">Data Privacy & Export</h3>
            <p className="font-body text-xs text-on-surface-variant mt-0.5">
              Your career history is confidential and never used to train public LLM models.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/60">
            <div>
              <h4 className="font-headline font-semibold text-xs text-on-surface">Export Career Facts</h4>
              <p className="font-body text-[11px] text-on-surface-variant mt-0.5">
                Download your complete verified profile in JSON or standard resume format.
              </p>
            </div>
            <button className="btn-secondary text-xs py-1.5 px-3 shrink-0">
              <MaterialIcon name="download" size={14} />
              Export JSON
            </button>
          </div>
        </GlassCard>
      )}

      {savedSuccess && (
        <div className="p-3 bg-tertiary-container/15 text-tertiary-container border border-tertiary-container text-xs rounded-xl font-semibold animate-in fade-in">
          Settings updated successfully.
        </div>
      )}
    </div>
  );
}
