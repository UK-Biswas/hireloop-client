"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Check,
    Crown,
    RefreshCw,
    ShieldCheck,
    Sparkles,
    X,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { secondaryButtonClass } from "./page-kit";
import { PageHeading } from "./ui";

export type SubscriptionUsage = {
    isPremium: boolean;
    used: number;
    limit: number;
    remaining?: number | null;
};

type PlanFeature = {
    label: string;
    included: boolean;
};

const PRICE_USD = 20;

const planContent = {
    seeker: {
        description:
            "Unlock unlimited job applications, priority placement and early access to new roles.",
        unit: "applications",
        freeFeatures: [
            { label: "Up to 2 job applications", included: true },
            { label: "Save unlimited jobs", included: true },
            { label: "Standard profile visibility", included: true },
            { label: "Basic job alerts", included: true },
            { label: "Unlimited job applications", included: false },
            { label: "Priority profile placement", included: false },
            { label: "Early access to new roles", included: false },
        ] as PlanFeature[],
        premiumFeatures: [
            "Unlimited job applications",
            "Save unlimited jobs",
            "Priority profile placement",
            "See who viewed your profile",
            "Early access to new roles",
            "Everything in the Free plan",
        ],
    },
    recruiter: {
        description:
            "Unlock unlimited job postings, priority listing placement and advanced hiring insights.",
        unit: "job posts",
        freeFeatures: [
            { label: "Up to 3 job postings", included: true },
            { label: "Manage applicants", included: true },
            { label: "Standard listing visibility", included: true },
            { label: "Basic company profile", included: true },
            { label: "Unlimited job postings", included: false },
            { label: "Priority listing placement", included: false },
            { label: "Advanced applicant insights", included: false },
        ] as PlanFeature[],
        premiumFeatures: [
            "Unlimited job postings",
            "Priority listing placement",
            "Advanced applicant insights",
            "Premium recruiter badge",
            "Everything in the Free plan",
        ],
    },
} as const;

