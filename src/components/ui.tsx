import type {ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes} from "react";
import {cn} from "@/lib/utils";

export function MaterialIcon({
  name,
  className,
  fill = false,
  size = 20,
}: {
  name: string;
  className?: string;
  fill?: boolean;
  size?: number;
}) {
  return (
    <span
      className={cn("material-symbols-outlined shrink-0 select-none", fill && "fill-1", className)}
      style={{
        fontSize: `${size}px`,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}

export function Button({
  className,
  children,
  variant = "primary",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-label-md font-semibold transition-all duration-150 active:scale-98 disabled:pointer-events-none disabled:opacity-50",
        size === "sm" && "px-3 py-1.5 text-xs rounded-lg",
        size === "md" && "px-5 py-2.5 text-sm",
        size === "lg" && "px-6 py-3 text-base",
        variant === "primary" &&
          "bg-primary-container text-on-primary border border-primary-fixed-dim shadow-sm hover:opacity-90 hover:-translate-y-px",
        variant === "secondary" &&
          "bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-high shadow-xs",
        variant === "ghost" && "text-primary hover:bg-primary-fixed-dim/10",
        variant === "danger" && "bg-error text-on-error hover:opacity-90 shadow-sm",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
  dot = false,
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "error" | "primary" | "secondary";
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        tone === "neutral" && "bg-surface-container-high text-on-surface-variant",
        tone === "success" && "bg-tertiary-container/10 text-tertiary-container border border-tertiary-container/20",
        tone === "warning" && "bg-amber-500/10 text-amber-600 border border-amber-500/20",
        tone === "error" && "bg-error-container/40 text-on-error-container border border-error-container/60",
        tone === "primary" && "bg-primary-fixed-dim/20 text-primary border border-primary/20",
        tone === "secondary" && "bg-secondary-container/50 text-on-secondary-container",
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            tone === "success" && "bg-tertiary-container",
            tone === "warning" && "bg-amber-500",
            tone === "error" && "bg-error",
            tone === "primary" && "bg-primary",
            tone === "neutral" && "bg-outline"
          )}
        />
      )}
      {children}
    </span>
  );
}

export function GlassCard({className, children, ...props}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "glass-card bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-xs transition-shadow duration-200 hover:shadow-md",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Panel({className, ...props}: HTMLAttributes<HTMLDivElement>) {
  return <GlassCard className={className} {...props} />;
}

export function ScoreRadial({
  score,
  size = 96,
  strokeWidth = 4,
  label = "Good",
  color = "#006e4b",
  trackColor = "rgba(0, 110, 75, 0.15)",
  className,
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  color?: string;
  trackColor?: string;
  className?: string;
}) {
  const radius = 15.9155;
  const strokeDasharray = `${Math.min(100, Math.max(0, score))}, 100`;

  return (
    <div className={cn("relative flex items-center justify-center shrink-0", className)} style={{width: size, height: size}}>
      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
        <path
          className="circle-bg"
          d={`M18 2.0845 a ${radius} ${radius} 0 0 1 0 31.831 a ${radius} ${radius} 0 0 1 0 -31.831`}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <path
          className="circle"
          d={`M18 2.0845 a ${radius} ${radius} 0 0 1 0 31.831 a ${radius} ${radius} 0 0 1 0 -31.831`}
          fill="none"
          stroke={color}
          strokeDasharray={strokeDasharray}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-headline font-bold text-lg leading-none" style={{color}}>
          {score}
        </span>
        {label && <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mt-0.5">{label}</span>}
      </div>
    </div>
  );
}

export function Progress({
  value,
  max = 100,
  className,
  color = "bg-primary",
}: {
  value: number;
  max?: number;
  className?: string;
  color?: string;
}) {
  const normalized = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-surface-container-high", className)}
    >
      <div className={cn("h-full rounded-full transition-all duration-500", color)} style={{width: `${normalized}%`}} />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="font-label text-xs font-bold text-primary uppercase tracking-wider">{eyebrow}</p>}
        <h1 className="font-headline text-2xl font-bold tracking-tight text-on-surface md:text-3xl lg:text-4xl">{title}</h1>
        {description && <p className="font-body mt-1.5 max-w-2xl text-sm leading-relaxed text-on-surface-variant">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

export function Input({className, ...props}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("input-base", className)} {...props} />;
}

export function Textarea({className, ...props}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn("input-base resize-none", className)} {...props} />;
}

export function Select({className, children, ...props}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn("input-base appearance-none pr-10 cursor-pointer", className)} {...props}>
        {children}
      </select>
      <MaterialIcon
        name="expand_more"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-outline"
        size={20}
      />
    </div>
  );
}

