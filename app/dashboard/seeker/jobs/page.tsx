import { SeekerJobsPage } from "@/app/components/dashboard/SeekerSections"
import { fetchSeekerJobs } from "@/lib/jobs-api"

export default async function Page() {
  const jobs = await fetchSeekerJobs()

  return <SeekerJobsPage jobs={jobs} />
}
