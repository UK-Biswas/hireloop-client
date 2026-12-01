import { SeekerSavedJobsPage } from "@/app/components/dashboard/SeekerSections"
import { fetchSeekerJobs } from "@/lib/jobs-api"

export default async function Page() {
  const jobs = await fetchSeekerJobs()

  return <SeekerSavedJobsPage jobs={jobs} />
}
