"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";
import {AccountMenu, AccountPlanCard} from "@/components/account-chrome";
import {DesktopNavigation, MobileNavigation} from "@/components/product-navigation";
import {MaterialIcon} from "@/components/ui";
import {cn} from "@/lib/utils";

export function AppShell({children}: {children: React.ReactNode}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem("applywise_sidebar_collapsed");
    if (saved === "true") setIsCollapsed(true);
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("applywise_sidebar_collapsed", String(next));
      return next;
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/jobs/new?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Get current section name for header
  const getSectionTitle = () => {
    if (pathname === "/dashboard") return "Dashboard";
    if (pathname.startsWith("/profile")) return "Career Profile";
    if (pathname.startsWith("/resumes")) return "My Resumes";
    if (pathname.startsWith("/studio")) return "Resume Studio";
    if (pathname.startsWith("/jobs")) return "Job Matcher";
    if (pathname.startsWith("/applications")) return "Applications";
    if (pathname.startsWith("/coach")) return "Career Coach";
    if (pathname.startsWith("/interview")) return "Interview Prep";
    if (pathname.startsWith("/templates")) return "Templates";
    if (pathname.startsWith("/settings")) return "Settings";
    return "Dashboard";
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex overflow-x-hidden">
      {/* SideNavBar */}
      <aside
        id="sidebar"
        className={cn(
          "no-print hidden md:flex flex-col h-screen fixed left-0 top-0 bg-surface-container-low border-r border-outline-variant z-50 transition-all duration-300 ease-in-out",
          isCollapsed ? "w-[72px]" : "w-[260px]"
        )}
      >
        {/* Brand Header */}
        <div className={cn("px-4 py-5 flex items-center justify-between gap-3 border-b border-outline-variant/40", isCollapsed && "px-3 justify-center")}>
          <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden group focus:outline-none">
            <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary font-bold text-base shrink-0 shadow-xs group-hover:opacity-90 transition-opacity">
              A
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden whitespace-nowrap">
                <h1 className="font-headline text-lg font-bold text-primary tracking-tight leading-tight">ApplyWise</h1>
                <p className="font-label text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">AI Career Suite</p>
              </div>
            )}
          </Link>
          <button
            onClick={toggleSidebar}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="text-on-surface-variant hover:bg-surface-container-high p-1.5 rounded-lg transition-colors shrink-0"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <MaterialIcon
              name={isCollapsed ? "menu_open" : "menu_open"}
              className={cn("transition-transform duration-300", isCollapsed && "rotate-180")}
              size={20}
            />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-3 custom-scrollbar">
          <DesktopNavigation isCollapsed={isCollapsed} />
        </div>

        {/* Bottom CTA / Plan */}
        <div className="mt-auto border-t border-outline-variant/40">
          <AccountPlanCard isCollapsed={isCollapsed} />
          <div className={cn("p-3 pt-0", isCollapsed && "p-2")}>
            <Link
              href="/profile"
              className={cn(
                "nav-item-base text-xs font-semibold",
                isCollapsed ? "justify-center px-0" : "px-3"
              )}
            >
              <MaterialIcon name="account_circle" size={20} />
              {!isCollapsed && <span className="truncate">User Profile</span>}
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={cn(
          "flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out",
          isCollapsed ? "md:ml-[72px]" : "md:ml-[260px]"
        )}
      >
        {/* TopNavBar */}
        <header className="no-print sticky top-0 z-40 flex h-16 items-center justify-between border-b border-outline-variant bg-surface/85 px-4 lg:px-8 backdrop-blur-md shadow-2xs">
          {/* Left section / Mobile branding + Title */}
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="flex items-center gap-2 md:hidden">
              <div className="w-7 h-7 rounded-lg bg-primary-container flex items-center justify-center text-on-primary font-bold text-sm">
                A
              </div>
              <span className="font-headline font-bold text-primary text-base">ApplyWise</span>
            </Link>
            <h2 className="font-headline text-lg font-semibold text-on-surface hidden md:block tracking-tight">
              {getSectionTitle()}
            </h2>
          </div>

          {/* Center search */}
          <form onSubmit={handleSearchSubmit} className="hidden lg:flex items-center max-w-md w-full mx-6">
            <div className="relative w-full">
              <MaterialIcon
                name="search"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none"
                size={18}
              />
              <input
                type="text"
                placeholder="Search jobs, skills, companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-full py-1.5 pl-9 pr-4 text-xs text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:border-primary transition-all placeholder:text-outline"
              />
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <Link
              href="/coach"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors shadow-2xs"
            >
              <MaterialIcon name="auto_awesome" size={16} className="text-primary" />
              AI Shortcut
            </Link>

            <Link
              href="/jobs/new"
              className="btn-primary text-xs py-1.5 px-3.5 rounded-full"
            >
              <MaterialIcon name="add" size={16} />
              <span className="hidden sm:inline">New Application</span>
              <span className="sm:hidden">Apply</span>
            </Link>

            <button
              aria-label="Notifications"
              className="relative p-2 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors"
            >
              <MaterialIcon name="notifications" size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary ring-2 ring-surface" />
            </button>

            <div className="h-5 w-px bg-outline-variant hidden sm:block" />

            <AccountMenu />
          </div>
        </header>

        {/* Scrollable Canvas */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1400px] w-full mx-auto pb-24 md:pb-12">
          {children}
        </main>

        {/* Mobile Navigation */}
        <MobileNavigation />
      </div>
    </div>
  );
}