function formatBdt(value: number) {
    return `৳${value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export function SubscriptionPage({
    mode,
    usage = null,
    isSignedIn = false,
    bdtRate = 125,
}: {
    mode: "seeker" | "recruiter";
    usage?: SubscriptionUsage | null;
    isSignedIn?: boolean;
    bdtRate?: number;
}) {
    const router = useRouter();
    const [isRefreshing, setIsRefreshing] = React.useState(false);

    const content = planContent[mode];
    const isPremium = Boolean(usage?.isPremium);
    const premiumPriceBdt = Math.round(PRICE_USD * bdtRate * 100) / 100;
    const remaining = usage?.remaining ?? null;
    const backHref =
        mode === "recruiter"
            ? "/dashboard/recruiter/settings"
            : "/dashboard/seeker/settings";

    function handleRefresh() {
        if (isRefreshing) {
            return;
        }

        setIsRefreshing(true);
        router.refresh();
        window.setTimeout(() => setIsRefreshing(false), 800);
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Subscription"
                title="Grow with Premium"
                description={content.description}
                action={
                    <button
                        type="button"
                        onClick={handleRefresh}
                        className={secondaryButtonClass}
                    >
                        <RefreshCw
                            className={cn(
                                "size-3.5",
                                isRefreshing && "animate-spin"
                            )}
                        />
                        Refresh
                    </button>
                }
            />

            <div className="grid items-start gap-6 lg:grid-cols-2">
                {/* Free plan */}
                <section className="rounded-2xl border border-white/[0.08] bg-[#141416] p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="font-inter text-[10px] font-semibold tracking-[0.16em] text-[#a1a4aa] uppercase">
                                Free plan
                            </p>
                            <p className="mt-2 font-manrope text-4xl font-semibold tracking-tight text-[#f4f4f5]">
                                ৳0
                            </p>
                            <p className="mt-1 font-inter text-xs text-[#7c7f87]">
                                forever
                            </p>
                        </div>
                        <span className="rounded-full border border-white/[0.1] bg-white/[0.03] px-2.5 py-1 font-inter text-[10px] font-semibold text-[#a1a4aa]">
                            Included
                        </span>
                    </div>

                    <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#0f0f11] px-4 py-3">
                        <p className="font-inter text-[11px] font-semibold text-[#d4d4d8]">
                            {isPremium
                                ? "Your account is on Premium"
                                : isSignedIn && usage
                                  ? `${usage.used} of ${usage.limit} free ${content.unit} used`
                                  : "Standard free plan limits apply"}
                        </p>
                        <p className="mt-1 font-inter text-[10px] text-[#7c7f87]">
                            {isPremium
                                ? "Free limits no longer restrict your account."
                                : remaining !== null
                                  ? `${remaining} ${content.unit} left on the free plan.`
                                  : "Sign in to see your free plan usage."}
                        </p>
                    </div>

                    <ul className="mt-6 space-y-3">
                        {content.freeFeatures.map((feature) => (
                            <li
                                key={feature.label}
                                className={cn(
                                    "flex items-center gap-3 font-inter text-[13px]",
                                    feature.included
                                        ? "text-[#d4d4d8]"
                                        : "text-[#6f7279] line-through"
                                )}
                            >
                                <span
                                    className={cn(
                                        "flex size-5 shrink-0 items-center justify-center rounded-full",
                                        feature.included
                                            ? "bg-emerald-400/10 text-emerald-300"
                                            : "bg-white/[0.04] text-[#6f7279]"
                                    )}
                                >
                                    {feature.included ? (
                                        <Check
                                            className="size-3"
                                            strokeWidth={3}
                                        />
                                    ) : (
                                        <X
                                            className="size-3"
                                            strokeWidth={3}
                                        />
                                    )}
                                </span>
                                {feature.label}
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Premium plan */}
                <section className="relative overflow-hidden rounded-2xl border border-[#dc02ce]/30 bg-[linear-gradient(145deg,#1c151d,#141416_55%,#17131f)] p-5 sm:p-6">
                    <div className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full bg-[#dc02ce]/15 blur-3xl" />

                    <div className="relative flex items-start justify-between gap-4">
                        <div>
                            <p className="inline-flex items-center gap-1.5 font-inter text-[10px] font-semibold tracking-[0.16em] text-[#f0a6ef] uppercase">
                                <Sparkles className="size-3.5" />
                                Premium plan
                            </p>
                            <p className="mt-2 flex items-baseline gap-2 font-manrope text-4xl font-semibold tracking-tight text-[#f4f4f5]">
                                {formatBdt(premiumPriceBdt)}
                            </p>
                            <p className="mt-1 font-inter text-xs text-[#a1a4aa]">
                                one-time ·{" "}
                                <span className="text-[#7c7f87]">
                                    ${PRICE_USD.toFixed(2)} via Stripe
                                </span>
                            </p>
                        </div>
                        {isPremium ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/15 px-2.5 py-1 font-inter text-[10px] font-semibold text-amber-300">
                                <Crown className="size-3" />
                                Active
                            </span>
                        ) : (
                            <span className="rounded-full border border-[#dc02ce]/30 bg-[#dc02ce]/10 px-2.5 py-1 font-inter text-[10px] font-semibold text-[#f0a6ef]">
                                Upgrade
                            </span>
                        )}
                    </div>

                    <div
                        className={cn(
                            "relative mt-5 flex items-start gap-3 rounded-xl border px-4 py-3",
                            isPremium
                                ? "border-emerald-400/25 bg-emerald-400/[0.08]"
                                : "border-[#dc02ce]/20 bg-[#dc02ce]/[0.07]"
                        )}
                    >
                        <span
                            className={cn(
                                "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                                isPremium
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-[#dc02ce]/15 text-[#f0a6ef]"
                            )}
                        >
                            {isPremium ? (
                                <ShieldCheck className="size-3.5" />
                            ) : (
                                <Sparkles className="size-3" />
                            )}
                        </span>
                        <div className="min-w-0">
                            <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                {isPremium
                                    ? "Your Premium plan is active"
                                    : "Premium is locked"}
                            </p>
                            <p className="mt-1 font-inter text-[10px] leading-relaxed text-[#a1a4aa]">
                                {isPremium
                                    ? "Lifetime access is enabled on your account. No renewal needed."
                                    : mode === "recruiter" && usage && !usage.isPremium
                                      ? `You have used ${usage.used} of ${usage.limit} free job posts.`
                                      : mode === "seeker" && usage && !usage.isPremium
                                        ? `You have used ${usage.used} of ${usage.limit} free applications.`
                                        : "Cancel any time before checkout. Secure payments by Stripe."}
                            </p>
                        </div>
                    </div>

                    <ul className="relative mt-6 space-y-3">
                        {content.premiumFeatures.map((feature) => (
                            <li
                                key={feature}
                                className="flex items-center gap-3 font-inter text-[13px] text-[#d4d4d8]"
                            >
                                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
                                    <Check
                                        className="size-3"
                                        strokeWidth={3}
                                    />
                                </span>
                                {feature}
                            </li>
                        ))}
                    </ul>

                    <div className="relative mt-7">
                        {!isSignedIn ? (
                            <Link
                                href="/sign-in"
                                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#dc02ce] font-manrope text-sm font-semibold text-white transition-colors hover:bg-[#ef2ae0]"
                            >
                                <Crown className="size-4" />
                                Sign in to upgrade
                            </Link>
                        ) : isPremium ? (
                            <div className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-emerald-400/25 bg-emerald-400/10 font-manrope text-sm font-semibold text-emerald-300">
                                <Check className="size-4" strokeWidth={3} />
                                Premium is active
                            </div>
                        ) : (
                            <form
                                action="/api/premium_sessions"
                                method="post"
                            >
                                <input
                                    type="hidden"
                                    name="mode"
                                    value={mode}
                                />
                                <button
                                    type="submit"
                                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#dc02ce] font-manrope text-sm font-semibold text-white transition-colors hover:bg-[#ef2ae0]"
                                >
                                    <Crown className="size-4" />
                                    Upgrade to Premium
                                </button>
                            </form>
                        )}

                        <p className="mt-3 flex items-center justify-center gap-1.5 font-inter text-[10px] text-[#7c7f87]">
                            <ShieldCheck className="size-3.5" />
                            Secure checkout powered by Stripe
                        </p>

                        {mode === "seeker" ? (
                            <Link
                                href="/dashboard/seeker/billing"
                                className="mt-2 block text-center font-inter text-[10px] text-[#7c7f87] underline-offset-2 transition-colors hover:text-[#d4d4d8] hover:underline"
                            >
                                View billing &amp; invoices
                            </Link>
                        ) : (
                            <Link
                                href={backHref}
                                className="mt-2 block text-center font-inter text-[10px] text-[#7c7f87] underline-offset-2 transition-colors hover:text-[#d4d4d8] hover:underline"
                            >
                                Back to settings
                            </Link>
                        )}
                    </div>
                </section>
            </div>

            <p className="text-center font-inter text-[11px] text-[#7c7f87]">
                Premium is a one-time purchase that unlocks unlimited access on
                your HireLoop account.
            </p>
        </div>
    );
}
