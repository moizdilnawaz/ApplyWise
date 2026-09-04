"use client";

import {useCallback, useEffect, useMemo, useState} from "react";
import {useParams, useRouter} from "next/navigation";
import {Badge, GlassCard, MaterialIcon, PageHeader, Progress} from "@/components/ui";
import {validateTailoringChange} from "@/lib/truth-guard";
import type {CareerFact, TailoringChange} from "@/lib/types";

type Payload = {sessionId: string; state: string; changes: TailoringChange[]; facts: CareerFact[]};

export default function TailorPage() {
  const {id} = useParams<{id: string}>();
  const router = useRouter();
  const [payload, setPayload] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const request = useCallback(
    async (method: "GET" | "POST") => {
      const response = await fetch(`/api/jobs/${encodeURIComponent(id)}/tailoring`, {method, cache: "no-store"});
      const data = await response.json();
      if (!response.ok) throw Object.assign(new Error(data.error || "Tailoring failed"), {status: response.status});
      return data as Payload;
    },
    [id]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    request("GET")
      .catch((cause: Error & {status?: number}) => {
        if (cause.status === 404) return request("POST");
        throw cause;
      })
      .then((data) => {
        if (active) setPayload(data);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "Tailoring failed");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [request]);

  const changes = useMemo(() => payload?.changes ?? [], [payload?.changes]);
  const facts = useMemo(() => payload?.facts ?? [], [payload?.facts]);
  const decided = changes.filter((change) => change.state !== "pending").length;
  const guards = useMemo(
    () => new Map(changes.map((change) => [change.id, validateTailoringChange(change, facts)])),
    [changes, facts]
  );
  const allSafe = [...guards.values()].every((result) => result.valid);
  const locked = payload?.state === "consumed";

  function edit(idToEdit: string, proposed: string) {
    setPayload((current) =>
      current
        ? {
            ...current,
            changes: current.changes.map((change) =>
              change.id === idToEdit ? {...change, proposed} : change
            ),
          }
        : current
    );
  }

  async function decide(change: TailoringChange, state: "accepted" | "rejected") {
    setSaving(change.id);
    setError("");
    try {
      const response = await fetch(`/api/jobs/${encodeURIComponent(id)}/tailoring`, {
        method: "PATCH",
        headers: {"content-type": "application/json"},
        body: JSON.stringify({changeId: change.id, state, proposed: change.proposed}),
      });
      const data = await response.json();
      if (!response.ok) throw new Error([data.error, ...(data.reasons ?? [])].join(" "));
      setPayload((current) =>
        current
          ? {
              ...current,
              changes: current.changes.map((item) => (item.id === change.id ? data.change : item)),
            }
          : current
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Decision could not be saved");
    } finally {
      setSaving(null);
    }
  }

  async function createKit() {
    if (locked) {
      router.push(`/jobs/${id}/kit`);
      return;
    }
    setCreating(true);
    setError("");
    try {
      const response = await fetch(`/api/jobs/${encodeURIComponent(id)}/kit`, {method: "POST"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Kit generation failed");
      router.push(`/jobs/${id}/kit`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kit generation failed");
      setCreating(false);
    }
  }

  if (loading && !payload) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Resume Tailoring"
          title="Generating evidence-linked proposals…"
          description="ApplyWise is comparing the persisted job requirements with your verified profile facts."
        />
        <GlassCard className="p-12 text-center text-sm text-on-surface-variant flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary animate-spin">
            <MaterialIcon name="sync" size={24} />
          </div>
          <p className="font-headline font-semibold text-on-surface">Validating truthful alignment...</p>
        </GlassCard>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Resume Tailoring"
          title="Tailoring could not be prepared"
          description={error || "No tailoring session is available."}
        />
        <button onClick={() => location.reload()} className="btn-primary">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <PageHeader
        eyebrow="Resume Tailoring"
        title={locked ? "Accepted Tailored Changes" : "Review Proposed Changes"}
        description="Nothing enters your application kit until it is stored, validated, and explicitly accepted."
        actions={
          <button
            disabled={!locked && (decided !== changes.length || loading || creating || !allSafe)}
            onClick={createKit}
            className="btn-primary"
          >
            <span>{creating ? "Generating kit…" : locked ? "View application kit" : "Create application kit"}</span>
            <MaterialIcon name="arrow_forward" size={18} />
          </button>
        }
      />

      {error && (
        <p role="alert" className="rounded-xl bg-error-container/40 border border-error-container p-4 text-xs font-semibold text-on-error-container">
          {error}
        </p>
      )}

      {/* Progress Card */}
      <GlassCard className="p-4.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-label font-bold text-on-surface">
            {locked ? "Application Kit Generated" : "Decision Progress"}
          </span>
          <span className="font-body text-on-surface-variant">
            {decided} of {changes.length} decided
          </span>
        </div>
        <Progress value={changes.length ? (decided / changes.length) * 100 : 0} className="mt-2.5" />
      </GlassCard>

      {/* Changes list */}
      {changes.map((change) => {
        const guard = guards.get(change.id)!;
        return (
          <GlassCard
            key={change.id}
            className={`p-0 overflow-hidden ${
              change.state === "accepted"
                ? "border-tertiary-container/40"
                : change.state === "rejected"
                ? "opacity-60"
                : ""
            }`}
          >
            <div className="flex items-center justify-between border-b border-outline-variant/60 px-5 py-3.5 bg-surface-container-low/40">
              <div className="flex items-center gap-2">
                <Badge tone="primary">{change.section.toUpperCase()}</Badge>
                <Badge tone={guard.valid ? "success" : "warning"} dot>
                  {guard.valid ? "Evidence Linked" : "Blocked by Truth Guard"}
                </Badge>
              </div>
              <Badge
                tone={
                  change.state === "accepted"
                    ? "success"
                    : change.state === "rejected"
                    ? "warning"
                    : "neutral"
                }
              >
                {change.state}
              </Badge>
            </div>

            <div className="grid gap-5 p-5 lg:grid-cols-2">
              <div>
                <p className="font-label text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Original Master Bullet
                </p>
                <div className="mt-2 rounded-xl bg-surface-container-low p-4 text-xs font-body leading-relaxed text-on-surface-variant border border-outline-variant/40">
                  {change.original}
                </div>
              </div>

              <div>
                <p className="font-label text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                  <MaterialIcon name="auto_awesome" size={14} />
                  Tailored Proposal
                </p>
                <textarea
                  disabled={locked}
                  value={change.proposed}
                  onChange={(event) => edit(change.id, event.target.value)}
                  rows={5}
                  className="input-base mt-2 text-xs font-body leading-relaxed bg-primary-fixed-dim/10 border-primary/20 text-on-surface resize-y"
                />
              </div>
            </div>

            {!guard.valid && (
              <div className="mx-5 mb-4 rounded-lg bg-error-container/30 border border-error-container p-3 text-xs font-semibold text-on-error-container">
                {guard.reasons.join(" ")}
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-outline-variant/60 bg-surface-container-low/30 p-4 sm:flex-row sm:items-center sm:justify-between text-xs">
              <p className="font-body text-on-surface-variant">
                <strong className="text-on-surface">Rationale:</strong> {change.rationale} • {change.factIds.length} verified fact{change.factIds.length === 1 ? "" : "s"}
              </p>

              {!locked && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    disabled={saving === change.id}
                    onClick={() => decide(change, "rejected")}
                    className="btn-secondary text-xs py-1.5 px-3.5"
                  >
                    <MaterialIcon name="close" size={14} />
                    Reject
                  </button>
                  <button
                    disabled={saving === change.id || !guard.valid}
                    onClick={() => decide(change, "accepted")}
                    className="btn-primary text-xs py-1.5 px-3.5"
                  >
                    <MaterialIcon name="check" size={14} />
                    {saving === change.id ? "Validating…" : "Accept"}
                  </button>
                </div>
              )}
            </div>
          </GlassCard>
        );
      })}

      {/* Truth Guard banner */}
      <GlassCard className="flex items-center gap-3 bg-tertiary-container/10 border-tertiary-container/20 p-4">
        <MaterialIcon name="verified_user" className="text-tertiary-container" size={22} />
        <p className="font-body text-xs text-on-surface">
          <strong>{allSafe ? "Truth Guard verified." : "Review required."}</strong> Every accepted bullet strictly reflects verified accomplishments without synthetic exaggeration.
        </p>
      </GlassCard>
    </div>
  );
}
