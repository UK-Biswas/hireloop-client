import { RecruiterJobsPage } from "@/app/components/dashboard/RecruiterSections"
import { fetchJobs } from "@/lib/jobs-api"

export default async function Page() {
  const jobs = await fetchJobs()

  return <RecruiterJobsPage jobs={jobs} />
}
