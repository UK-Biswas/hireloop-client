import { RecruiterApplicationsPage } from "@/app/components/dashboard/RecruiterSections";

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<{ job?: string | string[] }>;
}) {
    const params = await searchParams;
    const job = Array.isArray(params.job) ? params.job[0] : params.job;

    return <RecruiterApplicationsPage initialQuery={job ?? ""} />;
}
