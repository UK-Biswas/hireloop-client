"use client";

import * as React from "react";

import {
    fetchRecruiterApplications,
    updateApplicationOutcomes,
    updateApplicationRecord,
    updateApplicationSchedule,
    updateApplicationStatus,
    type ApplicationSchedule,
    type RecruiterApplicationRecord,
    type StageOutcomes,
} from "@/lib/applications-api";

import {
    APPLICANT_STAGES,
    type ApplicantStage,
    type RecruiterApplicant,
} from "./applicants-data";

const STAGE_SET = new Set<string>(APPLICANT_STAGES);

function formatRelativeDate(value?: string) {
    if (!value) {
        return "just now";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "recently";
    }

    const diffMs = Date.now() - date.getTime();
    const minutes = Math.floor(diffMs / 60_000);

    if (minutes < 1) {
        return "just now";
    }

    if (minutes < 60) {
        return `${minutes} min ago`;
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
        return `${hours} hour${hours === 1 ? "" : "s"} ago`;
    }

    const days = Math.floor(hours / 24);

    if (days < 7) {
        return `${days} day${days === 1 ? "" : "s"} ago`;
    }

    const weeks = Math.floor(days / 7);

    if (weeks < 5) {
        return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
    }

    const months = Math.floor(days / 30);

    if (months < 12) {
        return `${months} month${months === 1 ? "" : "s"} ago`;
    }

    const years = Math.floor(days / 365);

    return `${years} year${years === 1 ? "" : "s"} ago`;
}

/**
 * The API stores a plain `status` string. Older applications use "Applied",
 * while newer ones use the pipeline stage names directly.
 */
export function toApplicantStage(status?: string): ApplicantStage {
    if (status && STAGE_SET.has(status)) {
        return status as ApplicantStage;
    }

    return "New";
}

export function toRecruiterApplicant(
    record: RecruiterApplicationRecord
): RecruiterApplicant {
    const job = record.job;
    const note = record.note?.trim() ?? "";
    const stage = toApplicantStage(record.status);
    const applied = formatRelativeDate(record.createdAt);
    const name =
        record.applicantName ||
        record.applicant?.name ||
        record.email?.split("@")[0] ||
        "Applicant";

    const timeline = [
        {
            date: applied,
            label: "Application received",
            detail: "Applied through HireLoop.",
        },
    ];

    if (stage !== "New") {
        timeline.push({
            date: formatRelativeDate(record.updatedAt ?? record.createdAt),
            label: `Moved to ${stage}`,
            detail: "Updated by the hiring team.",
        });
    }

    return {
        id: record._id,
        name,
        email: record.email || record.applicant?.email || "",
        phone: record.phone || "",
        role: record.jobTitle || job?.title || "Role",
        company: record.jobCompany || job?.company || "Company",
        location: job?.location || "Not specified",
        stage,
        applied,
        source: "HireLoop",
        summary:
            note || "No cover letter was included with this application.",
        skills: [],
        experience: [],
        education: [],
        resume: record.resumeName || "No resume attached",
        coverLetter:
            note || "No cover letter was included with this application.",
        timeline,
        schedule: record.schedule ?? {},
        outcomes: record.outcomes ?? {},
    };
}

export type RecruiterApplicationsState = {
    applicants: RecruiterApplicant[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
};

/**
 * Loads applications for the jobs owned by the signed-in recruiter. The API
 * filters by `recruiterId`, so a recruiter never sees another recruiter's
 * candidates.
 */
export function useRecruiterApplications(
    recruiterId: string | null | undefined
): RecruiterApplicationsState {
    const [state, setState] = React.useState<{
        key: string | null;
        applicants: RecruiterApplicant[];
        error: string | null;
    }>({ key: null, applicants: [], error: null });

    React.useEffect(() => {
        if (!recruiterId) {
            return;
        }

        let cancelled = false;

        fetchRecruiterApplications(recruiterId)
            .then((records) => {
                if (cancelled) {
                    return;
                }

                setState({
                    key: recruiterId,
                    applicants: records.map(toRecruiterApplicant),
                    error: null,
                });
            })
            .catch((err) => {
                if (cancelled) {
                    return;
                }

                setState({
                    key: recruiterId,
                    applicants: [],
                    error:
                        err instanceof Error
                            ? err.message
                            : "Unable to load applications.",
                });
            });

        return () => {
            cancelled = true;
        };
    }, [recruiterId]);

    const refresh = React.useCallback(async () => {
        if (!recruiterId) {
            return;
        }

        try {
            const records = await fetchRecruiterApplications(recruiterId);

            setState({
                key: recruiterId,
                applicants: records.map(toRecruiterApplicant),
                error: null,
            });
        } catch (err) {
            setState({
                key: recruiterId,
                applicants: [],
                error:
                    err instanceof Error
                        ? err.message
                        : "Unable to load applications.",
            });
        }
    }, [recruiterId]);

    const ready = Boolean(recruiterId) && state.key === recruiterId;

    return {
        applicants: ready ? state.applicants : [],
        loading: Boolean(recruiterId) && !ready,
        error: ready ? state.error : null,
        refresh,
    };
}

export async function updateApplicantStage(
    id: string,
    stage: ApplicantStage,
    recruiterId: string | null | undefined
) {
    if (!recruiterId) {
        throw new Error("Sign in as a recruiter to manage applications.");
    }

    await updateApplicationStatus(id, stage, recruiterId);
}

export async function updateApplicantSchedule(
    id: string,
    schedule: ApplicationSchedule,
    recruiterId: string | null | undefined
) {
    if (!recruiterId) {
        throw new Error("Sign in as a recruiter to manage applications.");
    }

    await updateApplicationSchedule(id, schedule, recruiterId);
}

export async function updateApplicantOutcomes(
    id: string,
    outcomes: StageOutcomes,
    recruiterId: string | null | undefined
) {
    if (!recruiterId) {
        throw new Error("Sign in as a recruiter to manage applications.");
    }

    return updateApplicationOutcomes(id, outcomes, recruiterId);
}

export async function updateApplicantScheduleAndOutcomes(
    id: string,
    patch: {
        schedule: ApplicationSchedule;
        outcomes: StageOutcomes;
    },
    recruiterId: string | null | undefined
) {
    if (!recruiterId) {
        throw new Error("Sign in as a recruiter to manage applications.");
    }

    return updateApplicationRecord(id, patch, recruiterId);
}
