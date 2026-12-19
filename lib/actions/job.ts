"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import {
    createJob,
    deleteJob,
    duplicateJob,
    fetchJobs,
    fetchJobsForRecruiter,
    updateJob,
} from "@/lib/jobs-api";
import type { JobPatch, NewJobInput, RecruiterJob } from "@/lib/job-types";

const JOBS_PATH = "/dashboard/recruiter/jobs";
const RECRUITER_PATH = "/dashboard/recruiter";

async function requireRecruiter() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (
        !session?.user ||
        (session.user.role !== "recruiter" && session.user.role !== "admin")
    ) {
        throw new Error("Sign in as a recruiter to manage job postings.");
    }

    return session.user;
}

async function requireOwnedJob(id: string, user: { id: string; role: string }) {
    const jobs =
        user.role === "admin"
            ? await fetchJobs()
            : await fetchJobsForRecruiter(user.id);
    const job = jobs.find((item) => item.id === id);

    if (!job) {
        throw new Error("You can only manage your own job postings.");
    }

    return job;
}

function refreshJobs() {
    revalidatePath(JOBS_PATH);
    revalidatePath("/dashboard/recruiter/jobs/[id]", "page");
    revalidatePath(RECRUITER_PATH);
}

export async function createJobAction(
    input: NewJobInput
): Promise<RecruiterJob> {
    const user = await requireRecruiter();

    const job = await createJob(input, user.id);
    refreshJobs();

    return job;
}

export async function updateJobAction(
    id: string,
    patch: JobPatch
): Promise<RecruiterJob> {
    const user = await requireRecruiter();
    await requireOwnedJob(id, user);

    const job = await updateJob(id, patch);
    refreshJobs();

    return job;
}

export async function deleteJobAction(id: string): Promise<boolean> {
    const user = await requireRecruiter();
    await requireOwnedJob(id, user);

    const deleted = await deleteJob(id);
    refreshJobs();

    return deleted;
}

export async function duplicateJobAction(
    id: string
): Promise<RecruiterJob | null> {
    const user = await requireRecruiter();
    await requireOwnedJob(id, user);

    const job = await duplicateJob(id, user.id);
    refreshJobs();

    return job;
}
