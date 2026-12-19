import { RecruiterDashboard } from "@/app/components/dashboard/RecruiterDashboard"
import { getRecruiterDashboardData } from "@/lib/recruiter-jobs"

const RecruiterDashboardPage = async () => {
  const { jobs, usage } = await getRecruiterDashboardData()

  return <RecruiterDashboard jobs={jobs} usage={usage} />
}

export default RecruiterDashboardPage
