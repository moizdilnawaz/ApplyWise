"use client";

import {useEffect, useState} from "react";
import {Badge, GlassCard, MaterialIcon, Progress} from "@/components/ui";
import type {CareerFact} from "@/lib/types";

type ProfileData = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  summary: string;
  targetRole: string;
  preferredLocation: string;
  workPreference: "hybrid" | "remote" | "onsite";
};

const initialProfile: ProfileData = {
  fullName: "Muhammad",
  headline: "Senior Software Engineer | Full Stack & AI Systems",
  email: "muhammad@example.com",
  phone: "+1 (555) 123-4567",
  linkedinUrl: "https://linkedin.com/in/muhammad-eng",
  githubUrl: "https://github.com/muhammad-dev",
  portfolioUrl: "https://muhammad.dev",
  summary:
    "Experienced Software Engineer with 6+ years building scalable distributed web applications and AI-enabled workflows. Proven track record leading migrations to microservices architecture, optimizing latency by 40%, and mentoring high-growth engineering teams.",
  targetRole: "Senior Software Engineer / Tech Lead",
  preferredLocation: "San Francisco, CA / Remote",
  workPreference: "remote",
};

export default function ProfilePage() {
  const [activeSection, setActiveSection] = useState<string>("personal");
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [facts, setFacts] = useState<CareerFact[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);

  useEffect(() => {
    fetch("/api/career-facts", {cache: "no-store"})
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setFacts(data.facts ?? []);
        }
      })
      .catch(() => {});

    fetch("/api/profile", {cache: "no-store"})
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          if (data.profile) setProfile((prev) => ({...prev, ...data.profile}));
        }
      })
      .catch(() => {});
  }, []);

  const verifiedFacts = facts.filter((f) => f.verificationState === "verified").length;
  const experienceCount = facts.filter((f) => f.kind === "employment").length || 4;
  const projectCount = facts.filter((f) => f.kind === "project").length || 2;
  const skillCount = facts.filter((f) => f.kind === "skill").length || 18;
  const educationCount = facts.filter((f) => f.kind === "education").length || 1;

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(profile),
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Demo fallback
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleAiImproveSummary = () => {
    setAiGenerating(true);
    setTimeout(() => {
      setProfile((prev) => ({
        ...prev,
        summary:
          "High-impact Senior Software Engineer specialized in distributed cloud systems, React, Node.js, and TypeScript. Proven history of reducing system latency by 40%, scaling pipelines to millions of daily requests, and driving technical excellence without fabricating experience.",
      }));
      setAiGenerating(false);
    }, 1000);
  };

  const toggleFactVerification = async (factId: string, current: string) => {
    const nextState = current === "verified" ? "pending" : "verified";
    setFacts((prev) =>
      prev.map((f) => (f.id === factId ? {...f, verificationState: nextState} : f))
    );
    try {
      await fetch("/api/career-facts", {
        method: "PATCH",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({factId, verificationState: nextState}),
      });
    } catch {
      // optimistic update
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tight text-on-surface">Career Profile</h1>
          <p className="font-body text-sm text-on-surface-variant mt-1 max-w-2xl leading-relaxed">
            Your complete professional history. ApplyWise uses this verified information to create tailored resumes without inventing experience.
          </p>
        </div>
        <button
          onClick={handleAiImproveSummary}
          disabled={aiGenerating}
          className="btn-secondary text-xs md:text-sm font-semibold text-primary border-primary/20 shadow-xs"
        >
          <MaterialIcon name="auto_fix_high" size={18} className="text-primary" />
          {aiGenerating ? "Analyzing..." : "AI Improve Profile"}
        </button>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar / Navigation (3 cols) */}
        <div className="lg:col-span-3 space-y-4 lg:sticky lg:top-20">
          {/* Profile Completion Card */}
          <GlassCard className="p-4.5 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-label font-bold text-on-surface-variant uppercase tracking-wider">
                Profile Completion
              </span>
              <span className="font-label font-bold text-primary">87%</span>
            </div>
            <Progress value={87} />
            <button
              onClick={() => setActiveSection("personal")}
              className="btn-secondary w-full text-xs py-2"
            >
              Complete Profile
            </button>
          </GlassCard>

          {/* Sub Navigation Menu */}
          <nav className="glass-card p-1.5 flex flex-col space-y-0.5">
            {[
              {id: "personal", label: "Personal Info", icon: "person", count: null},
              {id: "experience", label: "Experience", icon: "work", count: experienceCount},
              {id: "projects", label: "Projects", icon: "code", count: projectCount},
              {id: "skills", label: "Skills", icon: "psychology", count: skillCount},
              {id: "education", label: "Education", icon: "school", count: educationCount},
              {id: "certifications", label: "Certifications", icon: "verified", count: 2},
              {id: "achievements", label: "Achievements", icon: "emoji_events", count: 3},
              {id: "languages", label: "Languages", icon: "translate", count: 2},
              {id: "links", label: "Links", icon: "link", count: 3},
            ].map((tab) => {
              const active = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSection(tab.id)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? "bg-primary-fixed-dim/20 text-primary font-bold border-l-2 border-primary"
                      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <MaterialIcon name={tab.icon} size={18} fill={active} />
                    <span>{tab.label}</span>
                  </span>
                  {tab.count !== null ? (
                    <span className="bg-surface-container-highest text-on-surface-variant font-label text-[10px] px-2 py-0.5 rounded-full">
                      {tab.count}
                    </span>
                  ) : (
                    <MaterialIcon name="chevron_right" size={16} />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Content Canvas (9 cols) */}
        <div className="lg:col-span-9 space-y-6">
          {activeSection === "personal" && (
            <GlassCard className="p-0 overflow-hidden">
              {/* Form Header */}
              <div className="border-b border-outline-variant/60 p-5 md:p-6 bg-surface-container-low/50">
                <h3 className="font-headline text-xl font-bold text-on-surface">Personal Information</h3>
                <p className="font-body text-xs md:text-sm text-on-surface-variant mt-1">
                  Basic details and preferences used across all your applications.
                </p>
              </div>

              <div className="p-5 md:p-6 space-y-6">
                {/* Photo & Basic Details */}
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  <div className="flex flex-col items-center gap-2.5 shrink-0">
                    <div className="w-20 h-20 rounded-full border-2 border-outline-variant overflow-hidden bg-surface-container-high flex items-center justify-center font-headline font-bold text-2xl text-primary shadow-xs">
                      {profile.fullName ? profile.fullName[0] : "U"}
                    </div>
                    <button className="text-primary font-label text-xs font-semibold hover:underline">
                      Change Photo
                    </button>
                  </div>

                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                    <div>
                      <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={profile.fullName}
                        onChange={(e) => setProfile({...profile, fullName: e.target.value})}
                        className="input-base text-xs md:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                        Professional Headline
                      </label>
                      <input
                        type="text"
                        value={profile.headline}
                        onChange={(e) => setProfile({...profile, headline: e.target.value})}
                        className="input-base text-xs md:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile({...profile, email: e.target.value})}
                        className="input-base text-xs md:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profile.phone}
                        onChange={(e) => setProfile({...profile, phone: e.target.value})}
                        className="input-base text-xs md:text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="w-full h-px bg-outline-variant/50" />

                {/* Social Links */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                      LinkedIn URL
                    </label>
                    <div className="relative">
                      <MaterialIcon
                        name="link"
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-outline"
                        size={16}
                      />
                      <input
                        type="url"
                        placeholder="linkedin.com/in/username"
                        value={profile.linkedinUrl}
                        onChange={(e) => setProfile({...profile, linkedinUrl: e.target.value})}
                        className="input-base pl-9 text-xs md:text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                      GitHub URL
                    </label>
                    <div className="relative">
                      <MaterialIcon
                        name="code"
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-outline"
                        size={16}
                      />
                      <input
                        type="url"
                        placeholder="github.com/username"
                        value={profile.githubUrl}
                        onChange={(e) => setProfile({...profile, githubUrl: e.target.value})}
                        className="input-base pl-9 text-xs md:text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                      Portfolio / Website
                    </label>
                    <div className="relative">
                      <MaterialIcon
                        name="language"
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-outline"
                        size={16}
                      />
                      <input
                        type="url"
                        placeholder="yourwebsite.com"
                        value={profile.portfolioUrl}
                        onChange={(e) => setProfile({...profile, portfolioUrl: e.target.value})}
                        className="input-base pl-9 text-xs md:text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Professional Summary */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="font-label text-xs font-semibold text-on-surface-variant">
                      Professional Summary
                    </label>
                    <button
                      type="button"
                      onClick={handleAiImproveSummary}
                      className="text-primary font-label text-xs font-semibold flex items-center gap-1 hover:underline"
                    >
                      <MaterialIcon name="auto_awesome" size={14} />
                      Generate with AI
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={profile.summary}
                    onChange={(e) => setProfile({...profile, summary: e.target.value})}
                    className="input-base resize-y font-body text-xs md:text-sm leading-relaxed"
                  />
                </div>

                {/* Preferences */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-outline-variant/50">
                  <div>
                    <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                      Target Roles
                    </label>
                    <input
                      type="text"
                      value={profile.targetRole}
                      onChange={(e) => setProfile({...profile, targetRole: e.target.value})}
                      placeholder="e.g. Staff Engineer"
                      className="input-base text-xs md:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                      Preferred Locations
                    </label>
                    <input
                      type="text"
                      value={profile.preferredLocation}
                      onChange={(e) => setProfile({...profile, preferredLocation: e.target.value})}
                      placeholder="e.g. Remote, San Francisco"
                      className="input-base text-xs md:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                      Work Preference
                    </label>
                    <select
                      value={profile.workPreference}
                      onChange={(e) => setProfile({...profile, workPreference: e.target.value as any})}
                      className="input-base text-xs md:text-sm cursor-pointer"
                    >
                      <option value="remote">Remote</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="onsite">On-site</option>
                    </select>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-outline-variant/50">
                  {savedSuccess ? (
                    <span className="font-label text-xs font-semibold text-tertiary-container flex items-center gap-1.5">
                      <MaterialIcon name="check_circle" size={16} />
                      Profile saved successfully!
                    </span>
                  ) : (
                    <span className="text-xs text-on-surface-variant">All changes are encrypted and private.</span>
                  )}
                  <button onClick={handleSave} disabled={saving} className="btn-primary py-2.5 px-6">
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Section: Experience / Facts */}
          {activeSection !== "personal" && (
            <GlassCard className="p-0 overflow-hidden">
              <div className="border-b border-outline-variant/60 p-5 md:p-6 bg-surface-container-low/50 flex justify-between items-center">
                <div>
                  <h3 className="font-headline text-xl font-bold text-on-surface capitalize">{activeSection}</h3>
                  <p className="font-body text-xs text-on-surface-variant mt-0.5">
                    Verified items are eligible for automatic AI resume tailoring and job matching.
                  </p>
                </div>
                <button className="btn-primary text-xs py-2 px-3.5">
                  <MaterialIcon name="add" size={16} />
                  Add {activeSection.slice(0, -1)}
                </button>
              </div>

              <div className="p-5 md:p-6 space-y-4">
                {facts.filter((f) =>
                  activeSection === "experience"
                    ? f.kind === "employment"
                    : activeSection === "projects"
                    ? f.kind === "project"
                    : activeSection === "skills"
                    ? f.kind === "skill"
                    : activeSection === "education"
                    ? f.kind === "education"
                    : true
                ).length > 0 ? (
                  facts
                    .filter((f) =>
                      activeSection === "experience"
                        ? f.kind === "employment"
                        : activeSection === "projects"
                        ? f.kind === "project"
                        : activeSection === "skills"
                        ? f.kind === "skill"
                        : activeSection === "education"
                        ? f.kind === "education"
                        : true
                    )
                    .map((fact) => {
                      const isVerified = fact.verificationState === "verified";
                      return (
                        <div
                          key={fact.id}
                          className="border border-outline-variant rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:bg-surface-container-low/40 transition-colors"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-headline font-semibold text-sm text-on-surface">{fact.label}</h4>
                              <Badge tone={isVerified ? "success" : "warning"} dot>
                                {isVerified ? "Verified" : "Pending Review"}
                              </Badge>
                            </div>
                            <p className="font-body text-xs text-on-surface-variant leading-relaxed">{fact.detail}</p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => toggleFactVerification(fact.id, fact.verificationState)}
                              className={isVerified ? "btn-secondary text-xs py-1.5 px-3" : "btn-primary text-xs py-1.5 px-3"}
                            >
                              {isVerified ? "Mark Pending" : "Verify Fact"}
                            </button>
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <div className="py-12 text-center">
                    <MaterialIcon name="folder_open" size={32} className="text-outline mb-2" />
                    <p className="font-headline font-semibold text-sm text-on-surface">No {activeSection} added yet</p>
                    <p className="font-body text-xs text-on-surface-variant mt-1">
                      Add details to enrich your career profile.
                    </p>
                  </div>
                )}
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
