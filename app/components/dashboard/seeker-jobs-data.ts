"use client";

import * as React from "react";

export type { SeekerJob } from "@/lib/job-types";

const STORAGE_KEY = "hireloop.seeker.saved-jobs.v1";
const STORE_EVENT = "hireloop:saved-jobs-updated";

const seedSavedJobs: string[] = [];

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
