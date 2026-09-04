"use client";

import {useRef, useState, type ChangeEvent, type DragEvent} from "react";
import Link from "next/link";
import {Badge, Button, GlassCard, MaterialIcon} from "@/components/ui";

type ResumeCard = {
  id: string;
  title: string;
  type: "master" | "tailored";
  targetCompany?: string;
  atsScore: number;
  lastUpdated: string;
  templateName: string;
};

const defaultResumes: ResumeCard[] = [
  {
    id: "res-master",
    title: "Master Software Engineer Resume",
    type: "master",
    atsScore: 88,
    lastUpdated: "Today, 10:15 AM",
    templateName: "ApplyWise Modern Architect",
  },
  {
    id: "res-stripe",
    title: "Stripe — Staff Software Engineer Variant",
    type: "tailored",
    targetCompany: "Stripe",
    atsScore: 94,
    lastUpdated: "Yesterday",
    templateName: "ApplyWise Modern Architect",
  },
  {
    id: "res-msft",
    title: "Microsoft — Senior Backend Variant",
    type: "tailored",
    targetCompany: "Microsoft",
    atsScore: 91,
    lastUpdated: "3 days ago",
    templateName: "Standard Technical 1-Page",
  },
];

export default function ResumesPage() {
  const [resumes, setResumes] = useState<ResumeCard[]>(defaultResumes);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [importStatus, setImportStatus] = useState<{
    kind: "success" | "error" | "info";
    text: string;
    openStudio?: boolean;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleImport = async (file: File) => {
    const looksValid =
      file.type === "application/pdf" ||
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      /\.(pdf|docx)$/i.test(file.name);
    if (!looksValid) {
      setImportStatus({kind: "error", text: "Please choose a PDF or DOCX file."});
      return;
    }
    if (file.size < 1 || file.size > 10 * 1024 * 1024) {
      setImportStatus({kind: "error", text: "The file must be between 1 byte and 10 MB."});
      return;
    }

    setImporting(true);
    setImportStatus(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/documents", {method: "POST", body});
      const data = (await res.json().catch(() => ({}))) as {
        demo?: boolean;
        message?: string;
        error?: string;
        facts?: number;
        sections?: number;
        resumeId?: string;
      };

      if (!res.ok) {
        setImportStatus({
          kind: "error",
          text:
            data.error ||
            (res.status === 401
              ? "Please sign in to import a resume."
              : `Import failed (${res.status}). Please try again.`),
        });
        return;
      }
      if (data.demo) {
        setImportStatus({
          kind: "info",
          text: data.message || "Demo mode is on — sample resume facts are already loaded.",
        });
        return;
      }

      const sectionCount = data.sections ?? 0;
      setImportStatus({
        kind: "success",
        openStudio: true,
        text: `Imported “${file.name}” — extracted ${data.facts ?? 0} career fact${
          data.facts === 1 ? "" : "s"
        }${
          sectionCount ? ` and ${sectionCount} resume section${sectionCount === 1 ? "" : "s"}` : ""
        } into your master resume. Open it in the Studio to review and edit.`,
      });
      setResumes((prev) => [
        {
          id: data.resumeId || `imported-${Date.now()}`,
          title: file.name.replace(/\.(pdf|docx)$/i, ""),
          type: "master",
          atsScore: 0,
          lastUpdated: "Just now",
          templateName: "Imported from file",
        },
        ...prev,
      ]);
    } catch {
      setImportStatus({
        kind: "error",
        text: "Import failed — check your connection and try again.",
      });
    } finally {
      setImporting(false);
    }
  };

  const onFilePicked = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleImport(file);
    e.target.value = "";
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleImport(file);
  };

  const handleDelete = async (resume: ResumeCard) => {
    setDeletingId(resume.id);
    setImportStatus(null);
    // Only real, persisted resumes have UUID ids. Sample/placeholder cards (and the
    // `imported-<ts>` fallback used when an import returns no id) have no server row,
    // so we skip the API call and just remove them from the list.
    const isPersisted = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(resume.id);
    try {
      if (isPersisted) {
        const res = await fetch(`/api/resumes?id=${encodeURIComponent(resume.id)}`, {method: "DELETE"});
        const data = (await res.json().catch(() => ({}))) as {ok?: boolean; error?: string};
        if (!res.ok) {
          setImportStatus({
            kind: "error",
            text:
              res.status === 401
                ? "Please sign in to delete a resume."
                : data.error || `Delete failed (${res.status}). Please try again.`,
          });
          return;
        }
      }
      setResumes((prev) => prev.filter((r) => r.id !== resume.id));
      setImportStatus({kind: "success", text: `Deleted “${resume.title}”.`});
    } catch {
      setImportStatus({kind: "error", text: "Delete failed — check your connection and try again."});
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tight text-on-surface">My Resumes</h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Manage your verified master resume and tailored variants created for specific employers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={onFilePicked}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            className="btn-secondary disabled:opacity-60"
          >
            <MaterialIcon
              name={importing ? "progress_activity" : "upload_file"}
              size={18}
              className={importing ? "animate-spin" : ""}
            />
            {importing ? "Importing…" : "Import Resume"}
          </button>
          <Link href="/studio" className="btn-primary">
            <MaterialIcon name="add" size={18} />
            Create New Resume
          </Link>
        </div>
      </div>

      {importStatus && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            importStatus.kind === "success"
              ? "border-tertiary-container/50 bg-tertiary-container/10 text-tertiary-container"
              : importStatus.kind === "error"
                ? "border-error-container/60 bg-error-container/30 text-on-error-container"
                : "border-primary/30 bg-primary-fixed-dim/20 text-primary"
          }`}
        >
          <MaterialIcon
            name={importStatus.kind === "success" ? "check_circle" : importStatus.kind === "error" ? "error" : "info"}
            size={18}
            className="mt-0.5 shrink-0"
          />
          <span className="flex-1 font-body leading-relaxed">{importStatus.text}</span>
          {importStatus.openStudio && (
            <Link
              href="/studio"
              className="shrink-0 inline-flex items-center gap-1 font-label font-semibold text-primary hover:underline"
            >
              Open in Studio
              <MaterialIcon name="arrow_forward" size={14} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setImportStatus(null)}
            className="shrink-0 opacity-70 hover:opacity-100 transition-opacity"
            aria-label="Dismiss"
          >
            <MaterialIcon name="close" size={16} />
          </button>
        </div>
      )}

      {/* Grid of Resumes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Import from PDF/DOCX (dropzone) */}
        <div
          role="button"
          tabIndex={0}
          aria-disabled={importing}
          onClick={() => {
            if (!importing) fileInputRef.current?.click();
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !importing) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={onDrop}
          className={`cursor-pointer border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-3 transition-all group min-h-[260px] ${
            dragActive
              ? "border-primary bg-primary/10"
              : "border-outline-variant/80 hover:border-primary/60 bg-surface-container-low/40 hover:bg-surface-container-high/40"
          } ${importing ? "opacity-70 pointer-events-none" : ""}`}
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
            <MaterialIcon
              name={importing ? "progress_activity" : "upload_file"}
              size={24}
              className={importing ? "animate-spin" : ""}
            />
          </div>
          <div>
            <h3 className="font-headline font-semibold text-sm text-on-surface group-hover:text-primary transition-colors">
              {importing ? "Importing…" : "Import from PDF / DOCX"}
            </h3>
            <p className="font-body text-xs text-on-surface-variant mt-1 max-w-[220px]">
              {importing
                ? "Parsing your resume and extracting career facts."
                : "Drag & drop or click to upload. We extract your experience into a master resume."}
            </p>
          </div>
        </div>

        {/* Create New Card */}
        <Link
          href="/studio"
          className="border-2 border-dashed border-outline-variant/80 hover:border-primary/60 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-3 bg-surface-container-low/40 hover:bg-surface-container-high/40 transition-all group min-h-[260px]"
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
            <MaterialIcon name="add" size={24} />
          </div>
          <div>
            <h3 className="font-headline font-semibold text-sm text-on-surface group-hover:text-primary transition-colors">
              Create New Resume
            </h3>
            <p className="font-body text-xs text-on-surface-variant mt-1 max-w-[200px]">
              Start from your verified career facts or choose an ATS template.
            </p>
          </div>
        </Link>

        {/* Existing Resumes */}
        {resumes.map((resume) => (
          <GlassCard
            key={resume.id}
            className={`relative p-5 flex flex-col justify-between space-y-4 hover:border-primary/50 transition-all ${
              resume.type === "master" ? "ai-glow-border" : ""
            }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start gap-2">
                <Badge tone={resume.type === "master" ? "primary" : "secondary"}>
                  {resume.type === "master" ? "MASTER RESUME" : `TARGET: ${resume.targetCompany?.toUpperCase()}`}
                </Badge>
                <span className="font-label font-bold text-xs text-tertiary-container bg-tertiary-container/10 px-2 py-0.5 rounded-full">
                  {resume.atsScore}% ATS
                </span>
              </div>

              <div>
                <h3 className="font-headline font-bold text-base text-on-surface line-clamp-1">
                  {resume.title}
                </h3>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">
                  Template: {resume.templateName}
                </p>
              </div>
            </div>

            {/* Middle Preview Thumbnail Wireframe */}
            <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/60 space-y-1.5 pointer-events-none select-none">
              <div className="h-1.5 w-16 bg-slate-700 rounded-xs" />
              <div className="h-1 w-full bg-slate-300 rounded-xs" />
              <div className="h-1 w-4/5 bg-slate-300 rounded-xs" />
              <div className="h-1 w-2/3 bg-slate-300 rounded-xs" />
            </div>

            {/* Bottom Actions */}
            <div className="pt-2 border-t border-outline-variant/40 flex items-center justify-between">
              <span className="font-body text-[11px] text-outline">
                Updated {resume.lastUpdated}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(resume.id)}
                  disabled={deletingId !== null}
                  className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-error-container/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Delete resume"
                  aria-label={`Delete ${resume.title}`}
                >
                  <MaterialIcon name="delete" size={16} />
                </button>
                <Link
                  href="/studio"
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  Edit in Studio
                </Link>
                <Link
                  href="/jobs/new"
                  className="btn-primary text-xs py-1.5 px-3"
                  title="Tailor for Job"
                >
                  <MaterialIcon name="target" size={14} />
                </Link>
              </div>
            </div>

            {confirmDeleteId === resume.id && (
              <div
                role="alertdialog"
                aria-label="Confirm delete resume"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl bg-surface-container-lowest/95 backdrop-blur-sm p-5 text-center"
              >
                <div className="w-11 h-11 rounded-full bg-error-container/30 text-error flex items-center justify-center">
                  <MaterialIcon name="delete" size={22} />
                </div>
                <div>
                  <h4 className="font-headline font-bold text-sm text-on-surface">Delete this resume?</h4>
                  <p className="font-body text-xs text-on-surface-variant mt-1 max-w-[240px] leading-relaxed">
                    This permanently removes “{resume.title}” and all its versions. This can’t be undone.
                    {resume.type === "master" && " The Studio will fall back to the sample resume."}
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmDeleteId(null)}
                    disabled={deletingId === resume.id}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => void handleDelete(resume)}
                    disabled={deletingId === resume.id}
                  >
                    {deletingId === resume.id ? (
                      <>
                        <MaterialIcon name="progress_activity" size={14} className="animate-spin" />
                        Deleting…
                      </>
                    ) : (
                      "Delete"
                    )}
                  </Button>
                </div>
              </div>
            )}
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
