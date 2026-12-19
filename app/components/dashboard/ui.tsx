import type * as React from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

const accents = {
    purple: {
        icon: "border-[#5c53fe]/25 bg-[#5c53fe]/15 text-[#a49eff]",
        glow: "from-[#5c53fe]/15",
    },
    pink: {
        icon: "border-[#dc02ce]/25 bg-[#dc02ce]/15 text-[#f472e6]",
        glow: "from-[#dc02ce]/15",
    },
    green: {
        icon: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
        glow: "from-emerald-400/10",
    },
    blue: {
        icon: "border-sky-400/25 bg-sky-400/10 text-sky-300",
        glow: "from-sky-400/10",
    },
} as const;

export function PageHeading({
    eyebrow,
    title,
    description,
    action,
}: {
    eyebrow?: string;
    title: string;
    description?: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                {eyebrow ? (
                    <p className="mb-1.5 font-inter text-[11px] font-semibold tracking-[0.14em] text-[#5c53fe] uppercase">
                        {eyebrow}
                    </p>
                ) : null}
                <h2 className="font-manrope text-xl font-semibold tracking-tight text-[#f4f4f5] sm:text-2xl">
                    {title}
                </h2>
                {description ? (
                    <p className="mt-1 max-w-2xl font-inter text-sm text-[#a1a4aa]">
                        {description}
                    </p>
                ) : null}
            </div>
            {action ? (
                <div className="flex shrink-0 items-center gap-2">{action}</div>
            ) : null}
        </div>
    );
}

export function StatCard({
    label,
    value,
    detail,
    trend,
    icon: Icon,
    accent = "purple",
}: {
    label: string;
    value: string;
    detail?: string;
    trend?: { value: string; direction: "up" | "down" };
    icon: LucideIcon;
    accent?: keyof typeof accents;
}) {
    const palette = accents[accent];

    return (
        <div className="group relative overflow-hidden rounded-xl border border-white/[0.07] bg-[#141416] p-4 transition-colors hover:border-white/[0.12]">
            <div
                className={cn(
                    "pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-gradient-to-br to-transparent blur-2xl",
                    palette.glow
                )}
            />
            <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="font-inter text-xs font-medium text-[#a1a4aa]">
                        {label}
                    </p>
                    <p className="mt-2 font-manrope text-2xl font-semibold tracking-tight text-[#f4f4f5]">
                        {value}
                    </p>
                </div>
                <span
                    className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg border",
                        palette.icon
                    )}
                >
                    <Icon className="size-[18px]" />
                </span>
            </div>
            <div className="relative mt-3 flex items-center gap-2">
                {trend ? (
                    <span
                        className={cn(
                            "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-inter text-[10px] font-semibold",
                            trend.direction === "up"
                                ? "bg-emerald-400/10 text-emerald-300"
                                : "bg-rose-400/10 text-rose-300"
                        )}
                    >
                        {trend.direction === "up" ? (
                            <ArrowUpRight className="size-3" />
                        ) : (
                            <ArrowDownRight className="size-3" />
                        )}
                        {trend.value}
                    </span>
                ) : null}
                {detail ? (
                    <span className="truncate font-inter text-[11px] text-[#7c7f87]">
                        {detail}
                    </span>
                ) : null}
            </div>
        </div>
    );
}

export function Panel({
    title,
    description,
    action,
    children,
    className,
    contentClassName,
}: {
    title: string;
    description?: string;
    action?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    contentClassName?: string;
}) {
    return (
        <section
            className={cn(
                "flex min-w-0 flex-col rounded-xl border border-white/[0.07] bg-[#141416]",
                className
            )}
        >
            <div className="flex items-start justify-between gap-4 px-5 pt-5">
                <div className="min-w-0">
                    <h3 className="font-inter text-sm font-semibold text-[#f4f4f5]">
                        {title}
                    </h3>
                    {description ? (
                        <p className="mt-0.5 font-inter text-xs text-[#7c7f87]">
                            {description}
                        </p>
                    ) : null}
                </div>
                {action ? <div className="shrink-0">{action}</div> : null}
            </div>
            <div className={cn("flex-1 p-5", contentClassName)}>{children}</div>
        </section>
    );
}

type Tone = "success" | "info" | "warning" | "danger" | "neutral";

const tones: Record<Tone, string> = {
    success: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    info: "border-[#5c53fe]/25 bg-[#5c53fe]/15 text-[#a49eff]",
    warning: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    danger: "border-rose-400/20 bg-rose-400/10 text-rose-300",
    neutral: "border-white/[0.08] bg-white/[0.04] text-[#a1a4aa]",
};

const statusTones: Record<string, Tone> = {
    active: "success",
    approved: "success",
    hired: "success",
    completed: "success",
    paid: "success",
    offer: "success",
    interview: "info",
    "in review": "info",
    screening: "info",
    new: "info",
    paused: "warning",
    pending: "warning",
    flagged: "danger",
    closed: "neutral",
    draft: "neutral",
    applied: "neutral",
    rejected: "danger",
    suspended: "danger",
    failed: "danger",
};

export function StatusPill({
    status,
    className,
}: {
    status: string;
    className?: string;
}) {
    const tone = statusTones[status.toLowerCase()] ?? "neutral";

    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-inter text-[10px] font-semibold whitespace-nowrap",
                tones[tone],
                className
            )}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {status}
        </span>
    );
}

export function InitialsAvatar({
    name,
    className,
}: {
    name: string;
    className?: string;
}) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#5c53fe,#dc02ce)] font-inter text-[11px] font-semibold text-white ring-1 ring-white/10",
                className
            )}
        >
            {name
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part.charAt(0).toUpperCase())
                .join("")}
        </span>
    );
}

export function ProgressBar({
    value,
    className,
    barClassName,
}: {
    value: number;
    className?: string;
    barClassName?: string;
}) {
    return (
        <div
            className={cn(
                "h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]",
                className
            )}
        >
            <div
                className={cn(
                    "h-full rounded-full bg-[linear-gradient(90deg,#5c53fe,#dc02ce)]",
                    barClassName
                )}
                style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
            />
        </div>
    );
}

export function TableShell({ children }: { children: React.ReactNode }) {
    return (
        <div className="w-full min-w-0 overflow-x-auto">
            <div className="min-w-[620px]">{children}</div>
        </div>
    );
}

export function TableHead({ children }: { children: React.ReactNode }) {
    return (
        <div className="grid items-center gap-3 border-b border-white/[0.06] bg-white/[0.015] px-5 py-2.5 font-inter text-[10px] font-semibold tracking-[0.08em] text-[#7c7f87] uppercase">
            {children}
        </div>
    );
}

export function TableRow({ children }: { children: React.ReactNode }) {
    return (
        <div className="grid items-center gap-3 border-b border-white/[0.05] px-5 py-3 font-inter text-xs text-[#d4d4d8] transition-colors last:border-b-0 hover:bg-white/[0.02]">
            {children}
        </div>
    );
}
