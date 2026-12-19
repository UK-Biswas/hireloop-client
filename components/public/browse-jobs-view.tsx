"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Banknote,
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react"

import { BookmarkButton } from "@/components/public/bookmark-button"
import { CompanyLogo } from "@/components/public/company-logo"
import { PublicHeader } from "@/components/public/public-header"
import { EMPLOYMENT_TYPES, type SeekerJob } from "@/lib/job-types"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 4

type SortOption = "relevant" | "newest" | "salary"

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "relevant", label: "Most Relevant" },
  { value: "newest", label: "Newest" },
  { value: "salary", label: "Salary: High to Low" },
]

function salaryValue(salary: string) {
  const values = salary
    .match(/\d[\d,.]*/g)
    ?.map((value) => Number(value.replace(/[,.]/g, "")))
    .filter((value) => Number.isFinite(value))

  return values && values.length > 0 ? Math.max(...values) : 0
}

function isNewJob(posted: string) {
  return /just now|today|hour|minute|new/i.test(posted)
}

function getPageNumbers(current: number, total: number) {
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: (number | "ellipsis")[] = [1]

  if (current > 3) {
    pages.push("ellipsis")
  }

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  for (let page = start; page <= end; page += 1) {
    pages.push(page)
  }

  if (current < total - 2) {
    pages.push("ellipsis")
  }

  pages.push(total)

  return pages
}

