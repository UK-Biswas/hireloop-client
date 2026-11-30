import { RecruiterJobsPage } from "@/app/components/dashboard/RecruiterSections";
import { listJobs } from "@/lib/jobs-repository";

export default async function Page() {
    const jobs = await listJobs();

    return <RecruiterJobsPage jobs={jobs} />;
}
