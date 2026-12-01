"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import {
    createJob,
    deleteJob,
    duplicateJob,
    updateJob,
} from "@/lib/jobs-repository";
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
}

function refreshJobs() {
    revalidatePath(JOBS_PATH);
    revalidatePath("/dashboard/recruiter/jobs/[id]", "page");
    revalidatePath(RECRUITER_PATH);
}

export async function createJobAction(
    input: NewJobInput
): Promise<RecruiterJob> {
    await requireRecruiter();

    const job = await createJob(input);
    refreshJobs();

    return job;
}

export async function updateJobAction(
    id: string,
    patch: JobPatch
): Promise<RecruiterJob> {
    await requireRecruiter();

    const job = await updateJob(id, patch);
    refreshJobs();

    return job;
}

export async function deleteJobAction(id: string): Promise<boolean> {
    await requireRecruiter();

    const deleted = await deleteJob(id);
    refreshJobs();

    return deleted;
}

export async function duplicateJobAction(
    id: string
): Promise<RecruiterJob | null> {
    await requireRecruiter();

    const job = await duplicateJob(id);
    refreshJobs();

    return job;
}
