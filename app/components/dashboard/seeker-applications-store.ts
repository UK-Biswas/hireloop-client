"use client";

import * as React from "react";

import {
    fetchUserApplications,
    type ApplicationSchedule,
    type ApplicationScheduleKey,
    type RecruiterApplicationRecord,
    type StageOutcomeKey,
    type StageOutcomes,
} from "@/lib/applications-api";

export const SEEKER_APPLICATION_STAGES = [
    "Applied",
    "Screening",
    "Interview",
    "Offer",
    "Hired",
    "Rejected",
] as const;

export type SeekerApplicationStage =
    (typeof SEEKER_APPLICATION_STAGES)[number];

export type SeekerApplication = {
    id: string;
    company: string;
    role: string;
    location: string;
    applied: string;
    appliedAt: string;
    status: SeekerApplicationStage;
    schedule: ApplicationSchedule;
    outcomes: StageOutcomes;
};

const STAGE_SCHEDULE_KEYS: Record<
    SeekerApplicationStage,
    ApplicationScheduleKey
> = {
    Applied: "screening",
    Screening: "screening",
    Interview: "interview",
    Offer: "offer",
    Hired: "hired",
    Rejected: "rejected",
};

const SCHEDULE_LABELS: Record<ApplicationScheduleKey, string> = {
    screening: "Screening",
    interview: "Interview",
    offer: "Offer",
    hired: "Hired",
    rejected: "Rejected",
};

const SCHEDULE_KEYS = Object.keys(
    SCHEDULE_LABELS
) as ApplicationScheduleKey[];

export function normalizeSeekerStage(status?: string): SeekerApplicationStage {
    if (!status || status === "New" || status === "Applied") {
        return "Applied";
    }

    return (SEEKER_APPLICATION_STAGES as readonly string[]).includes(status)
        ? (status as SeekerApplicationStage)
        : "Applied";
}

