import { AdminJobsPage } from "@/app/components/dashboard/AdminSections"
import { fetchJobs } from "@/lib/jobs-api"

export default async function Page() {
  const jobs = await fetchJobs()

  return <AdminJobsPage jobs={jobs} />
}
