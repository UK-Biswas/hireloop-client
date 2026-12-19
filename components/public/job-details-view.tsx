"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import {
  BadgeCheck,
  Briefcase,
  Building,
  Globe,
  HeartPulse,
  Laptop,
  MapPin,
  PiggyBank,
  Sparkles,
  TreePalm,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import { BookmarkButton } from "@/components/public/bookmark-button"
import { CompanyLogo } from "@/components/public/company-logo"
import { PublicHeader } from "@/components/public/public-header"
import type { RecruiterJob } from "@/lib/job-types"

function locationLabel(job: RecruiterJob) {
  if (job.workMode === "Remote") {
    return job.location.toLowerCase().includes("remote")
      ? job.location
      : `Remote (${job.location})`
  }

  return job.location
}

function experienceLabel(title: string) {
  const normalized = title.toLowerCase()

  if (/intern|junior|entry|graduate/.test(normalized)) {
    return "0-2 Years"
  }
  if (/lead|principal|staff|head|director/.test(normalized)) {
    return "8+ Years"
  }
  if (/senior|sr\./.test(normalized)) {
    return "5+ Years"
  }

  return "3+ Years"
}

function industryLabel(title: string) {
  const normalized = title.toLowerCase()

  if (/design|ux|ui|creative|brand/.test(normalized)) {
    return "Design & Creative"
  }
  if (/data|machine learning|ai|research/.test(normalized)) {
    return "Data & Artificial Intelligence"
  }
  if (/marketing|growth|content|sales/.test(normalized)) {
    return "Marketing & Sales"
  }

  return "Software & Technology"
}

function descriptionParagraphs(job: RecruiterJob) {
  const description = job.description.trim()

  if (description) {
    return description
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
  }

  return [
    `${job.company} is hiring a ${job.title} to join the team. This is a ${job.type.toLowerCase()} role with a ${job.workMode.toLowerCase()} work setup based in ${job.location}.`,
    `You will work with a small, focused team that cares about craft and ships quickly. We are looking for someone who can take ownership, communicate clearly and raise the bar for everyone around them.`,
  ]
}

function responsibilitiesFor(job: RecruiterJob) {
  const bullets = job.description
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^[-•*]|\d+\./.test(line))
    .map((line) => line.replace(/^[-•*]\s*|\d+\.\s*/, "").trim())
    .filter(Boolean)

  if (bullets.length > 0) {
    return bullets
  }

  return [
    `Own the ${job.title} role end to end, from discovery through delivery.`,
    "Collaborate with cross-functional partners to ship high-quality work on schedule.",
    "Improve our processes and raise the bar for craft on the team.",
    "Communicate progress clearly and turn feedback into action.",
  ]
}

const benefits = [
  { icon: HeartPulse, label: "Full Health & Dental" },
  { icon: PiggyBank, label: "Competitive 401k" },
  { icon: Laptop, label: "Latest Hardware Stipend" },
  { icon: TreePalm, label: "Unlimited PTO" },
]

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-[#121215] p-3">
      <Icon className="size-3.5 text-[#8a8d94]" />
      <p className="mt-3 font-inter text-[9px] font-semibold tracking-[0.1em] text-[#7c7f87] uppercase">
        {label}
      </p>
      <p className="mt-1 truncate font-manrope text-xs font-semibold text-white">
        {value}
      </p>
    </div>
  )
}

function SectionHeading({
  children,
  sparkle = false,
}: {
  children: ReactNode
  sparkle?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-manrope text-base font-semibold text-white">
        {children}
      </h2>
      {sparkle ? (
        <span className="flex size-6 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#f472e6,#5c53fe)] text-white shadow-[0_0_18px_rgba(220,2,206,0.45)]">
          <Sparkles className="size-3" />
        </span>
      ) : null}
    </div>
  )
}