export function formatApplicationDate(value?: string) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export function formatScheduledDateTime(value?: string | null) {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

export function toSeekerApplication(
    record: RecruiterApplicationRecord
): SeekerApplication {
    const job = record.job;

    return {
        id: record._id,
        company: record.jobCompany || job?.company || "Company",
        role: record.jobTitle || job?.title || "Role",
        location: job?.location || job?.workMode || "—",
        applied: formatApplicationDate(record.createdAt),
        appliedAt: record.createdAt ?? "",
        status: normalizeSeekerStage(record.status),
        schedule: record.schedule ?? {},
        outcomes: record.outcomes ?? {},
    };
}

/**
 * Short summary of the recruiter's recorded attendance / pass result, so the
 * seeker can see whether an interview was attended and whether they passed.
 */
export function getApplicationOutcomeSummary(
    application: SeekerApplication
): string | null {
    const currentKey: Partial<
        Record<SeekerApplicationStage, StageOutcomeKey>
    > = {
        Screening: "screening",
        Interview: "interview",
        Offer: "offer",
    };
    const order: StageOutcomeKey[] = [];

    const pushKey = (key: StageOutcomeKey | undefined) => {
        if (key && !order.includes(key)) {
            order.push(key);
        }
    };

    pushKey(currentKey[application.status]);

    for (const key of ["interview", "screening", "offer"] as const) {
        pushKey(key);
    }

    for (const key of order) {
        const outcome = application.outcomes?.[key];

        if (!outcome) {
            continue;
        }

        const parts: string[] = [];

        if (
            key !== "offer" &&
            outcome.attended &&
            outcome.attended !== "pending"
        ) {
            parts.push(
                outcome.attended === "attended" ? "Attended" : "No-show"
            );
        }

        if (outcome.passed && outcome.passed !== "pending") {
            if (key === "offer") {
                parts.push(
                    outcome.passed === "passed"
                        ? "Offer accepted"
                        : "Offer declined"
                );
            } else {
                parts.push(
                    outcome.passed === "passed"
                        ? "Passed"
                        : "Not passed"
                );
            }
        }

        if (parts.length > 0) {
            return `${SCHEDULE_LABELS[key]}: ${parts.join(" · ")}`;
        }
    }

    return null;
}

export type ApplicationScheduleInfo = {
    label: string;
    date: Date;
    formatted: string;
};

/**
 * The schedule the seeker should see next for one application. Prefers the
 * time for the application's current stage, then the earliest future date.
 */
export function getApplicationScheduleInfo(
    application: SeekerApplication
): ApplicationScheduleInfo | null {
    const candidates: { key: ApplicationScheduleKey; date: Date }[] = [];

    for (const key of SCHEDULE_KEYS) {
        const raw = application.schedule?.[key];

        if (!raw) {
            continue;
        }

        const date = new Date(raw);

        if (!Number.isNaN(date.getTime())) {
            candidates.push({ key, date });
        }
    }

    if (candidates.length === 0) {
        return null;
    }

    const preferredKey = STAGE_SCHEDULE_KEYS[application.status];
    const preferred = candidates.find((item) => item.key === preferredKey);
    const now = Date.now();
    const upcoming = candidates
        .filter((item) => item.date.getTime() >= now)
        .sort((a, b) => a.date.getTime() - b.date.getTime())[0];
    const earliest = [...candidates].sort(
        (a, b) => a.date.getTime() - b.date.getTime()
    )[0];
    const chosen = preferred ?? upcoming ?? earliest;

    return {
        label: SCHEDULE_LABELS[chosen.key],
        date: chosen.date,
        formatted:
            formatScheduledDateTime(chosen.date.toISOString()) ?? "—",
    };
}

export type UpcomingApplicationEvent = {
    application: SeekerApplication;
    label: string;
    date: Date;
    formatted: string;
};

export function getUpcomingApplicationEvents(
    applications: SeekerApplication[]
): UpcomingApplicationEvent[] {
    const events: UpcomingApplicationEvent[] = [];

    for (const application of applications) {
        for (const key of SCHEDULE_KEYS) {
            const raw = application.schedule?.[key];

            if (!raw) {
                continue;
            }

            const date = new Date(raw);

            if (Number.isNaN(date.getTime())) {
                continue;
            }

            events.push({
                application,
                label: SCHEDULE_LABELS[key],
                date,
                formatted:
                    formatScheduledDateTime(date.toISOString()) ?? "—",
            });
        }
    }

    return events.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export type SeekerApplicationsState = {
    applications: SeekerApplication[];
    loading: boolean;
    error: string | null;
};

const SEEKER_APPLICATIONS_REFRESH_MS = 5_000;

/**
 * Loads the signed-in seeker's own applications with their latest pipeline
 * status and recruiter-scheduled dates. Polls in the background so recruiter
 * changes appear live without a manual reload.
 */
export function useSeekerApplications(
    userId: string | null | undefined
): SeekerApplicationsState {
    const [state, setState] = React.useState<{
        key: string | null;
        applications: SeekerApplication[];
        error: string | null;
    }>({ key: null, applications: [], error: null });

    React.useEffect(() => {
        if (!userId) {
            return;
        }

        let cancelled = false;

        function load() {
            fetchUserApplications(userId as string)
                .then((records) => {
                    if (cancelled) {
                        return;
                    }

                    setState({
                        key: userId as string,
                        applications: records.map(toSeekerApplication),
                        error: null,
                    });
                })
                .catch((err) => {
                    if (cancelled) {
                        return;
                    }

                    setState((current) =>
                        current.key === userId
                            ? {
                                  ...current,
                                  error:
                                      err instanceof Error
                                          ? err.message
                                          : "Unable to load your applications.",
                              }
                            : {
                                  key: userId as string,
                                  applications: [],
                                  error:
                                      err instanceof Error
                                          ? err.message
                                          : "Unable to load your applications.",
                              }
                    );
                });
        }

        load();

        const interval = window.setInterval(
            load,
            SEEKER_APPLICATIONS_REFRESH_MS
        );
        const handleFocus = () => load();
        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                load();
            }
        };

        window.addEventListener("focus", handleFocus);
        document.addEventListener("visibilitychange", handleVisibility);

        return () => {
            cancelled = true;
            window.clearInterval(interval);
            window.removeEventListener("focus", handleFocus);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, [userId]);

    const ready = Boolean(userId) && state.key === userId;

    return {
        applications: ready ? state.applications : [],
        loading: Boolean(userId) && !ready,
        error: ready ? state.error : null,
    };
}
