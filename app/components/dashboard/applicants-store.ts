"use client";

import * as React from "react";

import {
    seedApplicants,
    type ApplicantStage,
    type RecruiterApplicant,
} from "./applicants-data";

const STORAGE_KEY = "hireloop.recruiter.applicants.v1";
const STORE_EVENT = "hireloop:applicants-updated";

let cachedRaw: string | null | undefined;
let cachedApplicants: RecruiterApplicant[] = seedApplicants;

function readStorage(): string | null {
    try {
        return window.localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

function parseApplicants(raw: string | null): RecruiterApplicant[] {
    if (!raw) {
        return seedApplicants;
    }

    try {
        const parsed = JSON.parse(raw);

        if (Array.isArray(parsed)) {
            return parsed as RecruiterApplicant[];
        }
    } catch {
        // Fall back to the seed list on malformed data.
    }

    return seedApplicants;
}

function getSnapshot(): RecruiterApplicant[] {
    const raw = readStorage();

    if (raw === cachedRaw) {
        return cachedApplicants;
    }

    cachedRaw = raw;
    cachedApplicants = parseApplicants(raw);
    return cachedApplicants;
}

function getServerSnapshot(): RecruiterApplicant[] {
    return seedApplicants;
}

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(STORE_EVENT, callback);

    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(STORE_EVENT, callback);
    };
}

function storeApplicants(applicants: RecruiterApplicant[]) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applicants));
    } catch {
        // In-memory state still updates when storage is unavailable.
    }

    cachedRaw = undefined;
    window.dispatchEvent(new Event(STORE_EVENT));
}

export function useRecruiterApplicants() {
    return React.useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );
}

export function updateApplicantStage(id: string, stage: ApplicantStage) {
    storeApplicants(
        getSnapshot().map((applicant) =>
            applicant.id === id ? { ...applicant, stage } : applicant
        )
    );
}
