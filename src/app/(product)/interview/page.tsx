"use client";

import {useState} from "react";
import Link from "next/link";
import {Badge, GlassCard, MaterialIcon, ScoreRadial} from "@/components/ui";

type Question = {
  id: string;
  category: "technical" | "behavioral" | "resume" | "company";
  question: string;
  framework: {
    situation?: string;
    task?: string;
    action?: string;
    result?: string;
  };
  practiced: boolean;
};

const defaultQuestions: Question[] = [
  {
    id: "q1",
    category: "technical",
    question: "How would you design a distributed rate limiter for Microsoft Azure API Management?",
    framework: {
      situation: "High-volume microservices endpoints facing traffic spikes.",
      task: "Prevent service degradation while maintaining low latency.",
      action: "Implemented Redis sliding-window algorithm with localized in-memory fallback.",
      result: "Maintained 99.99% availability with zero drop in throughput.",
    },
    practiced: true,
  },
  {
    id: "q2",
    category: "behavioral",
    question: "Tell me about a time you had a technical disagreement with a teammate and how you resolved it.",
    framework: {
      situation: "Disagreement on migrating to gRPC vs REST for internal service mesh.",
      task: "Align team on a unified communication protocol without delaying sprint milestones.",
      action: "Built a quick proof-of-concept benchmark measuring latency and serialization overhead.",
      result: "Team unanimously adopted gRPC, saving 35% CPU overhead.",
    },
    practiced: true,
  },
  {
    id: "q3",
    category: "resume",
    question: "In your TechNova experience, how did you achieve a 40% latency reduction during the monolith migration?",
    framework: {
      situation: "Legacy Node.js monolith with tight database coupling.",
      task: "Decompose core checkout and billing domains into independent services.",
      action: "Used event-driven messaging with Kafka and optimized database indexing.",
      result: "Reduced p99 latency from 450ms to 270ms.",
    },
    practiced: false,
  },
];

