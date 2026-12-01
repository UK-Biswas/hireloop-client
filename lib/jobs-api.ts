import { connection } from "next/server";

import {
    JOB_STATUSES,
    type JobStatus,
    type RecruiterJob,
    type SeekerJob,
} from "./job-types";

const FALLBACK_API_BASE_URL = "http://localhost:5000";

function getJobsEndpoint() {
    const baseUrl = (
        process.env.NEXT_PUBLIC_API_BASE_URL || FALLBACK_API_BASE_URL
    ).replace(/\/+$/, "");

    return `${baseUrl}/jobs`;
}

function asText(value: unknown, fallback = "") {
    return typeof value === "string" && value.trim().length > 0
        ? value.trim()
        : fallback;
}

function asStatus(value: unknown): JobStatus {
    return JOB_STATUSES.includes(value as JobStatus)
        ? (value as JobStatus)
        : "Active";
}

function asApplicants(value: unknown) {
    return typeof value === "number" && Number.isFinite(value)
        ? Math.max(0, Math.trunc(value))
        : 0;
}

function toRecruiterJob(value: unknown): RecruiterJob | null {
    if (!value || typeof value !== "object") {
        return null;
    }

    const record = value as Record<string, unknown>;
    const id = asText(record._id) || asText(record.id);
    const title = asText(record.title);

    if (!id || !title) {
        return null;
    }

    return {
        id,
        title,
        company: asText(record.company, "HireLoop"),
        location: asText(record.location, "Remote"),
        type: asText(record.type, "Full-time"),
        workMode: asText(record.workMode, "Remote"),
        salary: asText(record.salary),
        description: asText(record.description),
        status: asStatus(record.status),
        applicants: asApplicants(record.applicants),
        posted: asText(record.posted, "Recently"),
    };
}

function getRecords(payload: unknown): unknown[] {
    if (Array.isArray(payload)) {
        return payload;
    }

    if (payload && typeof payload === "object") {
        const jobs = (payload as { jobs?: unknown }).jobs;

        if (Array.isArray(jobs)) {
            return jobs;
        }
    }

    return [];
}

/**
 * Loads every job posting from the HireLoop jobs API.
 *
 * The request is intentionally uncached so dashboard lists reflect creates,
 * edits and deletes immediately after a server action revalidates the page.
 */
export async function fetchJobs(): Promise<RecruiterJob[]> {
    // Keep the request dynamic instead of prerendering it at build time.
    await connection();

    const response = await fetch(getJobsEndpoint(), {
        cache: "no-store",
        headers: {
            Accept: "application/json",
        },
    });

    if (!response.ok) {
        throw new Error(
            `Unable to load jobs from the API (status ${response.status}).`
        );
    }

    const payload: unknown = await response.json();

    return getRecords(payload)
        .map(toRecruiterJob)
        .filter((job): job is RecruiterJob => job !== null);
}

export function toSeekerJob(job: RecruiterJob): SeekerJob {
    return {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        type: job.type,
        workMode: job.workMode,
        salary: job.salary,
        posted: job.posted,
        tags: Array.from(new Set([job.type, job.workMode])),
    };
}

export async function fetchSeekerJobs(): Promise<SeekerJob[]> {
    const jobs = await fetchJobs();

    return jobs.map(toSeekerJob);
}
