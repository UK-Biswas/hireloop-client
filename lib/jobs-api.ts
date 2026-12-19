import {
    JOB_STATUSES,
    type JobPatch,
    type JobStatus,
    type NewJobInput,
    type RecruiterJob,
    type SeekerJob,
} from "./job-types";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

type ApiJob = Partial<RecruiterJob> & { _id?: string; id?: string };

export type JobPostingUsage = {
    recruiterId: string;
    isPremium: boolean;
    used: number;
    limit: number;
    remaining: number | null;
    canPost: boolean;
};

export class PremiumRequiredError extends Error {
    usage?: JobPostingUsage;

    constructor(message: string, usage?: JobPostingUsage) {
        super(message);
        this.name = "PremiumRequiredError";
        this.usage = usage;
    }
}

function asStatus(value: unknown): JobStatus {
    return JOB_STATUSES.includes(value as JobStatus)
        ? (value as JobStatus)
        : "Active";
}

function toRecruiterJob(doc: ApiJob): RecruiterJob {
    return {
        id: String(doc.id ?? doc._id ?? ""),
        title: doc.title ?? "",
        company: doc.company ?? "",
        location: doc.location ?? "",
        type: doc.type ?? "",
        workMode: doc.workMode ?? "",
        salary: doc.salary ?? "",
        description: doc.description ?? "",
        category: doc.category ?? "",
        status: asStatus(doc.status),
        applicants:
            typeof doc.applicants === "number" && Number.isFinite(doc.applicants)
                ? Math.max(0, Math.trunc(doc.applicants))
                : 0,
        posted: doc.posted ?? "Just now",
        recruiterId: doc.recruiterId,
    };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
        ...init,
        cache: "no-store",
        headers: {
            "Content-Type": "application/json",
            ...(init?.headers ?? {}),
        },
    });

    if (!res.ok) {
        let message = "Request failed.";
        let data: { message?: string; usage?: JobPostingUsage } | null = null;

        try {
            data = await res.json();
            message = data?.message ?? message;
        } catch {}

        if (res.status === 403 && data?.usage) {
            throw new PremiumRequiredError(message, data.usage);
        }

        throw new Error(message);
    }

    return res.json() as Promise<T>;
}

export async function fetchJobs(): Promise<RecruiterJob[]> {
    const data = await request<ApiJob[]>("/jobs?status=all");
    return data.map(toRecruiterJob);
}

export async function fetchJobsForRecruiter(
    recruiterId: string
): Promise<RecruiterJob[]> {
    const data = await request<ApiJob[]>(
        `/jobs?status=all&recruiterId=${encodeURIComponent(recruiterId)}`
    );
    return data.map(toRecruiterJob);
}

export async function fetchJobPostingUsage(
    recruiterId: string
): Promise<JobPostingUsage> {
    return request<JobPostingUsage>(
        `/jobs/posting-usage?recruiterId=${encodeURIComponent(recruiterId)}`
    );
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
        description: job.description,
        category: job.category ?? "",
        posted: job.posted,
        tags: Array.from(new Set([job.type, job.workMode])),
    };
}

export async function fetchSeekerJobs(): Promise<SeekerJob[]> {
    const data = await request<ApiJob[]>("/jobs");
    return data
        .map(toRecruiterJob)
        .filter((job) => job.status === "Active")
        .map(toSeekerJob);
}

export async function createJob(
    input: NewJobInput,
    recruiterId?: string
): Promise<RecruiterJob> {
    const data = await request<ApiJob>("/jobs", {
        method: "POST",
        body: JSON.stringify({ ...input, recruiterId }),
    });
    return toRecruiterJob(data);
}

export async function updateJob(
    id: string,
    patch: JobPatch
): Promise<RecruiterJob> {
    const data = await request<ApiJob>(`/jobs/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(patch),
    });
    return toRecruiterJob(data);
}

export async function deleteJob(id: string): Promise<boolean> {
    await request(`/jobs/${encodeURIComponent(id)}`, { method: "DELETE" });
    return true;
}

export async function moderateJob(
    id: string,
    status: "Active" | "Flagged",
    adminId: string
): Promise<RecruiterJob> {
    const data = await request<ApiJob>(
        `/jobs/${encodeURIComponent(id)}/status`,
        {
            method: "PATCH",
            body: JSON.stringify({ status, adminId }),
        }
    );
    return toRecruiterJob(data);
}

export async function duplicateJob(
    id: string,
    recruiterId?: string
): Promise<RecruiterJob> {
    const data = await request<ApiJob>(
        `/jobs/${encodeURIComponent(id)}/duplicate`,
        {
            method: "POST",
            body: JSON.stringify({ recruiterId }),
        }
    );
    return toRecruiterJob(data);
}
