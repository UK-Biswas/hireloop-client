export const JOB_STATUSES = ["Active", "Paused", "Draft", "Closed"] as const;
export const EMPLOYMENT_TYPES = [
    "Full-time",
    "Part-time",
    "Contract",
    "Internship",
] as const;
export const WORK_MODES = ["Remote", "Hybrid", "On-site"] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export type NewJobInput = {
    title: string;
    company: string;
    location: string;
    type: string;
    workMode: string;
    salary: string;
    description: string;
};

export type RecruiterJob = NewJobInput & {
    id: string;
    status: JobStatus;
    applicants: number;
    posted: string;
};

export type JobPatch = Partial<NewJobInput & { status: JobStatus }>;

export type SeekerJob = {
    id: string;
    title: string;
    company: string;
    location: string;
    type: string;
    workMode: string;
    salary: string;
    posted: string;
    tags: string[];
};
