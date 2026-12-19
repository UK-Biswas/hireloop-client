import { notFound } from "next/navigation"

import { JobDetailsView } from "@/components/public/job-details-view"
import { fetchJobs } from "@/lib/jobs-api"

export const metadata = {
  title: "Job Details — HireLoop",
  description:
    "View the full role description, requirements and company details on HireLoop.",
}

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const jobId = decodeURIComponent(id)

  let job = null

  try {
    const jobs = await fetchJobs()
    job =
      jobs.find(
        (candidate) => candidate.id === jobId && candidate.status === "Active"
      ) ?? null
  } catch {
    job = null
  }

  if (!job) {
    notFound()
  }

  return <JobDetailsView job={job} />
}
