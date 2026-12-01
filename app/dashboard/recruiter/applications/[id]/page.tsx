import { RecruiterApplicantDetails } from "@/app/components/dashboard/RecruiterApplicantDetails";

export default async function Page({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    return <RecruiterApplicantDetails id={id} />;
}