function JobRow({ job }: { job: SeekerJob }) {
  const remoteSuffix =
    job.workMode &&
    !job.location.toLowerCase().includes(job.workMode.toLowerCase())
      ? ` (${job.workMode})`
      : ""

  return (
    <article className="group relative flex gap-3.5 rounded-xl border border-white/[0.06] bg-[#121215] p-4 transition-colors hover:border-white/[0.14] hover:bg-[#151519]">
      <Link
        href={`/browse-jobs/${encodeURIComponent(job.id)}`}
        aria-label={`View ${job.title} at ${job.company}`}
        className="absolute inset-0 z-[1] rounded-xl focus-visible:ring-2 focus-visible:ring-[#5c53fe] focus-visible:outline-none"
      />

      <CompanyLogo company={job.company} className="size-10 rounded-lg" />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-manrope text-[15px] font-semibold tracking-[-0.01em] text-white">
              {job.title}
            </h3>
            <p className="mt-1 truncate font-inter text-[11px] text-[#8a8d94]">
              {job.company} • {job.location}
              {remoteSuffix}
            </p>
          </div>
          <BookmarkButton
            id={job.id}
            title={job.title}
            className="relative z-[2] size-7 rounded-md"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.05] px-2 py-1 font-inter text-[10px] font-medium text-[#c7c9ce]">
            <Banknote className="size-3 text-[#8a8d94]" />
            {job.salary || "Competitive"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.05] px-2 py-1 font-inter text-[10px] font-medium text-[#c7c9ce]">
            <Briefcase className="size-3 text-[#8a8d94]" />
            {job.type}
          </span>
          {isNewJob(job.posted) ? (
            <span className="inline-flex items-center rounded-md bg-amber-400/10 px-2 py-1 font-inter text-[9px] font-bold tracking-[0.08em] text-amber-300 uppercase">
              New job
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-1 font-inter text-[10px] font-medium text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              Actively hiring
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

export function BrowseJobsView({
  jobs,
  initialQuery,
  initialLocation,
  initialTypes,
  initialCategory,
  initialRemote,
  loadFailed,
}: {
  jobs: SeekerJob[]
  initialQuery: string
  initialLocation: string
  initialTypes: string[]
  initialCategory: string
  initialRemote: string
  loadFailed: boolean
}) {
  const pathname = usePathname()
  const [searchText, setSearchText] = React.useState(initialQuery)
  const [query, setQuery] = React.useState(initialQuery)
  const [location] = React.useState(initialLocation)
  const [category] = React.useState(initialCategory)
  const [isRemote] = React.useState(initialRemote)
  const [selectedTypes, setSelectedTypes] = React.useState<string[]>(
    initialTypes.filter((type) =>
      EMPLOYMENT_TYPES.includes(type as (typeof EMPLOYMENT_TYPES)[number])
    )
  )
  const [sort, setSort] = React.useState<SortOption>("relevant")
  const [page, setPage] = React.useState(1)

  function syncUrl(nextQuery: string, nextTypes: string[]) {
    const params = new URLSearchParams()

    if (nextQuery.trim()) {
      params.set("q", nextQuery.trim())
    }
    if (location.trim()) {
      params.set("location", location.trim())
    }
    nextTypes.forEach((type) => params.append("type", type))

    const search = params.toString()
    window.history.replaceState(
      null,
      "",
      search ? `${pathname}?${search}` : pathname
    )
  }

  const matchingSearch = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const normalizedLocation = location.trim().toLowerCase()
    const normalizedCategory = category.trim().toLowerCase()

    return jobs.filter((job) => {
      const haystack =
        `${job.title} ${job.company} ${job.location} ${job.type} ${job.workMode} ${job.category} ${job.description} ${job.tags.join(" ")}`.toLowerCase()
      const matchesQuery =
        !normalizedQuery || haystack.includes(normalizedQuery)
      const matchesCategory =
        !normalizedCategory || haystack.includes(normalizedCategory)
      const matchesLocation =
        !normalizedLocation ||
        job.location.toLowerCase().includes(normalizedLocation) ||
        job.workMode.toLowerCase().includes(normalizedLocation)
      const matchesRemote =
        isRemote !== "true" && isRemote !== "false"
          ? true
          : isRemote === "true"
            ? job.workMode === "Remote"
            : job.workMode !== "Remote"

      return matchesQuery && matchesCategory && matchesLocation && matchesRemote
    })
  }, [jobs, query, location, category, isRemote])

  const typeCounts = React.useMemo(() => {
    const counts = new Map<string, number>()

    for (const type of EMPLOYMENT_TYPES) {
      counts.set(type, matchingSearch.filter((job) => job.type === type).length)
    }

    return counts
  }, [matchingSearch])

  const filteredJobs = React.useMemo(() => {
    const filtered =
      selectedTypes.length === 0
        ? matchingSearch
        : matchingSearch.filter((job) => selectedTypes.includes(job.type))

    if (sort === "salary") {
      return [...filtered].sort(
        (first, second) =>
          salaryValue(second.salary) - salaryValue(first.salary)
      )
    }

    // The API already returns the newest postings first.
    return filtered
  }, [matchingSearch, selectedTypes, sort])

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visibleJobs = filteredJobs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )
  const pageNumbers = getPageNumbers(currentPage, totalPages)

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextQuery = searchText.trim()

    setQuery(nextQuery)
    setPage(1)
    syncUrl(nextQuery, selectedTypes)
  }

  function toggleType(type: string) {
    const nextTypes = selectedTypes.includes(type)
      ? selectedTypes.filter((selected) => selected !== type)
      : [...selectedTypes, type]

    setSelectedTypes(nextTypes)
    setPage(1)
    syncUrl(query, nextTypes)
  }

  function changePage(nextPage: number) {
    setPage(Math.min(Math.max(nextPage, 1), totalPages))
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="min-h-svh bg-[#08080a] text-white">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[1200px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        <form
          role="search"
          onSubmit={handleSearch}
          className="flex h-14 w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-[#121215] pr-2 pl-4"
        >
          <Search className="size-4 shrink-0 text-[#8a8d94]" />
          <label htmlFor="job-search" className="sr-only">
            Search by title, keyword or company
          </label>
          <input
            id="job-search"
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search by title, keyword..."
            className="h-full min-w-0 flex-1 bg-transparent font-inter text-sm text-white outline-none placeholder:text-[#6f727a]"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-white px-5 font-manrope text-sm font-semibold text-[#0b0b0d] transition-colors hover:bg-[#e9e9ee]"
          >
            Search Jobs
          </button>
        </form>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 md:grid-cols-[210px_1fr]">
          <aside className="rounded-xl border border-white/[0.06] bg-[#121215] p-4 md:sticky md:top-24">
            <h2 className="font-manrope text-sm font-semibold text-white">
              Filters
            </h2>

            <div className="mt-5">
              <p className="font-inter text-[10px] font-semibold tracking-[0.12em] text-[#7c7f87] uppercase">
                Job Types
              </p>
              <div className="mt-3 flex flex-col gap-2.5">
                {EMPLOYMENT_TYPES.map((type) => {
                  const checked = selectedTypes.includes(type)

                  return (
                    <label
                      key={type}
                      className="flex cursor-pointer items-center justify-between gap-3 font-inter text-xs text-[#c7c9ce]"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleType(type)}
                          className="peer sr-only"
                        />
                        <span
                          className={cn(
                            "flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#5c53fe]/60",
                            checked
                              ? "border-[#5c53fe] bg-[#5c53fe]"
                              : "border-white/20 bg-transparent"
                          )}
                        >
                          {checked ? (
                            <Check
                              className="size-2.5 text-white"
                              strokeWidth={3}
                            />
                          ) : null}
                        </span>
                        <span className="truncate">{type}</span>
                      </span>
                      <span className="shrink-0 font-inter text-[10px] text-[#6f727a]">
                        {typeCounts.get(type) ?? 0}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          </aside>

          <section className="min-w-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="font-manrope text-base font-semibold text-white">
                Found{" "}
                {new Intl.NumberFormat("en-US").format(filteredJobs.length)}{" "}
                Professional jobs
              </h1>

              <div className="flex items-center gap-2">
                <span className="font-inter text-[11px] text-[#7c7f87]">
                  Sort by:
                </span>
                <div className="relative">
                  <select
                    aria-label="Sort jobs"
                    value={sort}
                    onChange={(event) => {
                      setSort(event.target.value as SortOption)
                      setPage(1)
                    }}
                    className="h-8 appearance-none rounded-lg border border-white/[0.08] bg-[#121215] pr-7 pl-3 font-inter text-[11px] font-medium text-white transition-colors outline-none hover:border-white/[0.16]"
                  >
                    {sortOptions.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                        className="bg-[#121215]"
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-[#8a8d94]" />
                </div>
              </div>
            </div>

            {loadFailed ? (
              <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#121215] p-8 text-center">
                <p className="font-manrope text-sm font-semibold text-white">
                  Unable to load jobs right now
                </p>
                <p className="mt-1.5 font-inter text-xs text-[#8a8d94]">
                  Make sure the jobs API is running, then refresh the page.
                </p>
              </div>
            ) : visibleJobs.length > 0 ? (
              <div className="mt-4 flex flex-col gap-3">
                {visibleJobs.map((job) => (
                  <JobRow key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-white/[0.06] bg-[#121215] p-10 text-center">
                <h2 className="font-manrope text-sm font-semibold text-white">
                  No jobs found
                </h2>
                <p className="mt-1.5 font-inter text-xs text-[#8a8d94]">
                  Try a different keyword or clear your filters.
                </p>
                {(query || selectedTypes.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchText("")
                      setQuery("")
                      setSelectedTypes([])
                      setPage(1)
                      syncUrl("", [])
                    }}
                    className="mt-4 font-inter text-xs font-semibold text-[#a49eff] transition-colors hover:text-white"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

            {!loadFailed && filteredJobs.length > 0 ? (
              <nav
                aria-label="Job results pages"
                className="mt-7 flex items-center justify-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => changePage(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                  className="flex size-7 items-center justify-center rounded-md border border-white/[0.08] text-[#8a8d94] transition-colors hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-3.5" />
                </button>

                {pageNumbers.map((pageNumber, index) =>
                  pageNumber === "ellipsis" ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="flex size-7 items-center justify-center font-inter text-[11px] text-[#6f727a]"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => changePage(pageNumber)}
                      aria-label={`Page ${pageNumber}`}
                      aria-current={
                        pageNumber === currentPage ? "page" : undefined
                      }
                      className={cn(
                        "flex size-7 items-center justify-center rounded-md font-inter text-[11px] font-medium transition-colors",
                        pageNumber === currentPage
                          ? "bg-white text-[#0b0b0d]"
                          : "border border-white/[0.08] text-[#8a8d94] hover:border-white/20 hover:text-white"
                      )}
                    >
                      {pageNumber}
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => changePage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                  className="flex size-7 items-center justify-center rounded-md border border-white/[0.08] text-[#8a8d94] transition-colors hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </nav>
            ) : null}
          </section>
        </div>
      </main>
    </div>
  )
}
