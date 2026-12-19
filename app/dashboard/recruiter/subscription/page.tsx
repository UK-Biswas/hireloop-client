import { headers } from "next/headers";

import {
    SubscriptionPage,
    type SubscriptionUsage,
} from "@/app/components/dashboard/SubscriptionPage";
import { auth } from "@/lib/auth";
import { getUsdToBdtRate } from "@/lib/exchange-rate";
import { fetchJobPostingUsage } from "@/lib/jobs-api";

export default async function Page() {
    const session = await auth.api
        .getSession({ headers: await headers() })
        .catch(() => null);
    const userId = session?.user?.id;
    const { rate } = await getUsdToBdtRate();

    let usage: SubscriptionUsage | null = null;

    if (userId) {
        try {
            usage = await fetchJobPostingUsage(userId);
        } catch {
            usage = null;
        }
    }

    return (
        <SubscriptionPage
            mode="recruiter"
            usage={usage}
            isSignedIn={Boolean(session?.user)}
            bdtRate={rate}
        />
    );
}
