"use client";

import * as React from "react";

import type { NewJobInput } from "./AddJobDialog";

export type RecruiterJob = {
    id: string;
    title: string;
    company: string;
    location: string;
    type: string;
    workMode: string;
    salary: string;
    status: "Active" | "Paused" | "Draft";
    applicants: number;
    posted: string;
};

const STORAGE_KEY = "hireloop.recruiter.jobs.v1";
const STORE_EVENT = "hireloop:jobs-updated";

export const seedRecruiterJobs: RecruiterJob[] = [
    {
        id: "seed-1",
        title: "Senior Product Designer",
        company: "Nova Labs",
        location: "Remote",
        type: "Full-time",
        workMode: "Remote",
        salary: "$110k - $140k",
        status: "Active",
        applicants: 32,
        posted: "2 days ago",
    },
    {
        id: "seed-2",
        title: "Frontend Engineer",
        company: "Nova Labs",
        location: "New York, NY",
        type: "Full-time",
        workMode: "Hybrid",
        salary: "$120k - $160k",
        status: "Active",
        applicants: 48,
        posted: "5 days ago",
    },
    {
        id: "seed-3",
        title: "Growth Marketing Manager",
        company: "Nova Labs",
        location: "Austin, TX",
        type: "Full-time",
        workMode: "On-site",
        salary: "$85k - $105k",
        status: "Paused",
        applicants: 21,
        posted: "1 week ago",
    },
    {
        id: "seed-4",
        title: "Customer Success Lead",
        company: "Nova Labs",
        location: "Remote",
        type: "Full-time",
        workMode: "Remote",
        salary: "$70k - $90k",
        status: "Active",
        applicants: 12,
        posted: "2 weeks ago",
    },
];

let cachedRaw: string | null | undefined;
let cachedJobs: RecruiterJob[] = seedRecruiterJobs;

function readStorage(): string | null {
    try {
        return window.localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

function parseJobs(raw: string | null): RecruiterJob[] {
    if (!raw) {
        return seedRecruiterJobs;
    }

    try {
        const parsed = JSON.parse(raw);

        if (Array.isArray(parsed)) {
            return parsed as RecruiterJob[];
        }
    } catch {
        // Ignore malformed data and fall back to the seed list.
    }

    return seedRecruiterJobs;
}

function getSnapshot(): RecruiterJob[] {
    const raw = readStorage();

    if (raw === cachedRaw) {
        return cachedJobs;
    }

    cachedRaw = raw;
    cachedJobs = parseJobs(raw);
    return cachedJobs;
}

function getServerSnapshot(): RecruiterJob[] {
    return seedRecruiterJobs;
}

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(STORE_EVENT, callback);

    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(STORE_EVENT, callback);
    };
}

function storeJobs(jobs: RecruiterJob[]) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch {
        // The in-memory list still updates when storage is unavailable.
    }

    cachedRaw = undefined;
    window.dispatchEvent(new Event(STORE_EVENT));
}

export function useRecruiterJobs() {
    return React.useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );
}

export function addRecruiterJob(input: NewJobInput) {
    const job: RecruiterJob = {
        id:
            typeof crypto !== "undefined" && "randomUUID" in crypto
                ? crypto.randomUUID()
                : `job-${Date.now()}`,
        title: input.title,
        company: input.company || "Nova Labs",
        location: input.location,
        type: input.type,
        workMode: input.workMode,
        salary: input.salary,
        status: "Active",
        applicants: 0,
        posted: "Just now",
    };

    storeJobs([job, ...getSnapshot()]);
    return job;
}

export function updateRecruiterJob(
    id: string,
    patch: Partial<Pick<RecruiterJob, "status">>
) {
    storeJobs(
        getSnapshot().map((job) =>
            job.id === id ? { ...job, ...patch } : job
        )
    );
}
