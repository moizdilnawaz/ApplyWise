"use client";

import {useCallback, useEffect, useState} from "react";
import {useParams} from "next/navigation";
import Link from "next/link";
import {Badge, GlassCard, MaterialIcon, PageHeader} from "@/components/ui";
import type {ApplicationStatus} from "@/lib/types";

type Event = {eventType: string; details: unknown; eventAt: string | null; createdAt: string};
type Detail = {
  id: string;
  jobId: string;
  company: string;
  role: string;
  location: string;
  status: ApplicationStatus;
  matchScore: number;
  notes: string;
  resumeVersionId: string | null;
  hasKit: boolean;
  events: Event[];
};

const statuses: {id: ApplicationStatus; label: string}[] = [
  {id: "interested", label: "Wishlist"},
  {id: "applied", label: "Applied"},
  {id: "screening", label: "Screening"},
  {id: "interview", label: "Interviewing"},
  {id: "offer", label: "Offer Received"},
  {id: "rejected", label: "Archived"},
];

export default function ApplicationDetailPage() {
  const {id} = useParams<{id: string}>();
  const [application, setApplication] = useState<Detail | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [reminderType, setReminderType] = useState<"follow_up_planned" | "interview_scheduled">("follow_up_planned");
  const [reminderAt, setReminderAt] = useState("");
  const [reminderNote, setReminderNote] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(id)}`, {cache: "no-store"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setApplication(data.application);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Application details could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function patch(body: Record<string, unknown>) {
    const response = await fetch("/api/applications", {
      method: "PATCH",
      headers: {"content-type": "application/json"},
      body: JSON.stringify({id, ...body}),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Application could not be updated");
    return data;
  }

  async function saveNotes() {
    if (!application) return;
    setMessage("Saving…");
    try {
      await patch({notes: application.notes});
      setMessage("Notes saved successfully.");
      setTimeout(() => setMessage(""), 3000);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Notes could not be saved.");
    }
  }

  async function move(status: ApplicationStatus) {
    if (!application) return;
    const previous = application.status;
    setApplication({...application, status});
    try {
      await patch({status});
      setMessage(`Moved to ${status}.`);
      setTimeout(() => setMessage(""), 3000);
    } catch {
      setApplication((current) => (current ? {...current, status: previous} : current));
    }
  }

  async function addEvent() {
    if (!reminderAt) return;
    try {
      await patch({
        event: {type: reminderType, eventAt: new Date(reminderAt).toISOString(), note: reminderNote},
      });
      setReminderAt("");
      setReminderNote("");
      setMessage("Timeline event saved.");
      setTimeout(() => setMessage(""), 3000);
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Event could not be saved.");
    }
  }

  if (!application) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Application Detail"
          title={loading ? "Loading Application…" : "Application Unavailable"}
          description={message || "Return to your board and choose another application."}
        />
        <Link href="/applications" className="btn-secondary">
          <MaterialIcon name="arrow_back" size={16} />
          Back to applications
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      {/* Breadcrumb / Back Link */}
      <Link
        href="/applications"
        className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors"
      >
        <MaterialIcon name="arrow_back" size={16} />
        Back to Applications Board
      </Link>

      {/* Role Hero Card */}
      <GlassCard className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center font-headline font-bold text-2xl shadow-sm shrink-0">
            {application.company[0] || "C"}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="font-headline text-2xl font-bold text-on-surface">{application.role}</h1>
            </div>
            <p className="font-body text-sm text-on-surface-variant flex items-center gap-2">
              <span className="font-semibold text-on-surface">{application.company}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MaterialIcon name="location_on" size={14} />
                {application.location}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          <div className="flex items-center gap-2">
            <span className="font-label text-xs font-semibold text-on-surface-variant">Pipeline Stage:</span>
            <select
              value={application.status}
              onChange={(e) => move(e.target.value as ApplicationStatus)}
              className="input-base text-xs font-semibold py-1.5 w-auto cursor-pointer"
            >
              {statuses.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <Badge tone="success" className="font-headline font-bold text-xs py-1 px-3">
            {application.matchScore}% Match
          </Badge>
        </div>
      </GlassCard>

      {message && (
        <div className="bg-primary-fixed-dim/20 text-primary border border-primary/20 p-3 rounded-xl text-xs font-semibold animate-in fade-in">
          {message}
        </div>
      )}

      {/* 2-Column Grid */}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        {/* Left Column: Application Kit & Notes */}
        <div className="space-y-6">
          {/* Application Kit */}
          <GlassCard className="p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-outline-variant/60 pb-3">
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface">Application Kit</h3>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">
                  Targeted, truthful documents generated for this application.
                </p>
              </div>
              <Link href={`/jobs/${application.jobId}/kit`} className="btn-primary text-xs py-1.5 px-3">
                <MaterialIcon name="auto_awesome" size={14} />
                Kit Overview
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <DocumentLink
                name="Tailored Resume"
                detail="Verified & ATS-safe PDF version"
                icon="description"
                href={`/api/resume.pdf?version=${encodeURIComponent(application.resumeVersionId ?? "")}`}
                download
              />
              <DocumentLink
                name="Cover Letter"
                detail="Customized narrative & hook"
                icon="mail"
                href={`/jobs/${application.jobId}/kit`}
              />
              <DocumentLink
                name="Recruiter Outreach"
                detail="LinkedIn message & email template"
                icon="send"
                href={`/jobs/${application.jobId}/kit`}
              />
              <DocumentLink
                name="Interview Cheat Sheet"
                detail="Role questions & talking points"
                icon="psychology"
                href="/interview"
              />
            </div>
          </GlassCard>

          {/* Notes */}
          <GlassCard className="p-6 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-headline text-lg font-bold text-on-surface">Interview & Recruiter Notes</h3>
              <button onClick={saveNotes} className="btn-secondary text-xs py-1.5 px-3">
                Save Notes
              </button>
            </div>
            <textarea
              rows={5}
              value={application.notes}
              onChange={(e) => setApplication({...application, notes: e.target.value})}
              placeholder="Add recruiter details, conversation summaries, salary negotiations, or follow-up notes..."
              className="input-base text-xs md:text-sm font-body leading-relaxed resize-y"
            />
          </GlassCard>
        </div>

        {/* Right Column: Event Timeline */}
        <aside className="space-y-6">
          {/* Plan an Event Card */}
          <GlassCard className="p-5 space-y-3.5">
            <h3 className="font-headline font-bold text-sm text-on-surface">Schedule Milestone</h3>
            <div className="space-y-2.5">
              <select
                value={reminderType}
                onChange={(e) => setReminderType(e.target.value as any)}
                className="input-base text-xs"
              >
                <option value="follow_up_planned">Follow-up Message</option>
                <option value="interview_scheduled">Interview Round</option>
              </select>
              <input
                type="datetime-local"
                value={reminderAt}
                onChange={(e) => setReminderAt(e.target.value)}
                className="input-base text-xs"
              />
              <input
                type="text"
                placeholder="Optional note (e.g. Technical screen with HM)"
                value={reminderNote}
                onChange={(e) => setReminderNote(e.target.value)}
                className="input-base text-xs"
              />
            </div>
            <button
              onClick={addEvent}
              disabled={!reminderAt}
              className="btn-primary w-full text-xs py-2"
            >
              <MaterialIcon name="event" size={16} />
              Save Milestone
            </button>
          </GlassCard>

          {/* Activity Feed */}
          <GlassCard className="p-5 space-y-4">
            <h3 className="font-headline font-bold text-sm text-on-surface">Activity Timeline</h3>
            <div className="space-y-3.5 divide-y divide-outline-variant/40">
              {application.events.length > 0 ? (
                application.events.map((event, index) => (
                  <div key={index} className="pt-3 first:pt-0 flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-primary-fixed-dim/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                      <MaterialIcon name="chat_bubble" size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-label font-bold text-xs text-on-surface capitalize">
                        {event.eventType.replaceAll("_", " ")}
                      </p>
                      {eventNote(event.details) && (
                        <p className="font-body text-xs text-on-surface-variant mt-0.5">{eventNote(event.details)}</p>
                      )}
                      <p className="font-body text-[10px] text-outline mt-1">
                        {new Date(event.eventAt ?? event.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-on-surface-variant py-2">No activity logged yet.</p>
              )}
            </div>
          </GlassCard>
        </aside>
      </div>
    </div>
  );
}

function DocumentLink({
  name,
  detail,
  icon,
  href,
  download = false,
}: {
  name: string;
  detail: string;
  icon: string;
  href: string;
  download?: boolean;
}) {
  return (
    <a
      href={href}
      className="flex items-center gap-3 rounded-xl border border-outline-variant/70 p-3.5 bg-surface-container-low/40 hover:bg-surface-container-high/60 transition-colors group"
      {...(download ? {download: true} : {})}
    >
      <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors shrink-0">
        <MaterialIcon name={icon} size={16} />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="font-headline font-semibold text-xs text-on-surface truncate group-hover:text-primary transition-colors">
          {name}
        </h4>
        <p className="font-body text-[10px] text-on-surface-variant truncate">{detail}</p>
      </div>
      <MaterialIcon
        name={download ? "download" : "arrow_forward"}
        size={16}
        className="text-outline group-hover:text-primary transition-colors"
      />
    </a>
  );
}

function eventNote(details: unknown) {
  return typeof details === "object" && details !== null && "note" in details && typeof (details as {note?: unknown}).note === "string"
    ? (details as {note: string}).note
    : "";
}
