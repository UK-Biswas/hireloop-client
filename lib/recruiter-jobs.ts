import { headers } from "next/headers";

import { auth } from "./auth";
import type { RecruiterJob } from "./job-types";
import {
    fetchJobPostingUsage,
    fetchJobsForRecruiter,
    type JobPostingUsage,
} from "./jobs-api";

export type RecruiterDashboardData = {
    userId: string | null;
    jobs: RecruiterJob[];
    usage: JobPostingUsage | null;
};

/**
 * Loads only the postings that belong to the signed-in recruiter, plus their
 * free-plan posting usage. Guests get an empty dashboard.
 */
export async function getRecruiterDashboardData(): Promise<RecruiterDashboardData> {
    const session = await auth.api
        .getSession({ headers: await headers() })
        .catch(() => null);
    const userId = session?.user?.id ?? null;

    if (!userId) {
        return { userId: null, jobs: [], usage: null };
    }

    try {
        const [jobs, usage] = await Promise.all([
            fetchJobsForRecruiter(userId),
            fetchJobPostingUsage(userId),
        ]);

        return { userId, jobs, usage };
    } catch {
        return { userId, jobs: [], usage: null };
    }
}
