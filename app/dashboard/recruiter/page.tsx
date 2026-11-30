import { RecruiterDashboard } from "@/app/components/dashboard/RecruiterDashboard";
import { listJobs } from "@/lib/jobs-repository";

const RecruiterDashboardPage = async () => {
    const jobs = await listJobs();

    return <RecruiterDashboard jobs={jobs} />;
};

export default RecruiterDashboardPage;
