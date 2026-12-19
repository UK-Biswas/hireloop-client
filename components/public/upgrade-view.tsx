"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight, Check, Crown, ShieldCheck } from "lucide-react"

import { PublicHeader } from "./public-header"

export type PremiumUsage = {
  isPremium: boolean
  used: number
  limit: number
}

export type UpgradeMode = "seeker" | "recruiter"

const benefits: Record<UpgradeMode, string[]> = {
  seeker: [
    "Unlimited job applications",
    "Priority application review",
    "Access to every premium role",
    "Premium profile badge",
  ],
  recruiter: [
    "Unlimited job postings",
    "Priority listing placement",
    "Advanced applicant insights",
    "Premium recruiter badge",
  ],
}

export function UpgradeView({
  usage,
  isSignedIn,
  canceled = false,
  error = "",
  mode = "seeker",
}: {
  usage: PremiumUsage | null
  isSignedIn: boolean
  canceled?: boolean
  error?: string
  mode?: UpgradeMode
}) {
  const isRecruiter = mode === "recruiter"
  const backHref = isRecruiter ? "/dashboard/recruiter/jobs" : "/browse-jobs"
  const backLabel = isRecruiter ? "Back to dashboard" : "Back to jobs"

  return (
    <div className="min-h-svh bg-[#08080a] text-white">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[980px] px-5 py-10 sm:px-8 sm:py-14">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 font-inter text-xs font-medium text-[#a1a4aa] transition-colors hover:text-white"
        >
          <ArrowLeft className="size-4" />
          {backLabel}
        </Link>

        <div className="mt-6 grid items-start gap-8 md:grid-cols-[1fr_380px]">
          <section>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#dc02ce]/15 px-3 py-1 font-inter text-[10px] font-semibold tracking-[0.14em] text-[#f0a6ef] uppercase">
              <Crown className="size-3.5" />
              HireLoop Premium
            </span>

            <h1 className="mt-4 font-manrope text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
              {isRecruiter
                ? "Keep hiring without limits"
                : "Keep applying without limits"}
            </h1>

            <p className="mt-3 max-w-xl font-inter text-sm leading-6 text-[#8a8d94]">
              {isRecruiter
                ? "Free recruiter accounts can publish three job posts. Premium unlocks unlimited postings so you can keep building your team."
                : "Free accounts include two applications. Premium unlocks unlimited applications, so you can go after every role that fits."}
            </p>

            <ul className="mt-6 space-y-3">
              {benefits[mode].map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-center gap-3 font-inter text-[13px] text-[#c7c9ce]"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>

            {usage ? (
              <div className="mt-8 rounded-xl border border-white/10 bg-[#111114] p-4">
                <p className="font-inter text-[10px] tracking-[0.1em] text-[#7c7f87] uppercase">
                  Your free plan
                </p>
                <p className="mt-1 font-manrope text-sm font-semibold text-white">
                  {usage.isPremium
                    ? isRecruiter
                      ? "Premium is active — unlimited job postings"
                      : "Premium is active — unlimited applications"
                    : isRecruiter
                      ? `${usage.used} of ${usage.limit} free job posts used`
                      : `${usage.used} of ${usage.limit} free applications used`}
                </p>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111114] p-5 sm:p-6">
            {!isSignedIn ? (
              <>
                <h2 className="font-manrope text-lg font-semibold text-white">
                  Sign in to upgrade
                </h2>
                <p className="mt-2 font-inter text-[12.5px] leading-6 text-[#8a8d94]">
                  Premium is linked to your HireLoop account.
                </p>
                <Link
                  href="/sign-in"
                  className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white font-manrope text-sm font-semibold text-[#0b0b0d] transition-colors hover:bg-[#e9e9ee]"
                >
                  Sign in
                  <ArrowRight className="size-4" />
                </Link>
              </>
            ) : usage?.isPremium ? (
              <>
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
                  <Check className="size-5" strokeWidth={3} />
                </span>
                <h2 className="mt-4 font-manrope text-lg font-semibold text-white">
                  You are Premium
                </h2>
                <p className="mt-2 font-inter text-[12.5px] leading-6 text-[#8a8d94]">
                  {isRecruiter
                    ? "You can now publish unlimited job posts. Good luck with your search for talent!"
                    : "You have unlimited applications. Good luck with your search!"}
                </p>
                <Link
                  href={backHref}
                  className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white font-manrope text-sm font-semibold text-[#0b0b0d] transition-colors hover:bg-[#e9e9ee]"
                >
                  {isRecruiter ? "Go to dashboard" : "Browse jobs"}
                  <ArrowRight className="size-4" />
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-manrope text-lg font-semibold text-white">
                    Premium
                  </h2>
                  <span className="rounded-full border border-white/10 px-2.5 py-1 font-inter text-[10px] tracking-[0.08em] text-[#a1a4aa] uppercase">
                    One-time
                  </span>
                </div>

                <p className="mt-2 font-inter text-[12.5px] leading-6 text-[#8a8d94]">
                  The exact price and currency are shown on the secure Stripe
                  checkout page before you pay.
                </p>

                {canceled ? (
                  <p className="mt-4 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-2 font-inter text-[11px] leading-5 text-amber-200">
                    Checkout was canceled. You can try again any time.
                  </p>
                ) : null}

                {error ? (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-[#ff7a8a]/30 bg-[#ff7a8a]/10 px-3 py-2 font-inter text-[11px] leading-5 text-[#ffb3bc]"
                  >
                    {error}
                  </p>
                ) : null}

                <form action="/api/premium_sessions" method="post">
                  <input type="hidden" name="mode" value={mode} />
                  <button
                    type="submit"
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#5c53fe] font-manrope text-sm font-semibold text-white transition-colors hover:bg-[#6d65ff]"
                  >
                    <Crown className="size-4" />
                    Upgrade to Premium
                  </button>
                </form>

                <p className="mt-3 flex items-center justify-center gap-1.5 font-inter text-[10px] text-[#7c7f87]">
                  <ShieldCheck className="size-3.5" />
                  Secure checkout powered by Stripe
                </p>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
