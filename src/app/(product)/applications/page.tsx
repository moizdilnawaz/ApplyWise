"use client";

import {useEffect, useMemo, useState} from "react";
import Link from "next/link";
import {Badge, GlassCard, MaterialIcon, ScoreRadial} from "@/components/ui";
import type {Application, ApplicationStatus} from "@/lib/types";

const defaultApplications: Application[] = [
  {
    id: "app-1",
    company: "Microsoft",
    role: "Senior Backend Engineer",
    location: "Seattle, WA / Remote",
    status: "interview",
    matchScore: 88,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "app-2",
    company: "Stripe",
    role: "Staff Software Engineer",
    location: "San Francisco, CA",
    status: "screening",
    matchScore: 94,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "app-3",
    company: "Airbnb",
    role: "Senior Full Stack Engineer",
    location: "Remote",
    status: "applied",
    matchScore: 82,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "app-4",
    company: "Vercel",
    role: "Senior Frontend Engineer",
    location: "Remote",
    status: "interested",
    matchScore: 91,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "app-5",
    company: "Datadog",
    role: "Software Engineer II",
    location: "New York, NY",
    status: "offer",
    matchScore: 89,
    updatedAt: new Date().toISOString(),
  },
];

const columns: {id: ApplicationStatus; label: string; tone: "neutral" | "primary" | "warning" | "success" | "error"}[] = [
  {id: "interested", label: "Wishlist", tone: "neutral"},
  {id: "applied", label: "Applied", tone: "primary"},
  {id: "screening", label: "Screening", tone: "warning"},
  {id: "interview", label: "Interviewing", tone: "success"},
  {id: "offer", label: "Offer", tone: "success"},
  {id: "rejected", label: "Archived", tone: "error"},
];