export function JobDetailsView({ job }: { job: RecruiterJob }) {
  const applyHref = `/browse-jobs/${encodeURIComponent(job.id)}/checkout`
  const paragraphs = descriptionParagraphs(job)
  const responsibilities = responsibilitiesFor(job)
  const requirements = Array.from(
    new Set(["Communication", job.type, job.workMode, "Problem Solving"])
  )
  const experience = experienceLabel(job.title)
  const companySlug = job.company.toLowerCase().replace(/[^a-z0-9]+/g, "")
  const website = companySlug ? `https://www.${companySlug}.com` : "#"

  return (
    <div className="min-h-svh bg-[#08080a] text-white">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[1200px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <CompanyLogo company={job.company} className="size-12 rounded-xl" />
            <div className="min-w-0">
              <h1 className="truncate font-manrope text-2xl leading-tight font-bold tracking-[-0.02em] text-white sm:text-[28px]">
                {job.title}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 font-inter text-[11px] text-[#8a8d94]">
                <span>{job.company}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 font-medium text-emerald-300">
                  <BadgeCheck className="size-3" />
                  Verified Employer
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <BookmarkButton
              id={job.id}
              title={job.title}
              className="size-9 rounded-lg"
            />
            <Link
              href={applyHref}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-white px-5 font-manrope text-sm font-semibold text-[#0b0b0d] transition-colors hover:bg-[#e9e9ee]"
            >
              Apply Now
            </Link>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard
            icon={Wallet}
            label="Salary Range"
            value={job.salary || "Competitive"}
          />
          <StatCard icon={MapPin} label="Location" value={locationLabel(job)} />
          <StatCard icon={Briefcase} label="Job Type" value={job.type} />
          <StatCard icon={BadgeCheck} label="Experience" value={experience} />
        </section>

        <div className="mt-8 grid grid-cols-1 items-start gap-8 md:grid-cols-[1fr_310px]">
          <div className="flex min-w-0 flex-col gap-8">
            <section>
              <SectionHeading sparkle>Job Description</SectionHeading>
              <div className="mt-3 flex flex-col gap-3 font-inter text-[12.5px] leading-6 text-[#a1a4aa]">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>

            <section>
              <SectionHeading>Responsibilities</SectionHeading>
              <ul className="mt-3 flex flex-col gap-2.5">
                {responsibilities.map((responsibility) => (
                  <li
                    key={responsibility}
                    className="flex gap-2.5 font-inter text-[12.5px] leading-5 text-[#a1a4aa]"
                  >
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-[#8a8d94]" />
                    {responsibility}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <SectionHeading>Requirements</SectionHeading>
              <div className="mt-3 flex flex-wrap gap-2">
                {requirements.map((requirement) => (
                  <span
                    key={requirement}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-inter text-[11px] font-medium text-[#c7c9ce]"
                  >
                    <CheckDot />
                    {requirement}
                  </span>
                ))}
              </div>
              <ul className="mt-4 flex flex-col gap-2.5">
                {[
                  `Proven experience as a ${job.title} or in a similar role.`,
                  `${experience} of relevant professional experience.`,
                  "Strong communication skills and a collaborative mindset.",
                ].map((requirement) => (
                  <li
                    key={requirement}
                    className="flex gap-2.5 font-inter text-[12.5px] leading-5 text-[#a1a4aa]"
                  >
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-[#8a8d94]" />
                    {requirement}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <SectionHeading>Benefits</SectionHeading>
              <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                {benefits.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 font-inter text-[12.5px] text-[#c7c9ce]"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-[#a49eff]">
                      <Icon className="size-3.5" />
                    </span>
                    {label}
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="rounded-xl border border-white/[0.06] bg-[#121215] p-4 md:sticky md:top-24">
            <h2 className="font-manrope text-sm font-semibold text-white">
              Company Overview
            </h2>

            <div className="relative mt-4 h-32 overflow-hidden rounded-lg border border-white/[0.06] bg-[#0b0b0d]">
              <div
                aria-hidden
                className="absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 20% 20%, rgba(92,83,254,0.35), transparent 45%), radial-gradient(circle at 80% 75%, rgba(220,2,206,0.22), transparent 50%), linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
                  backgroundSize: "auto, auto, 24px 24px, 24px 24px",
                }}
              />
              <Building className="absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-white/15" />
              <CompanyLogo
                company={job.company}
                className="absolute top-3 left-3 size-9 rounded-lg bg-[#0b0b0d]"
              />
            </div>

            <div className="mt-4">
              <p className="font-inter text-[9px] font-semibold tracking-[0.12em] text-[#7c7f87] uppercase">
                Employees
              </p>
              <p className="mt-1 font-inter text-xs text-white">
                250-500 Employees
              </p>
            </div>

            <div className="mt-4 border-t border-white/[0.06] pt-3">
              <p className="font-inter text-[9px] font-semibold tracking-[0.12em] text-[#7c7f87] uppercase">
                Industry
              </p>
              <p className="mt-1 font-inter text-xs text-white">
                {industryLabel(job.title)}
              </p>
            </div>

            <a
              href={website}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] font-inter text-xs font-medium text-[#d4d4d8] transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
            >
              <Globe className="size-3.5" />
              Visit Website
            </a>
          </aside>
        </div>
      </main>
    </div>
  )
}

function CheckDot() {
  return (
    <span className="flex size-3 items-center justify-center rounded-full bg-[#5c53fe]/20 text-[#a49eff]">
      <span className="size-1 rounded-full bg-current" />
    </span>
  )
}
