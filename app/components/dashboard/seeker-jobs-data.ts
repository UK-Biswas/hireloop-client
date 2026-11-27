"use client";

import * as React from "react";

export type SeekerJob = {
    id: string;
    title: string;
    company: string;
    location: string;
    type: string;
    workMode: "Remote" | "Hybrid" | "On-site";
    salary: string;
    posted: string;
    tags: string[];
};

export const seekerJobs: SeekerJob[] = [
    {
        id: "notion-product-designer",
        title: "Product Designer",
        company: "Notion",
        location: "Remote",
        type: "Full-time",
        workMode: "Remote",
        salary: "$120k - $150k",
        posted: "1 day ago",
        tags: ["Figma", "Design systems", "SaaS"],
    },
    {
        id: "figma-design-systems",
        title: "Design Systems Lead",
        company: "Figma",
        location: "Hybrid · San Francisco",
        type: "Full-time",
        workMode: "Hybrid",
        salary: "$140k - $170k",
        posted: "2 days ago",
        tags: ["Leadership", "Tokens", "React"],
    },
    {
        id: "airbnb-senior-ux",
        title: "Senior UX Designer",
        company: "Airbnb",
        location: "Remote",
        type: "Contract",
        workMode: "Remote",
        salary: "$130k - $160k",
        posted: "3 days ago",
        tags: ["Research", "Prototyping", "Mobile"],
    },
    {
        id: "linear-product-designer",
        title: "Senior Product Designer",
        company: "Linear",
        location: "Remote",
        type: "Full-time",
        workMode: "Remote",
        salary: "$125k - $155k",
        posted: "4 days ago",
        tags: ["Craft", "Web app", "Motion"],
    },
    {
        id: "vercel-frontend",
        title: "Frontend Engineer",
        company: "Vercel",
        location: "Hybrid · New York, NY",
        type: "Full-time",
        workMode: "Hybrid",
        salary: "$135k - $175k",
        posted: "5 days ago",
        tags: ["Next.js", "TypeScript", "DX"],
    },
    {
        id: "stripe-product-designer",
        title: "Product Designer",
        company: "Stripe",
        location: "On-site · Austin, TX",
        type: "Full-time",
        workMode: "On-site",
        salary: "$128k - $158k",
        posted: "1 week ago",
        tags: ["Fintech", "B2B", "Data viz"],
    },
    {
        id: "loom-ux-researcher",
        title: "UX Researcher",
        company: "Loom",
        location: "Remote",
        type: "Part-time",
        workMode: "Remote",
        salary: "$90k - $110k",
        posted: "1 week ago",
        tags: ["Interviews", "Synthesis", "Product"],
    },
    {
        id: "browser-company-designer",
        title: "Brand & Product Designer",
        company: "The Browser Company",
        location: "Hybrid · New York, NY",
        type: "Full-time",
        workMode: "Hybrid",
        salary: "$118k - $148k",
        posted: "2 weeks ago",
        tags: ["Brand", "UI", "Storytelling"],
    },
];

export const seekerJobById = (id: string) =>
    seekerJobs.find((job) => job.id === id);

const STORAGE_KEY = "hireloop.seeker.saved-jobs.v1";
const STORE_EVENT = "hireloop:saved-jobs-updated";

const seedSavedJobs = ["notion-product-designer", "figma-design-systems"];

let cachedRaw: string | null | undefined;
let cachedIds: string[] = seedSavedJobs;

function readStorage(): string | null {
    try {
        return window.localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

function parseIds(raw: string | null): string[] {
    if (!raw) {
        return seedSavedJobs;
    }

    try {
        const parsed = JSON.parse(raw);

        if (Array.isArray(parsed)) {
            return parsed.filter((id): id is string => typeof id === "string");
        }
    } catch {
        // Fall back to the seed list on malformed data.
    }

    return seedSavedJobs;
}

function getSnapshot(): string[] {
    const raw = readStorage();

    if (raw === cachedRaw) {
        return cachedIds;
    }

    cachedRaw = raw;
    cachedIds = parseIds(raw);
    return cachedIds;
}

function getServerSnapshot(): string[] {
    return seedSavedJobs;
}

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(STORE_EVENT, callback);

    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(STORE_EVENT, callback);
    };
}

function storeIds(ids: string[]) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
        // In-memory state still updates when storage is unavailable.
    }

    cachedRaw = undefined;
    window.dispatchEvent(new Event(STORE_EVENT));
}

export function useSavedJobIds() {
    return React.useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );
}

export function toggleSavedJob(id: string) {
    const current = getSnapshot();
    const next = current.includes(id)
        ? current.filter((savedId) => savedId !== id)
        : [...current, id];

    storeIds(next);
    return next.includes(id);
}

export function removeSavedJob(id: string) {
    storeIds(getSnapshot().filter((savedId) => savedId !== id));
}
