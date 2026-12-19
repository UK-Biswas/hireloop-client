import { headers } from "next/headers"
import { notFound } from "next/navigation"

import { JobCheckoutView } from "@/components/public/job-checkout-view"
import { fetchApplicationUsage } from "@/lib/applications-api"
import { auth } from "@/lib/auth"
import { fetchJobs } from "@/lib/jobs-api"

export const metadata = {
  title: "Apply — HireLoop",
  description: "Submit your application to this role.",
}

export default async function JobCheckoutPage({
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

  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null)

  let usage = null

  if (session?.user?.id) {
    try {
      usage = await fetchApplicationUsage(session.user.id)
    } catch {
      // The submit endpoint still enforces the limit, so a failed usage read
      // should not block the page.
      usage = null
    }
  }

  return (
    <JobCheckoutView
      job={{
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        type: job.type,
        workMode: job.workMode,
        salary: job.salary,
      }}
      isSignedIn={Boolean(session?.user)}
      usage={usage}
      applicantName={session?.user?.name ?? ""}
      applicantEmail={session?.user?.email ?? ""}
    />
  )
}