export default function ApplicationsPage() {
  const [apps, setApps] = useState<Application[]>(defaultApplications);
  const [viewMode, setViewMode] = useState<"board" | "list" | "analytics">("board");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/applications", {cache: "no-store"})
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          if (data.applications && data.applications.length > 0) {
            setApps(data.applications);
          }
        }
      })
      .catch(() => {});
  }, []);

  const filteredApps = useMemo(() => {
    return apps.filter(
      (app) =>
        app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.location.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [apps, searchQuery]);

  const updateStatus = async (appId: string, newStatus: ApplicationStatus) => {
    setApps((prev) =>
      prev.map((app) => (app.id === appId ? {...app, status: newStatus} : app))
    );
    try {
      await fetch(`/api/applications/${appId}`, {
        method: "PATCH",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({status: newStatus}),
      });
    } catch {
      // optimistic update
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tight text-on-surface">Applications</h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Track and manage your targeted roles, interview progress, and tailored application kits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/jobs/new" className="btn-primary">
            <MaterialIcon name="add" size={18} />
            Target New Role
          </Link>
        </div>
      </div>

      {/* Control Bar: View Toggle & Search */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* View Switcher Tabs */}
        <div className="bg-surface-container-low p-1 rounded-xl border border-outline-variant/60 flex items-center shrink-0">
          <button
            onClick={() => setViewMode("board")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-label text-xs font-semibold transition-all ${
              viewMode === "board"
                ? "bg-surface-container-lowest text-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <MaterialIcon name="view_kanban" size={16} />
            Board
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-label text-xs font-semibold transition-all ${
              viewMode === "list"
                ? "bg-surface-container-lowest text-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <MaterialIcon name="view_list" size={16} />
            List
          </button>
          <button
            onClick={() => setViewMode("analytics")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-label text-xs font-semibold transition-all ${
              viewMode === "analytics"
                ? "bg-surface-container-lowest text-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <MaterialIcon name="analytics" size={16} />
            Analytics
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <MaterialIcon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-outline"
            size={16}
          />
          <input
            type="text"
            placeholder="Filter company, role, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-base pl-9 text-xs py-1.5"
          />
        </div>
      </div>

      {/* VIEW 1: KANBAN BOARD */}
      {viewMode === "board" && (
        <div className="flex gap-4 overflow-x-auto pb-6 custom-scrollbar min-h-[560px]">
          {columns.map((col) => {
            const colApps = filteredApps.filter(
              (app) => app.status === col.id || (col.id === "applied" && app.status === "tailoring")
            );

            return (
              <div
                key={col.id}
                className="w-72 md:w-80 shrink-0 bg-surface-container-low/60 border border-outline-variant/60 rounded-xl p-3 flex flex-col gap-3"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-1 py-1">
                  <div className="flex items-center gap-2">
                    <span className="font-headline font-bold text-xs text-on-surface">{col.label}</span>
                    <span className="bg-surface-container-high text-on-surface-variant font-label text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {colApps.length}
                    </span>
                  </div>
                </div>

                {/* Cards */}
                <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar">
                  {colApps.map((app) => (
                    <div
                      key={app.id}
                      className="glass-card p-4 hover:border-primary/40 transition-all hover:shadow-sm space-y-3 cursor-pointer group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-surface-container-high border border-outline-variant/60 flex items-center justify-center font-bold text-xs text-primary shrink-0">
                            {app.company[0] || "C"}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-headline font-semibold text-xs text-on-surface truncate group-hover:text-primary transition-colors">
                              {app.role}
                            </h4>
                            <p className="font-body text-[11px] text-on-surface-variant truncate">{app.company}</p>
                          </div>
                        </div>

                        <Badge tone="success" className="text-[10px] font-bold shrink-0">
                          {app.matchScore}%
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-on-surface-variant pt-2 border-t border-outline-variant/40">
                        <span className="truncate flex items-center gap-1">
                          <MaterialIcon name="location_on" size={13} />
                          {app.location}
                        </span>
                        <Link
                          href={`/applications/${app.id}`}
                          className="font-label text-primary font-semibold hover:underline"
                        >
                          Details →
                        </Link>
                      </div>
                    </div>
                  ))}

                  {colApps.length === 0 && (
                    <div className="h-32 border border-dashed border-outline-variant/60 rounded-xl flex items-center justify-center text-xs text-outline font-body">
                      No roles
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: LIST VIEW */}
      {viewMode === "list" && (
        <GlassCard className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant text-on-surface-variant font-label uppercase tracking-wider font-semibold">
                  <th className="p-4">Role & Company</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Match Score</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/50 font-body">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center font-bold text-primary">
                          {app.company[0] || "C"}
                        </div>
                        <div>
                          <p className="font-headline font-semibold text-on-surface">{app.role}</p>
                          <p className="text-on-surface-variant text-[11px]">{app.company}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-on-surface-variant">{app.location}</td>
                    <td className="p-4">
                      <span className="font-label font-bold text-tertiary-container text-sm">{app.matchScore}%</span>
                    </td>
                    <td className="p-4">
                      <Badge tone={app.status === "interview" ? "success" : app.status === "screening" ? "warning" : "primary"} dot>
                        {app.status}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <Link href={`/applications/${app.id}`} className="btn-secondary text-xs py-1 px-3">
                        View Kit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* VIEW 3: ANALYTICS DASHBOARD */}
      {viewMode === "analytics" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <GlassCard className="p-5">
            <span className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Total Applications
            </span>
            <p className="font-headline text-3xl font-bold text-on-surface mt-2">{apps.length}</p>
            <p className="font-body text-xs text-tertiary-container mt-1">+2 this week</p>
          </GlassCard>

          <GlassCard className="p-5">
            <span className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Interview Rate
            </span>
            <p className="font-headline text-3xl font-bold text-tertiary-container mt-2">40%</p>
            <p className="font-body text-xs text-on-surface-variant mt-1">2 interviews from 5 submissions</p>
          </GlassCard>

          <GlassCard className="p-5">
            <span className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Average Match Score
            </span>
            <p className="font-headline text-3xl font-bold text-primary mt-2">89%</p>
            <p className="font-body text-xs text-on-surface-variant mt-1">High quality targeting</p>
          </GlassCard>

          <GlassCard className="p-5">
            <span className="font-label text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Offers Received
            </span>
            <p className="font-headline text-3xl font-bold text-tertiary-container mt-2">1</p>
            <p className="font-body text-xs text-on-surface-variant mt-1">Datadog offer in review</p>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
