import { RecruiterJobDetails } from "@/app/components/dashboard/RecruiterJobDetails";
import { getRecruiterDashboardData } from "@/lib/recruiter-jobs";

export default async function Page({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const { jobs } = await getRecruiterDashboardData();
    const job = jobs.find((item) => item.id === id) ?? null;

    return <RecruiterJobDetails job={job} />;
}
