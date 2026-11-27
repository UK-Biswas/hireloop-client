"use client";

import * as React from "react";
import { ChevronDown, Search, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export const inputClass =
    "h-9 w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 font-inter text-xs text-[#f4f4f5] outline-none transition-colors placeholder:text-[#7c7f87] focus:border-[#5c53fe]/60 focus:ring-2 focus:ring-[#5c53fe]/20";

export const textareaClass =
    "min-h-24 w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 font-inter text-xs text-[#f4f4f5] outline-none transition-colors placeholder:text-[#7c7f87] focus:border-[#5c53fe]/60 focus:ring-2 focus:ring-[#5c53fe]/20";

export const primaryButtonClass =
    "inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#5c53fe] px-3.5 font-inter text-xs font-semibold text-white shadow-[0_8px_24px_-10px_#5c53fe] transition-colors hover:bg-[#6d65ff] disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
    "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 font-inter text-xs font-semibold text-[#d4d4d8] transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50";

export const subtleButtonClass =
    "inline-flex h-7 items-center justify-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.02] px-2 font-inter text-[10px] font-semibold text-[#a1a4aa] transition-colors hover:bg-white/[0.06] hover:text-white";

export function SearchField({
    value,
    onChange,
    placeholder = "Search...",
    className,
    label = "Search",
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    label?: string;
}) {
    return (
        <label className={cn("relative block w-full sm:max-w-xs", className)}>
            <span className="sr-only">{label}</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#7c7f87]" />
            <input
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                className={cn(inputClass, "pl-8")}
            />
        </label>
    );
}

export function FilterSelect({
    value,
    onChange,
    options,
    label,
    className,
}: {
    value: string;
    onChange: (value: string) => void;
    options: Array<{ value: string; label: string }>;
    label: string;
    className?: string;
}) {
    return (
        <label className={cn("relative block", className)}>
            <span className="sr-only">{label}</span>
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={cn(
                    inputClass,
                    "appearance-none pr-8",
                    className
                )}
            >
                {options.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                        className="bg-[#141416]"
                    >
                        {option.label}
                    </option>
                ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#7c7f87]" />
        </label>
    );
}

export function FilterTabs({
    value,
    onChange,
    options,
}: {
    value: string;
    onChange: (value: string) => void;
    options: Array<{ value: string; label: string; count?: number }>;
}) {
    return (
        <div className="flex flex-wrap items-center gap-1.5">
            {options.map((option) => {
                const isActive = value === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        className={cn(
                            "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 font-inter text-[11px] font-semibold transition-colors",
                            isActive
                                ? "border-[#5c53fe]/40 bg-[#5c53fe]/15 text-[#c7c3ff]"
                                : "border-white/[0.07] bg-white/[0.02] text-[#a1a4aa] hover:bg-white/[0.05] hover:text-white"
                        )}
                    >
                        {option.label}
                        {typeof option.count === "number" ? (
                            <span
                                className={cn(
                                    "rounded-full px-1.5 py-px text-[9px]",
                                    isActive
                                        ? "bg-[#5c53fe]/25 text-[#dcdaff]"
                                        : "bg-white/[0.06] text-[#7c7f87]"
                                )}
                            >
                                {option.count}
                            </span>
                        ) : null}
                    </button>
                );
            })}
        </div>
    );
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-white/[0.08] px-6 py-12 text-center">
            <span className="flex size-10 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-[#a49eff]">
                <Icon className="size-4" />
            </span>
            <p className="mt-3 font-inter text-sm font-semibold text-[#f4f4f5]">
                {title}
            </p>
            <p className="mt-1 max-w-sm font-inter text-xs text-[#7c7f87]">
                {description}
            </p>
            {action ? <div className="mt-4">{action}</div> : null}
        </div>
    );
}

export function Field({
    label,
    hint,
    htmlFor,
    children,
    className,
}: {
    label: string;
    hint?: string;
    htmlFor?: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("space-y-1.5", className)}>
            <label
                htmlFor={htmlFor}
                className="block font-inter text-[11px] font-semibold text-[#d4d4d8]"
            >
                {label}
            </label>
            {children}
            {hint ? (
                <p className="font-inter text-[10px] text-[#7c7f87]">{hint}</p>
            ) : null}
        </div>
    );
}

export function ToggleRow({
    label,
    description,
    checked,
    onChange,
}: {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.05] py-3 last:border-b-0">
            <div className="min-w-0">
                <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                    {label}
                </p>
                {description ? (
                    <p className="mt-0.5 font-inter text-[11px] text-[#7c7f87]">
                        {description}
                    </p>
                ) : null}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                onClick={() => onChange(!checked)}
                className={cn(
                    "relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition-colors",
                    checked
                        ? "border-[#5c53fe]/50 bg-[#5c53fe]"
                        : "border-white/[0.1] bg-white/[0.06]"
                )}
            >
                <span
                    className={cn(
                        "absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full bg-white transition-all",
                        checked ? "left-[18px]" : "left-[3px]"
                    )}
                />
            </button>
        </div>
    );
}

export function Toast({ message }: { message: string | null }) {
    if (!message) {
        return null;
    }

    return (
        <p
            role="status"
            className="rounded-lg border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-2 font-inter text-[11px] font-medium text-emerald-300"
        >
            {message}
        </p>
    );
}
