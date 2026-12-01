import { RecruiterDashboard } from "@/app/components/dashboard/RecruiterDashboard"
import { fetchJobs } from "@/lib/jobs-api"

const RecruiterDashboardPage = async () => {
  const jobs = await fetchJobs()

  return <RecruiterDashboard jobs={jobs} />
}

export default RecruiterDashboardPage
