"use client";

import {useState} from "react";
import {Badge, GlassCard, MaterialIcon, ScoreRadial} from "@/components/ui";

type Message = {
  id: string;
  sender: "user" | "coach";
  text: string;
  chips?: string[];
  timestamp: string;
};

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m1",
      sender: "user",
      text: "I have my annual review coming up next week. I feel like I've taken on a lot more responsibility lately and want to prepare a data-backed salary case.",
      timestamp: "Today, 9:41 AM",
    },
    {
      id: "m2",
      sender: "coach",
      text: "I've analyzed your verified accomplishments alongside current market compensation data. Based on your 18 mapped skills, microservices architecture leadership, and 6+ years of experience, you're currently 15% under-market for your expanded scope.\n\nWould you like to draft a negotiation strategy document, or simulate the 1-on-1 review conversation?",
      chips: ["Draft Strategy Doc", "Simulate Review Conversation", "Analyze Comp Benchmarks"],
      timestamp: "Today, 9:42 AM",
    },
  ]);

  const [inputVal, setInputVal] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchHistory, setSearchHistory] = useState("");
  const [thinking, setThinking] = useState(false);

  const handleSend = (textToSend?: string) => {
    const text = textToSend || inputVal;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: text.trim(),
      timestamp: "Just now",
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setThinking(true);

    setTimeout(() => {
      let reply = "Here is a structured strategy for your discussion:";
      let chips: string[] = ["Save to Action Plan", "Schedule Mock Discussion"];

      if (text.toLowerCase().includes("strategy") || text.toLowerCase().includes("doc")) {
        reply =
          "I've drafted a 3-part Value Case for your review:\n1. Quantified Latency Improvement: Led microservices migration cutting p99 latency by 40%.\n2. Architecture Leadership: Designed Redis caching handling 10M+ daily events.\n3. Market Benchmark: Targeting a 15-20% baseline adjustment to align with Senior Level 2 bands.";
      } else if (text.toLowerCase().includes("simulate") || text.toLowerCase().includes("conversation")) {
        reply =
          "Let's simulate the review. I will roleplay your Engineering Manager.\n\nManager: 'Muhammad, thanks for setting up this review. You've had a solid quarter. How do you feel about your role and impact over the past year?'\n\nHow would you respond?";
        chips = ["Highlight technical leadership first", "Focus on system scale metrics", "Ask about salary band review"];
      } else {
        reply =
          "Based on your truthful profile, the best approach is to lead with concrete business metrics before mentioning compensation adjustments. Frame your achievements around reliability and team velocity.";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          sender: "coach",
          text: reply,
          chips,
          timestamp: "Just now",
        },
      ]);
      setThinking(false);
    }, 1200);
  };

  return (
    <div className="-m-4 md:-m-6 lg:-m-8 h-[calc(100vh-64px)] flex overflow-hidden bg-background">
      {/* LEFT PANE: History & Categories (260px) */}
      <aside className="w-64 bg-surface border-r border-outline-variant hidden md:flex flex-col shrink-0">
        <div className="p-4 border-b border-outline-variant/60">
          <h2 className="font-headline font-bold text-sm text-on-surface mb-2">Chat History</h2>
          <div className="relative">
            <MaterialIcon
              name="search"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-outline"
              size={16}
            />
            <input
              type="text"
              placeholder="Search topics..."
              value={searchHistory}
              onChange={(e) => setSearchHistory(e.target.value)}
              className="input-base pl-8 text-xs py-1.5"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
          {/* Categories */}
          <div>
            <h3 className="font-label text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2 px-1">
              Coaching Topics
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {[
                {id: "salary", label: "Salary Negotiation"},
                {id: "pivot", label: "Career Pivot"},
                {id: "networking", label: "Networking"},
                {id: "branding", label: "Personal Brand"},
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`text-[11px] font-label font-medium px-2.5 py-1 rounded-full border transition-colors ${
                    activeCategory === cat.id
                      ? "bg-primary-container text-on-primary border-primary"
                      : "bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Recent Chats */}
          <div>
            <h3 className="font-label text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2 px-1">
              Recent Sessions
            </h3>
            <div className="space-y-1">
              {[
                {title: "Microsoft Offer Review", detail: "Comp package vs market...", icon: "chat_bubble"},
                {title: "Senior Dev Growth Path", detail: "Skills needed for Staff level...", icon: "trending_up"},
                {title: "Optimizing LinkedIn for AI", detail: "Highlighting ML systems...", icon: "auto_awesome"},
              ].map((item, idx) => (
                <button
                  key={idx}
                  className="w-full text-left p-2 rounded-xl hover:bg-surface-container-high transition-colors group flex items-start gap-2"
                >
                  <MaterialIcon
                    name={item.icon}
                    size={16}
                    className="text-on-surface-variant mt-0.5 group-hover:text-primary"
                  />
                  <div className="min-w-0">
                    <p className="font-headline font-semibold text-xs text-on-surface truncate group-hover:text-primary">
                      {item.title}
                    </p>
                    <p className="font-body text-[11px] text-on-surface-variant truncate">{item.detail}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* CENTER PANE: Conversational Area */}
      <section className="flex-1 flex flex-col bg-surface-container-lowest relative overflow-hidden">
        {/* Chat Header */}
        <div className="h-14 border-b border-outline-variant/60 px-4 lg:px-6 bg-surface-container-lowest/90 backdrop-blur flex items-center justify-between z-20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-container to-tertiary-container flex items-center justify-center text-on-primary shadow-xs">
              <MaterialIcon name="psychology" size={20} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-headline font-bold text-sm text-on-surface">Coach Aura</h2>
                <Badge tone="success" dot className="text-[10px] py-0 px-2">
                  Online
                </Badge>
              </div>
              <p className="font-body text-[11px] text-on-surface-variant">Your truthful career mentor & strategist</p>
            </div>
          </div>

          <button className="text-on-surface-variant hover:text-on-surface p-1.5 rounded-lg hover:bg-surface-container-high">
            <MaterialIcon name="more_horiz" size={20} />
          </button>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar pb-36">
          <div className="text-center">
            <span className="bg-surface-container-high text-on-surface-variant font-label text-[10px] font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
              Today, 9:41 AM
            </span>
          </div>

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start gap-3"} group`}
            >
              {msg.sender === "coach" && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-container to-tertiary-container flex items-center justify-center text-on-primary shrink-0 mt-1">
                  <MaterialIcon name="psychology" size={16} />
                </div>
              )}

              <div className="max-w-2xl space-y-2">
                <div
                  className={`p-4 rounded-2xl text-xs md:text-sm font-body leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-primary-container text-on-primary rounded-tr-xs shadow-xs"
                      : "bg-surface-container-low text-on-surface border border-outline-variant/60 rounded-tl-xs ai-glow-border whitespace-pre-line"
                  }`}
                >
                  {msg.text}
                </div>

                {/* Prompt Action Chips */}
                {msg.chips && msg.chips.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.chips.map((chip, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(chip)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-primary/30 text-primary text-xs font-semibold hover:bg-primary/5 transition-colors shadow-2xs"
                      >
                        <MaterialIcon name="auto_awesome" size={13} />
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {thinking && (
            <div className="flex items-center gap-2 text-xs text-on-surface-variant italic py-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-100" />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-200" />
              <span>Coach Aura is formulating guidance...</span>
            </div>
          )}
        </div>

        {/* Bottom Input Area */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest to-transparent pt-6">
          <div className="max-w-3xl mx-auto bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all p-2 flex flex-col gap-2">
            <textarea
              rows={2}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask anything about salary negotiation, career growth, or interview preparation..."
              className="w-full bg-transparent border-none text-xs md:text-sm font-body text-on-surface placeholder:text-outline focus:ring-0 resize-none p-2"
            />

            <div className="flex items-center justify-between pt-1 border-t border-outline-variant/40 px-1">
              <div className="flex items-center gap-2 text-on-surface-variant">
                <span className="inline-flex items-center gap-1 bg-surface-container-high px-2.5 py-1 rounded-md text-[11px] font-semibold text-on-surface">
                  <MaterialIcon name="description" size={14} className="text-primary" />
                  Master Resume Context Attached
                </span>
              </div>

              <button
                onClick={() => handleSend()}
                disabled={!inputVal.trim()}
                className="btn-primary py-1.5 px-4 text-xs font-semibold"
              >
                <span>Send</span>
                <MaterialIcon name="send" size={14} />
              </button>
            </div>
          </div>
          <p className="text-center font-body text-[10px] text-on-surface-variant mt-2">
            Coach Aura provides guidance based solely on verified career history without hallucinating credentials.
          </p>
        </div>
      </section>

      {/* RIGHT PANE: Career Health & Actions (300px) */}
      <aside className="w-80 bg-surface border-l border-outline-variant hidden lg:flex flex-col shrink-0 overflow-y-auto p-5 space-y-5 custom-scrollbar">
        {/* Career Health Widget */}
        <GlassCard className="p-4.5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-xs font-bold text-on-surface">Career Trajectory</span>
            <span className="bg-tertiary-container/10 text-tertiary-container font-label text-[10px] font-bold px-2 py-0.5 rounded-full">
              +4 pts this month
            </span>
          </div>

          <div className="flex items-center gap-4 my-3">
            <ScoreRadial score={82} size={76} label="" color="#006e4b" />
            <div>
              <p className="font-headline font-bold text-xl text-on-surface">82 / 100</p>
              <p className="font-body text-[11px] text-on-surface-variant">High career marketability</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant/40">
            <div className="bg-surface-container-low p-2 rounded-lg text-center">
              <span className="text-[10px] text-on-surface-variant uppercase font-bold block">Market Gap</span>
              <span className="text-xs font-bold text-error">-15% Scope</span>
            </div>
            <div className="bg-surface-container-low p-2 rounded-lg text-center">
              <span className="text-[10px] text-on-surface-variant uppercase font-bold block">Skill Match</span>
              <span className="text-xs font-bold text-tertiary-container">94% Relevancy</span>
            </div>
          </div>
        </GlassCard>

        {/* Quick Actions */}
        <div className="space-y-2.5">
          <h3 className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider px-1">
            Quick Actions
          </h3>
          {[
            {title: "Review Compensation", detail: "Benchmark offer vs market data", icon: "payments"},
            {title: "Simulate 1-on-1", detail: "Practice annual review questions", icon: "record_voice_over"},
            {title: "Draft Resignation", detail: "Professional & compliant template", icon: "edit_note"},
          ].map((act, i) => (
            <button
              key={i}
              onClick={() => handleSend(`Help me with ${act.title.toLowerCase()}`)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-3 flex items-center gap-3 hover:border-primary/50 hover:shadow-xs transition-all text-left group"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors shrink-0">
                <MaterialIcon name={act.icon} size={18} />
              </div>
              <div className="min-w-0">
                <h4 className="font-headline font-semibold text-xs text-on-surface group-hover:text-primary transition-colors">
                  {act.title}
                </h4>
                <p className="font-body text-[11px] text-on-surface-variant truncate">{act.detail}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Suggested Reading */}
        <div className="space-y-2.5">
          <h3 className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider px-1">
            Suggested Guides
          </h3>
          <div className="space-y-2">
            <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/60 text-xs">
              <h5 className="font-headline font-semibold text-on-surface mb-0.5">The Tech Professional's Guide to Salary Negotiation</h5>
              <p className="font-body text-[11px] text-on-surface-variant">Frameworks for level banding & equity packages.</p>
            </div>
            <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/60 text-xs">
              <h5 className="font-headline font-semibold text-on-surface mb-0.5">Navigating Annual Reviews</h5>
              <p className="font-body text-[11px] text-on-surface-variant">How to articulate impact with data.</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
