"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {cn} from "@/lib/utils";
import {MaterialIcon} from "@/components/ui";

export interface NavItem {
  icon: string;
  label: string;
  href: string;
}

export const navItems: NavItem[] = [
  {icon: "dashboard", label: "Dashboard", href: "/dashboard"},
  {icon: "person", label: "Profile", href: "/profile"},
  {icon: "description", label: "My Resumes", href: "/resumes"},
  {icon: "auto_awesome", label: "Studio", href: "/studio"},
  {icon: "travel_explore", label: "Matcher", href: "/jobs/new"},
  {icon: "assignment", label: "Applications", href: "/applications"},
  {icon: "psychology", label: "Coach", href: "/coach"},
  {icon: "video_chat", label: "Interview Prep", href: "/interview"},
  {icon: "grid_view", label: "Templates", href: "/templates"},
  {icon: "settings", label: "Settings", href: "/settings"},
];

function isNavActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  if (href === "/jobs/new") return pathname.startsWith("/jobs");
  if (href === "/interview") return pathname.startsWith("/interview");
  if (href === "/templates") return pathname.startsWith("/templates");
  if (href === "/studio") return pathname.startsWith("/studio");
  return pathname.startsWith(href);
}

export function DesktopNavigation({isCollapsed = false}: {isCollapsed?: boolean}) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-1 overflow-y-auto px-2 custom-scrollbar" aria-label="Main navigation">
      {navItems.map((item) => {
        const active = isNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            title={isCollapsed ? item.label : undefined}
            className={cn(
              "nav-item-base group relative",
              isCollapsed && "justify-center px-0 py-2.5",
              active && "nav-item-active"
            )}
          >
            <MaterialIcon
              name={item.icon}
              size={20}
              fill={active}
              className={cn(
                "transition-colors group-hover:text-primary",
                active ? "text-primary" : "text-on-surface-variant"
              )}
            />
            {!isCollapsed && (
              <span className="truncate whitespace-nowrap text-sm font-medium tracking-tight">
                {item.label}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNavigation() {
  const pathname = usePathname();

  const mobileNav = [
    {icon: "dashboard", label: "Dashboard", href: "/dashboard"},
    {icon: "travel_explore", label: "Matcher", href: "/jobs/new"},
    {icon: "assignment", label: "Apps", href: "/applications"},
    {icon: "psychology", label: "Coach", href: "/coach"},
    {icon: "person", label: "Profile", href: "/profile"},
  ];

  return (
    <nav
      className="no-print fixed inset-x-0 bottom-0 z-50 flex h-16 items-center justify-around border-t border-outline-variant bg-surface/95 px-2 backdrop-blur-md md:hidden"
      aria-label="Mobile navigation"
    >
      {mobileNav.map((item) => {
        const active = isNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 px-3 text-[11px] font-semibold transition-colors",
              active ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
            )}
          >
            <MaterialIcon name={item.icon} size={22} fill={active} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

