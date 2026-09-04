"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect, useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {MaterialIcon} from "@/components/ui";

type Summary = {
  profile: {fullName: string; email: string; initials: string; avatarUrl?: string};
  subscription: {plan: "free" | "pro" | "founding"; status: string};
  usage: {job_analysis: {used: number; limit: number; remaining: number}};
};

const fallback: Summary = {
  profile: {fullName: "Muhammad", email: "muhammad@example.com", initials: "M"},
  subscription: {plan: "free", status: "active"},
  usage: {job_analysis: {used: 0, limit: 5, remaining: 5}},
};

export function AccountPlanCard({isCollapsed = false}: {isCollapsed?: boolean}) {
  const [summary, setSummary] = useState(fallback);

  useEffect(() => {
    fetch("/api/me", {cache: "no-store"})
      .then(async (response) => {
        if (response.ok) setSummary(await response.json());
      })
      .catch(() => {});
  }, []);

  if (isCollapsed) {
    return (
      <div className="px-2 py-2 text-center" title="Upgrade to Pro">
        <Link
          href="/pricing"
          className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-primary-container text-on-primary shadow-xs hover:opacity-90 transition-opacity"
        >
          <MaterialIcon name="workspace_premium" size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="p-3">
      <div className="bg-surface-container-lowest border border-outline-variant p-3.5 rounded-xl shadow-xs text-center">
        <div className="flex items-center justify-center gap-1.5 font-label text-xs font-semibold text-on-surface mb-1">
          <MaterialIcon name="auto_awesome" size={15} className="text-primary" />
          <span>Unlock advanced features</span>
        </div>
        <p className="font-body text-[11px] text-on-surface-variant mb-3">
          {summary.usage.job_analysis.remaining} of {summary.usage.job_analysis.limit} free credits remaining
        </p>
        <Link
          href="/pricing"
          className="btn-primary w-full py-2 text-xs font-semibold"
        >
          Upgrade to Pro
        </Link>
      </div>
    </div>
  );
}

export function AccountMenu() {
  const router = useRouter();
  const [summary, setSummary] = useState(fallback);

  useEffect(() => {
    fetch("/api/me", {cache: "no-store"})
      .then(async (response) => {
        if (response.ok) setSummary(await response.json());
      })
      .catch(() => {});
  }, []);

  async function signOut() {
    if (process.env.NEXT_PUBLIC_DEMO_MODE === "false") {
      await createClient().auth.signOut();
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full p-0.5 hover:ring-2 hover:ring-primary/20 transition-all focus:outline-none">
        <div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant bg-surface-container-high flex items-center justify-center font-bold text-xs text-primary">
          {summary.profile.initials || "U"}
        </div>
      </summary>
      <div className="absolute right-0 mt-2 w-60 rounded-xl border border-outline-variant bg-surface-container-lowest p-2 shadow-lg z-50 animate-in fade-in zoom-in-95">
        <div className="border-b border-outline-variant/60 px-3 py-2">
          <p className="truncate text-sm font-semibold text-on-surface">{summary.profile.fullName || "User"}</p>
          <p className="truncate text-xs text-on-surface-variant">{summary.profile.email || "Free Tier"}</p>
        </div>
        <div className="py-1">
          <Link
            href="/profile"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <MaterialIcon name="person" size={16} />
            Career Profile
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <MaterialIcon name="settings" size={16} />
            Settings
          </Link>
          <Link
            href="/pricing"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <MaterialIcon name="workspace_premium" size={16} className="text-primary" />
            Billing & Plans
          </Link>
        </div>
        <div className="border-t border-outline-variant/60 pt-1">
          <button
            onClick={signOut}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-error hover:bg-error-container/30 transition-colors"
          >
            <MaterialIcon name="logout" size={16} className="text-error" />
            Sign out
          </button>
        </div>
      </div>
    </details>
  );
}

