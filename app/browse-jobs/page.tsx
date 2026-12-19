import { BrowseJobsView } from "@/components/public/browse-jobs-view"
import { fetchJobs, toSeekerJob } from "@/lib/jobs-api"
import { EMPLOYMENT_TYPES, type SeekerJob } from "@/lib/job-types"

export const metadata = {
  title: "Browse Jobs — HireLoop",
  description:
    "Search live roles from vetted teams and find your next opportunity on HireLoop.",
}

type SearchParams = { [key: string]: string | string[] | undefined }

function getSingle(value: string | string[] | undefined) {
  const single = Array.isArray(value) ? value[0] : value

  return single?.trim() ?? ""
}

function normalizeEmploymentType(value: string) {
  if (!value) {
    return ""
  }

  const compact = value.toLowerCase().replace(/[^a-z]/g, "")

  return (
    EMPLOYMENT_TYPES.find(
      (type) => type.toLowerCase().replace(/[^a-z]/g, "") === compact
    ) ?? value
  )
}

function getTypes(value: string | string[] | undefined) {
  const values = Array.isArray(value) ? value : value ? [value] : []

  return values
    .flatMap((item) => item.split(","))
    .map((item) => normalizeEmploymentType(item.trim()))
    .filter(Boolean)
}

export default async function BrowseJobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const query = getSingle(params.q) || getSingle(params.search)
  const location = getSingle(params.location) || getSingle(params.workMode)
  const typeParams = getTypes(params.type)
  const types = typeParams.length > 0 ? typeParams : getTypes(params.jobType)
  const category = getSingle(params.category)
  const isRemote = getSingle(params.isRemote)

  let jobs: SeekerJob[] = []
  let loadFailed = false

  try {
    const allJobs = await fetchJobs()

    // Keep drafts, paused and closed roles out of public browsing.
    jobs = allJobs.filter((job) => job.status === "Active").map(toSeekerJob)
  } catch {
    loadFailed = true
  }

  return (
    <BrowseJobsView
      key={`${query}|${location}|${types.join(",")}|${category}|${isRemote}`}
      jobs={jobs}
      initialQuery={query}
      initialLocation={location}
      initialTypes={types}
      initialCategory={category}
      initialRemote={isRemote}
      loadFailed={loadFailed}
    />
  )
}
