import Link from "next/link"
import { ArrowRight, CheckCircle2, Crown, Search } from "lucide-react"

import { PublicHeader } from "@/components/public/public-header"
import { fetchJobs } from "@/lib/jobs-api"

export const metadata = {
  title: "Application submitted — HireLoop",
  description: "Your application has been sent to the hiring team.",
}

type SearchParams = { [key: string]: string | string[] | undefined }

function getSingle(value: string | string[] | undefined) {
  const single = Array.isArray(value) ? value[0] : value

  return single?.trim() ?? ""
}

export default async function ApplicationSuccessPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const jobId = getSingle(params.job_id)
  const remaining = getSingle(params.remaining)
  const unlimited = remaining === "unlimited"

  let jobTitle = ""
  let jobCompany = ""

  if (jobId) {
    try {
      const jobs = await fetchJobs()
      const job = jobs.find((candidate) => candidate.id === jobId)

      jobTitle = job?.title ?? ""
      jobCompany = job?.company ?? ""
    } catch {
      jobTitle = ""
    }
  }

  return (
    <div className="min-h-svh bg-[#08080a] text-white">
      <PublicHeader />

      <main className="mx-auto flex w-full max-w-[640px] flex-col items-center px-5 py-16 text-center sm:py-24">
        <span className="flex size-16 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
          <CheckCircle2 className="size-9" />
        </span>

        <h1 className="mt-6 font-manrope text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
          Application submitted
        </h1>

        <p className="mt-3 max-w-md font-inter text-sm leading-6 text-[#8a8d94]">
          {jobTitle ? (
            <>
              Your application for{" "}
              <span className="font-semibold text-white">{jobTitle}</span>
              {jobCompany ? (
                <>
                  {" "}
                  at{" "}
                  <span className="font-semibold text-white">
                    {jobCompany}
                  </span>
                </>
              ) : null}{" "}
              has been sent to the hiring team.
            </>
          ) : (
            "Your application has been sent to the hiring team."
          )}
        </p>

        <div className="mt-8 w-full rounded-2xl border border-white/10 bg-[#111114] p-5 text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-inter text-[12px] text-[#a1a4aa]">
              <Crown className="size-4 text-[#a49eff]" />
              {unlimited
                ? "Premium plan"
                : "Free applications remaining"}
            </span>
            <span className="font-manrope text-lg font-semibold text-white">
              {unlimited ? "Unlimited" : remaining || "0"}
            </span>
          </div>

          {!unlimited && remaining === "0" ? (
            <p className="mt-3 border-t border-white/10 pt-3 font-inter text-[11.5px] leading-5 text-[#8a8d94]">
              You have used both free applications. Upgrade to Premium to keep
              applying to unlimited jobs.
            </p>
          ) : null}
        </div>

        <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row">
          <Link
            href="/browse-jobs"
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-white font-manrope text-sm font-semibold text-[#0b0b0d] transition-colors hover:bg-[#e9e9ee]"
          >
            <Search className="size-4" />
            Browse more jobs
          </Link>

          {!unlimited && remaining === "0" ? (
            <Link
              href="/upgrade?reason=application-limit"
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#5c53fe] font-manrope text-sm font-semibold text-white transition-colors hover:bg-[#6d65ff]"
            >
              <Crown className="size-4" />
              Go Premium
            </Link>
          ) : (
            <Link
              href="/dashboard/seeker/applications"
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 font-inter text-sm font-medium text-[#c4c7c8] transition-colors hover:border-white/25 hover:text-white"
            >
              My applications
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </main>
    </div>
  )
}