export default function InterviewPrepPage() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [mockModeActive, setMockModeActive] = useState(false);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [timer, setTimer] = useState(120);
  const [isRecording, setIsRecording] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [showReport, setShowReport] = useState(false);

  const activeQuestion = defaultQuestions[activeQuestionIdx];

  const handleStartMock = () => {
    setMockModeActive(true);
    setShowReport(false);
    setActiveQuestionIdx(0);
    setTimer(120);
    setUserAnswer("");
  };

  const handleNextMockQuestion = () => {
    if (activeQuestionIdx < defaultQuestions.length - 1) {
      setActiveQuestionIdx((prev) => prev + 1);
      setTimer(120);
      setUserAnswer("");
    } else {
      setShowReport(true);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Target Role Milestone Banner */}
      <GlassCard className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container-low/60 border-outline-variant/80">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center font-bold text-xl shrink-0 shadow-xs">
            <MaterialIcon name="corporate_fare" size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-headline font-bold text-xl text-on-surface">Senior Backend Engineer</h2>
              <Badge tone="primary">Target Interview</Badge>
            </div>
            <p className="font-body text-xs text-on-surface-variant mt-0.5">
              Microsoft • Upcoming Technical Round • 4 days remaining
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleStartMock} className="btn-primary">
            <MaterialIcon name="play_circle" size={18} />
            Launch Mock Interview
          </button>
        </div>
      </GlassCard>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-outline-variant/60 overflow-x-auto pb-2 no-scrollbar">
        {[
          {id: "overview", label: "Overview"},
          {id: "technical", label: "Technical Questions"},
          {id: "behavioral", label: "Behavioral (STAR)"},
          {id: "resume", label: "Resume-Based"},
          {id: "company", label: "Company Deep Dive"},
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`font-label text-xs md:text-sm font-semibold px-4 py-2 rounded-full transition-all shrink-0 ${
              activeTab === tab.id
                ? "bg-primary-container text-on-primary shadow-xs"
                : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* VIEW: Mock Interview Simulator */}
      {mockModeActive ? (
        <div className="space-y-6">
          {!showReport ? (
            <GlassCard className="p-6 md:p-8 space-y-6 max-w-3xl mx-auto ai-glow-border">
              <div className="flex justify-between items-center border-b border-outline-variant/60 pb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-error animate-pulse" />
                  <span className="font-label font-bold text-xs uppercase tracking-wider text-on-surface">
                    Mock Interview Simulator • Question {activeQuestionIdx + 1} of {defaultQuestions.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-label font-bold text-xs text-primary bg-primary-fixed-dim/20 px-3 py-1 rounded-full">
                  <MaterialIcon name="timer" size={16} />
                  <span>01:45</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-label text-xs font-bold text-primary uppercase tracking-wider">
                  AI Interviewer Prompt:
                </span>
                <h3 className="font-headline text-xl font-bold text-on-surface leading-snug">
                  {activeQuestion.question}
                </h3>
              </div>

              {/* STAR Framework helper */}
              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/60 space-y-2">
                <span className="font-label text-[11px] font-bold text-on-surface-variant uppercase">
                  Verified STAR Reference Talking Points:
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs font-body text-on-surface">
                  <p><strong>Action:</strong> {activeQuestion.framework.action}</p>
                  <p><strong>Result:</strong> {activeQuestion.framework.result}</p>
                </div>
              </div>

              {/* Answer Input / Recorder */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="font-label text-xs font-semibold text-on-surface-variant">
                    Your Response:
                  </label>
                  <button
                    onClick={() => setIsRecording(!isRecording)}
                    className={`btn-secondary text-xs py-1 px-3 flex items-center gap-1.5 ${
                      isRecording ? "border-error text-error bg-error-container/20" : ""
                    }`}
                  >
                    <MaterialIcon name={isRecording ? "stop" : "mic"} size={16} />
                    {isRecording ? "Recording Audio..." : "Voice Input"}
                  </button>
                </div>
                <textarea
                  rows={5}
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Speak or type your structured answer here. Include concrete metrics and architectural decisions..."
                  className="input-base text-xs md:text-sm font-body leading-relaxed resize-y"
                />
              </div>

              <div className="flex justify-between items-center pt-2">
                <button onClick={() => setMockModeActive(false)} className="btn-secondary text-xs">
                  Exit Simulation
                </button>
                <button onClick={handleNextMockQuestion} className="btn-primary text-xs py-2.5 px-6">
                  <span>{activeQuestionIdx < defaultQuestions.length - 1 ? "Next Question →" : "Finish & View Report"}</span>
                </button>
              </div>
            </GlassCard>
          ) : (
            /* Final Report */
            <GlassCard className="p-6 md:p-8 space-y-6 max-w-3xl mx-auto">
              <div className="text-center space-y-2 pb-4 border-b border-outline-variant/60">
                <div className="w-12 h-12 rounded-full bg-tertiary-container/10 text-tertiary-container flex items-center justify-center mx-auto">
                  <MaterialIcon name="verified" size={28} />
                </div>
                <h2 className="font-headline text-2xl font-bold text-on-surface">Mock Interview Performance Report</h2>
                <p className="font-body text-xs text-on-surface-variant">Microsoft Senior Backend Engineer Assessment</p>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-surface-container-low p-4 rounded-xl">
                  <span className="font-label text-xs font-bold text-on-surface-variant block uppercase">Overall Score</span>
                  <span className="font-headline text-3xl font-bold text-tertiary-container mt-1">84%</span>
                </div>
                <div className="bg-surface-container-low p-4 rounded-xl">
                  <span className="font-label text-xs font-bold text-on-surface-variant block uppercase">STAR Adherence</span>
                  <span className="font-headline text-3xl font-bold text-primary mt-1">92%</span>
                </div>
                <div className="bg-surface-container-low p-4 rounded-xl">
                  <span className="font-label text-xs font-bold text-on-surface-variant block uppercase">Technical Depth</span>
                  <span className="font-headline text-3xl font-bold text-tertiary-container mt-1">88%</span>
                </div>
              </div>

              <div className="p-4 bg-tertiary-container/10 border border-tertiary-container/20 rounded-xl space-y-1 text-xs">
                <p className="font-headline font-bold text-tertiary-container">Key Strengths Identified:</p>
                <p className="font-body text-on-surface leading-relaxed">
                  Excellent metric quantification when describing latency reductions (40%) and Redis cache scale (10M+ events). Explanations were grounded in verified career evidence.
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button onClick={() => setMockModeActive(false)} className="btn-secondary text-xs">
                  Return to Dashboard
                </button>
                <button onClick={handleStartMock} className="btn-primary text-xs">
                  Retake Interview
                </button>
              </div>
            </GlassCard>
          )}
        </div>
      ) : (
        /* Standard Interview Prep Dashboard */
        <div className="space-y-6">
          {/* Top Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <GlassCard className="p-5 flex items-center gap-5">
              <ScoreRadial score={76} size={80} label="" color="#006e4b" />
              <div>
                <span className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider block">
                  Readiness Score
                </span>
                <p className="font-headline text-2xl font-bold text-on-surface">76 / 100</p>
                <p className="font-body text-xs text-tertiary-container mt-0.5">On track for offer</p>
              </div>
            </GlassCard>

            <GlassCard className="p-5 space-y-2">
              <span className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                Practice Progress
              </span>
              <p className="font-headline text-2xl font-bold text-on-surface">14 / 32 Questions</p>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full rounded-full" style={{width: "44%"}} />
              </div>
            </GlassCard>

            <GlassCard className="p-5 space-y-2">
              <span className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                Focus Areas
              </span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="bg-tertiary-container/10 text-tertiary-container text-[11px] font-semibold px-2 py-0.5 rounded-full border border-tertiary-container/20">
                  ✓ Microservices (Strong)
                </span>
                <span className="bg-amber-500/10 text-amber-600 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-amber-500/20">
                  ! System Design (Needs Work)
                </span>
              </div>
            </GlassCard>
          </div>

          {/* Question Bank Cards */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-headline font-bold text-lg text-on-surface">Target Role Question Bank</h3>
              <span className="font-label text-xs text-on-surface-variant">3 curated interview questions</span>
            </div>

            {defaultQuestions.map((q) => (
              <GlassCard key={q.id} className="p-5 space-y-4 hover:border-primary/40 transition-colors">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <Badge tone={q.category === "technical" ? "primary" : "secondary"}>
                      {q.category.toUpperCase()}
                    </Badge>
                    <h4 className="font-headline font-bold text-base text-on-surface">{q.question}</h4>
                  </div>
                  <Badge tone={q.practiced ? "success" : "neutral"} dot>
                    {q.practiced ? "Practiced" : "Unanswered"}
                  </Badge>
                </div>

                <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/60 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-body">
                  <div>
                    <strong className="text-on-surface font-semibold">Situation & Task:</strong>
                    <p className="text-on-surface-variant mt-0.5">{q.framework.situation} {q.framework.task}</p>
                  </div>
                  <div>
                    <strong className="text-on-surface font-semibold">Action & Result:</strong>
                    <p className="text-on-surface-variant mt-0.5">{q.framework.action} {q.framework.result}</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
