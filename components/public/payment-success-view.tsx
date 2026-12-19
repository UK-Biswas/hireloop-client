"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Check, ShieldCheck } from "lucide-react"

import logo from "@/app/images/logo.png"
import { useSession } from "@/lib/auth-client"

const navItems = [
  { label: "Browse Jobs", href: "/browse-jobs" },
  { label: "Company", href: "/#company" },
  { label: "Pricing", href: "/#pricing" },
]

export function PaymentSuccessView({
  sessionId,
  amount,
  jobTitle = "",
  jobCompany = "",
}: {
  sessionId: string
  amount: string
  jobTitle?: string
  jobCompany?: string
}) {
  const { data: session } = useSession()
  const role = session?.user?.role ?? "seeker"
  const dashboardHref = jobTitle
    ? `/dashboard/${role}/applications`
    : `/dashboard/${role}`

  const displaySessionId = sessionId
    ? `${sessionId.slice(0, 24)}...`
    : "cs_test_a1046jTBJCi0x9B..."

  const isApplication = Boolean(jobTitle)

  return (
    <div className="min-h-screen bg-[#08080a] font-inter text-white">
      <header className="px-5 pt-6 sm:px-10 xl:px-20">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-2 border border-white/10 bg-[#141418] md:h-[68px] md:flex-row md:items-stretch md:justify-between md:gap-0">
          <Link
            href="/"
            aria-label="HireLoop home"
            className="flex h-[44px] items-center px-4 md:my-3 md:px-0"
          >
            <Image
              src={logo}
              alt="HireLoop"
              width={154}
              height={44}
              priority
              className="h-11 w-auto"
            />
          </Link>

          <nav
            aria-label="Main navigation"
            className="flex h-[68px] items-center border border-white/10 bg-[#1a1a1f] px-4 md:px-6"
          >
            <div className="flex items-center gap-5 lg:gap-6">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="font-geist text-[15px] leading-[1.8] tracking-[-0.2px] text-[#ededef] transition-opacity hover:opacity-70 lg:text-base"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <span
              aria-hidden
              className="mx-4 h-6 w-px bg-[#a8a8a8]/40 lg:mx-6"
            />

            <div className="flex items-center gap-2 md:gap-4">
              <Link
                href="/sign-in"
                className="inline-flex h-[38px] items-center justify-center rounded-[4px] bg-white px-3 font-inter text-base leading-[1.45] font-semibold whitespace-nowrap text-[#645bff] sm:px-4"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-[38px] items-center justify-center rounded-[4px] bg-[#5c53fe] px-3 font-instrument text-base leading-[1.45] font-medium whitespace-nowrap text-[#ededef] sm:px-4 md:h-[52px] lg:px-6 lg:text-lg"
              >
                Get Started
              </Link>
            </div>
          </nav>
        </div>
      </header>

      <main className="relative flex justify-center overflow-hidden px-5 pt-12 pb-20 sm:px-10 md:pt-[76px] xl:px-20">
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1e3a8a]/10 blur-[110px]"
        />

        <section
          aria-labelledby="success-heading"
          className="relative w-full max-w-[512px] rounded-3xl border border-white/10 bg-[#141418] px-6 pt-10 pb-10 text-center shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] sm:px-[41px] sm:pt-[41px] sm:pb-[45px]"
        >
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#10b981]/20">
            <Check className="size-8 text-[#10b981]" strokeWidth={4} />
          </div>

          <div className="mt-[12.5px] flex justify-center">
            <span className="inline-flex h-5 items-center rounded-[4px] border border-[#3b82f6]/20 bg-[#3b82f6]/10 px-[10px] text-[11px] leading-[14px] font-medium tracking-[4px] text-[#60a5fa] uppercase">
              {isApplication ? "Payment successful" : "Upgrade successful"}
            </span>
          </div>

          <h1
            id="success-heading"
            className="mt-4 text-[22px] leading-7 font-semibold tracking-[-1.8px] text-[#ededef]"
          >
            {isApplication
              ? "Application submitted"
              : "Welcome to Hireloop Pro"}
          </h1>

          <div className="mt-5 space-y-4 text-[#9ca3af]">
            <p className="text-base leading-[26px]">
              Your payment of ${amount} was received perfectly.
            </p>
            <p className="text-base leading-[26px]">
              {isApplication ? (
                <>
                  Your application for{" "}
                  <span className="font-semibold text-[#ededef]">
                    {jobTitle}
                  </span>
                  {jobCompany ? (
                    <>
                      {" "}
                      at{" "}
                      <span className="font-semibold text-[#ededef]">
                        {jobCompany}
                      </span>
                    </>
                  ) : null}{" "}
                  has been sent to the hiring team.
                </>
              ) : (
                <>
                  All advanced premium recruiting modules are unlocked on your
                  account. You may need to re-authenticate to see the effect.
                </>
              )}
            </p>
          </div>

          <div className="mt-5 flex min-h-[57px] items-center justify-between gap-3 rounded-xl border border-[#1f2937] bg-black/30 px-4 py-4 text-left">
            <div className="flex min-w-0 items-center gap-3">
              <ShieldCheck
                aria-hidden
                className="size-5 shrink-0 text-[#6b7280]"
                strokeWidth={1.7}
              />
              <span className="font-inter text-[13px] leading-5 font-medium tracking-[-0.5px] text-[#a0a0ab]">
                Session ID Verified
              </span>
            </div>
            <span className="truncate rounded bg-[#1f2937] px-2 py-1 font-mono text-[11px] leading-[15px] text-[#9ca3af]">
              {displaySessionId}
            </span>
          </div>

          <Link
            href={dashboardHref}
            className="mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm leading-5 font-semibold tracking-[-0.5px] text-black transition-colors hover:bg-white/90"
          >
            {isApplication
              ? "View my applications"
              : "Go to Workspace Dashboard"}
            <ArrowRight aria-hidden className="size-5" strokeWidth={1.7} />
          </Link>
        </section>
      </main>
    </div>
  )
}
