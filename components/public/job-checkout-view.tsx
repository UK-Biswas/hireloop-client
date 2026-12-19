"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Crown,
  FileText,
  Loader2,
  MapPin,
  ShieldCheck,
  Upload,
  Wallet,
} from "lucide-react"

import {
  FREE_APPLICATION_LIMIT,
  submitApplication,
  type ApplicationUsage,
} from "@/lib/applications-api"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

import { CompanyLogo } from "./company-logo"
import { PublicHeader } from "./public-header"

export type CheckoutJob = {
  id: string
  title: string
  company: string
  location: string
  type: string
  workMode: string
  salary: string
}

function locationLabel(job: CheckoutJob) {
  return [job.location, job.workMode].filter(Boolean).join(" · ")
}

export function JobCheckoutView({
  job,
  usage = null,
  isSignedIn = false,
  applicantName = "",
  applicantEmail = "",
}: {
  job: CheckoutJob
  usage?: ApplicationUsage | null
  isSignedIn?: boolean
  applicantName?: string
  applicantEmail?: string
}) {
  const router = useRouter()
  const { data: session } = useSession()
  const [resumeName, setResumeName] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const userId = session?.user?.id ?? ""
  const displayName =
    applicantName ||
    session?.user?.name?.trim() ||
    session?.user?.email?.split("@")[0] ||
    ""
  const displayEmail = applicantEmail || session?.user?.email || ""
  const requiresPremium = Boolean(usage && !usage.canApply)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    if (!userId) {
      setError("Please sign in to submit your application.")
      return
    }

    setIsSubmitting(true)
    setError(null)

    const formData = new FormData(event.currentTarget)

    try {
      const result = await submitApplication({
        userId,
        jobId: job.id,
        jobTitle: job.title,
        jobCompany: job.company,
        applicantName:
          String(formData.get("name") ?? "").trim() || displayName,
        email: String(formData.get("email") ?? "").trim(),
        phone: String(formData.get("phone") ?? "").trim(),
        note: String(formData.get("note") ?? "").trim(),
        resumeName,
      })

      if (result.requiresPremium) {
        router.push("/upgrade?reason=application-limit")
        return
      }

      const remaining = result.usage?.isPremium
        ? "unlimited"
        : String(result.usage?.remaining ?? 0)

      router.push(
        `/checkout/application-success?job_id=${encodeURIComponent(
          job.id
        )}&remaining=${encodeURIComponent(remaining)}`
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit the application. Please try again."
      )
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-svh bg-[#08080a] text-white">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[1152px] px-5 py-8 sm:px-8 sm:py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-inter text-[11px] font-semibold tracking-[0.16em] text-[#8f88ff] uppercase">
              Apply for this role
            </p>
            <h1 className="mt-2 font-manrope text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
              Review &amp; apply
            </h1>
            <p className="mt-2 max-w-xl font-inter text-sm leading-6 text-[#8a8d94]">
              Check the role details, add your contact information and submit
              your application.
            </p>
          </div>

          <Link
            href={`/browse-jobs/${encodeURIComponent(job.id)}`}
            className="inline-flex items-center gap-2 self-start font-inter text-xs font-medium text-[#a1a4aa] transition-colors hover:text-white sm:self-auto"
          >
            <ArrowLeft className="size-4" />
            Back to job
          </Link>
        </div>

        {usage ? (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-inter text-[11px] font-semibold",
                usage.isPremium
                  ? "bg-[#dc02ce]/15 text-[#f0a6ef]"
                  : usage.canApply
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "bg-amber-400/10 text-amber-300"
              )}
            >
              <Crown className="size-3.5" />
              {usage.isPremium
                ? "Premium · unlimited applications"
                : usage.canApply
                  ? `${usage.remaining} of ${usage.limit} free applications left`
                  : "Free application limit reached"}
            </span>
            {!usage.isPremium ? (
              <Link
                href="/upgrade"
                className="font-inter text-[11px] font-medium text-[#a49eff] transition-colors hover:text-white"
              >
                Go Premium →
              </Link>
            ) : null}
          </div>
        ) : null}

        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_460px]">
          <div className="flex min-w-0 flex-col gap-5">
            <section className="rounded-2xl border border-white/10 bg-[#111114] p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <CompanyLogo
                  company={job.company}
                  className="size-14 shrink-0 rounded-xl"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-manrope text-xl font-semibold tracking-[-0.01em] text-white sm:text-2xl">
                      {job.title}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 font-inter text-[10px] font-medium text-emerald-300">
                      <BadgeCheck className="size-3" />
                      Verified
                    </span>
                  </div>

                  <p className="mt-1 font-inter text-sm text-[#a1a4aa]">
                    {job.company}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <MetaChip icon={MapPin} label={locationLabel(job)} />
                    <MetaChip icon={Briefcase} label={job.type} />
                    <MetaChip
                      icon={Wallet}
                      label={job.salary || "Competitive salary"}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-3">
                <SummaryStat
                  label="Plan"
                  value={usage?.isPremium ? "Premium" : "Free"}
                />
                <SummaryStat
                  label="Applications left"
                  value={
                    usage?.isPremium
                      ? "Unlimited"
                      : String(usage?.remaining ?? FREE_APPLICATION_LIMIT)
                  }
                />
                <SummaryStat
                  label="Application fee"
                  value={usage?.isPremium ? "Included" : "Free"}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#111114] p-5 sm:p-6">
              <h3 className="font-manrope text-base font-semibold text-white">
                What happens next
              </h3>

              <ol className="mt-4 space-y-4">
                <NextStep
                  index="01"
                  title="Confirm your details"
                  description="Add the contact information the recruiter should use to reach you."
                />
                <NextStep
                  index="02"
                  title="Submit for free"
                  description="No card needed. Your first two applications are on us."
                />
                <NextStep
                  index="03"
                  title="Application submitted"
                  description="Your application is sent to the hiring team instantly."
                />
              </ol>
            </section>

            <div className="flex items-start gap-2.5 rounded-xl border border-[#5c53fe]/25 bg-[#5c53fe]/[0.07] px-4 py-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#a49eff]" />
              <p className="font-inter text-[12px] leading-5 text-[#b9b4ff]">
                No payment is required while you are on the free plan. After{" "}
                {FREE_APPLICATION_LIMIT} applications you can upgrade to Premium
                for unlimited applications.
              </p>
            </div>
          </div>

          {!isSignedIn ? (
            <SignInPanel jobId={job.id} />
          ) : requiresPremium ? (
            <PremiumGate usage={usage} />
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-white/10 bg-[#111114] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-manrope text-lg font-semibold text-white">
                  Your details
                </h2>
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 font-inter text-[10px] font-medium tracking-[0.08em] text-emerald-300 uppercase">
                  Free application
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <Field label="Full name" htmlFor="checkout-name">
                  <input
                    id="checkout-name"
                    name="name"
                    required
                    autoComplete="name"
                    defaultValue={displayName}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                </Field>

                <Field label="Email address" htmlFor="checkout-email">
                  <input
                    id="checkout-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    defaultValue={displayEmail}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </Field>

                <Field label="Phone number" htmlFor="checkout-phone">
                  <input
                    id="checkout-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+880 1XXX XXXXXX"
                    className={inputClass}
                  />
                </Field>

                <Field label="Resume" htmlFor="checkout-resume">
                  <label
                    htmlFor="checkout-resume"
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-white/15 bg-[#151518] px-4 py-3.5 transition-colors hover:border-white/25"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[#a49eff]">
                      {resumeName ? (
                        <FileText className="size-4" />
                      ) : (
                        <Upload className="size-4" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-inter text-[13px] font-medium text-white">
                        {resumeName || "Upload your resume"}
                      </span>
                      <span className="mt-0.5 block font-inter text-[11px] text-[#7c7f87]">
                        PDF or DOCX, up to 5 MB
                      </span>
                    </span>
                    <input
                      id="checkout-resume"
                      name="resume"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="sr-only"
                      onChange={(event) =>
                        setResumeName(event.target.files?.[0]?.name ?? "")
                      }
                    />
                  </label>
                </Field>

                <Field
                  label="Note to recruiter (optional)"
                  htmlFor="checkout-note"
                >
                  <textarea
                    id="checkout-note"
                    name="note"
                    rows={3}
                    placeholder="A short introduction or portfolio link…"
                    className={cn(inputClass, "h-auto resize-none py-3")}
                  />
                </Field>
              </div>

              {error ? (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-[#ff7a8a]/30 bg-[#ff7a8a]/10 px-3 py-2 font-inter text-[11px] leading-5 text-[#ffb3bc]"
                >
                  {error}
                </p>
              ) : null}

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between font-inter text-sm">
                  <span className="text-[#8a8d94]">Application fee</span>
                  <span className="font-semibold text-emerald-300">Free</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between font-inter text-sm">
                  <span className="text-[#8a8d94]">Tax</span>
                  <span className="font-semibold text-white">$0.00</span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 font-inter">
                  <span className="text-sm font-semibold text-white">
                    Total due today
                  </span>
                  <span className="font-manrope text-lg font-semibold text-emerald-300">
                    Free
                  </span>
                </div>
              </div>

              <label className="mt-4 flex cursor-pointer items-start gap-2.5 font-inter text-[11px] leading-5 text-[#8a8d94]">
                <input
                  type="checkbox"
                  required
                  className="mt-1 size-3.5 shrink-0 accent-[#5c53fe]"
                />
                <span>
                  I confirm the information above is correct and agree to the{" "}
                  <Link href="#" className="text-[#b9b4ff] hover:text-white">
                    terms of application
                  </Link>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-white font-manrope text-sm font-semibold text-[#0b0b0d] transition-colors hover:bg-[#e9e9ee] disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Submitting application…
                  </>
                ) : (
                  <>
                    Submit application
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 font-inter text-[10px] text-[#7c7f87]">
                <ShieldCheck className="size-3.5" />
                No card required · Free plan
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}

const inputClass =
  "h-11 w-full rounded-lg border border-white/10 bg-[#151518] px-3.5 font-inter text-sm text-white outline-none transition-colors placeholder:text-[#6e6e78] focus:border-[#5c53fe]"

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block font-inter text-[11px] font-medium tracking-[0.02em] text-[#a1a4aa]"
      >
        {label}
      </label>
      {children}
    </div>
  )
}

function MetaChip({
  icon: Icon,
  label,
}: {
  icon: typeof MapPin
  label: string
}) {
  if (!label) {
    return null
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-inter text-[11px] text-[#c4c7c8]">
      <Icon className="size-3.5 text-[#8a8d94]" />
      {label}
    </span>
  )
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-inter text-[10px] tracking-[0.08em] text-[#6e6e78] uppercase">
        {label}
      </p>
      <p className="mt-1 font-inter text-sm font-semibold text-white">
        {value}
      </p>
    </div>
  )
}

function SignInPanel({ jobId }: { jobId: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111114] p-5 sm:p-6">
      <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#5c53fe]/15 text-[#a49eff]">
        <ShieldCheck className="size-5" />
      </span>
      <h2 className="mt-4 font-manrope text-lg font-semibold text-white">
        Sign in to apply
      </h2>
      <p className="mt-2 font-inter text-[12.5px] leading-6 text-[#8a8d94]">
        Your free applications are linked to your account. Sign in first, then
        come back to this job to submit your application.
      </p>
      <Link
        href="/sign-in"
        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white font-manrope text-sm font-semibold text-[#0b0b0d] transition-colors hover:bg-[#e9e9ee]"
      >
        Sign in
        <ArrowRight className="size-4" />
      </Link>
      <Link
        href={`/browse-jobs/${encodeURIComponent(jobId)}`}
        className="mt-2 flex h-11 w-full items-center justify-center rounded-lg border border-white/10 font-inter text-xs font-medium text-[#c4c7c8] transition-colors hover:border-white/25 hover:text-white"
      >
        Back to job details
      </Link>
    </div>
  )
}

function PremiumGate({ usage }: { usage: ApplicationUsage | null }) {
  return (
    <div className="rounded-2xl border border-[#dc02ce]/25 bg-[#1a1118] p-5 sm:p-6">
      <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#dc02ce]/15 text-[#f0a6ef]">
        <Crown className="size-5" />
      </span>
      <h2 className="mt-4 font-manrope text-lg font-semibold text-white">
        Free limit reached
      </h2>
      <p className="mt-2 font-inter text-[12.5px] leading-6 text-[#b9a9b8]">
        You have used all{" "}
        <span className="font-semibold text-white">
          {usage?.limit ?? FREE_APPLICATION_LIMIT}
        </span>{" "}
        free applications. Upgrade to Premium to keep applying to unlimited
        jobs.
      </p>

      <ul className="mt-4 space-y-2 font-inter text-[12px] text-[#d4c4d3]">
        {[
          "Unlimited job applications",
          "Priority application review",
          "Access to every premium role",
        ].map((benefit) => (
          <li key={benefit} className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-[#dc02ce]" />
            {benefit}
          </li>
        ))}
      </ul>

      <Link
        href="/upgrade?reason=application-limit"
        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#5c53fe] font-manrope text-sm font-semibold text-white transition-colors hover:bg-[#6d65ff]"
      >
        <Crown className="size-4" />
        Upgrade to Premium
      </Link>

      <p className="mt-3 flex items-center justify-center gap-1.5 font-inter text-[10px] text-[#8a7b89]">
        <ShieldCheck className="size-3.5" />
        Secure checkout powered by Stripe
      </p>
    </div>
  )
}

function NextStep({
  index,
  title,
  description,
}: {
  index: string
  title: string
  description: string
}) {
  return (
    <li className="flex gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] font-inter text-[10px] font-semibold text-[#8f88ff]">
        {index}
      </span>
      <span>
        <span className="block font-inter text-[13px] font-medium text-white">
          {title}
        </span>
        <span className="mt-0.5 block font-inter text-[11.5px] leading-5 text-[#8a8d94]">
          {description}
        </span>
      </span>
    </li>
  )
}
