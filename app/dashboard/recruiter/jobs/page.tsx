import { RecruiterJobsPage } from "@/app/components/dashboard/RecruiterSections"
import { getRecruiterDashboardData } from "@/lib/recruiter-jobs"

export default async function Page() {
  const { jobs, usage } = await getRecruiterDashboardData()

  return <RecruiterJobsPage jobs={jobs} usage={usage} />
}
