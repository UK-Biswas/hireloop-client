import { RecruiterJobDetails } from "@/app/components/dashboard/RecruiterJobDetails";
import { fetchJobs } from "@/lib/jobs-api";

export default async function Page({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const jobs = await fetchJobs();
    const job = jobs.find((item) => item.id === id) ?? null;

    return <RecruiterJobDetails job={job} />;
}
