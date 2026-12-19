"use client";

import * as React from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    BriefcaseBusiness,
    CalendarClock,
    CalendarDays,
    CheckCircle2,
    Download,
    FileText,
    GraduationCap,
    Mail,
    MapPin,
    Phone,
    Sparkles,
    UserRound,
    X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import type {
    ApplicationSchedule,
    ApplicationScheduleKey,
    StageAttendance,
    StageOutcomeKey,
    StageOutcomes,
    StageResult,
} from "@/lib/applications-api";

import {
    type ApplicantStage,
    type RecruiterApplicant,
} from "./applicants-data";
import {
    updateApplicantScheduleAndOutcomes,
    updateApplicantStage,
    useRecruiterApplications,
} from "./applicants-store";
import {
    EmptyState,
    Field,
    inputClass,
    primaryButtonClass,
    secondaryButtonClass,
    subtleButtonClass,
    Toast,
} from "./page-kit";
import {
    InitialsAvatar,
    PageHeading,
    Panel,
    StatCard,
    StatusPill,
} from "./ui";

const stageOrder: ApplicantStage[] = [
    "New",
    "Screening",
    "Interview",
    "Offer",
    "Hired",
];

function getNextStage(stage: ApplicantStage): ApplicantStage | null {
    const index = stageOrder.indexOf(stage);

    if (index === -1 || index === stageOrder.length - 1) {
        return null;
    }

    return stageOrder[index + 1];
}

const outcomeStageByStage: Partial<
    Record<ApplicantStage, StageOutcomeKey>
> = {
    Screening: "screening",
    Interview: "interview",
    Offer: "offer",
};

function getStageOutcomeKey(stage: ApplicantStage) {
    return outcomeStageByStage[stage] ?? null;
}

function hasPassedCurrentStage(applicant: RecruiterApplicant) {
    const key = getStageOutcomeKey(applicant.stage);

    if (!key) {
        return true;
    }

    return applicant.outcomes?.[key]?.passed === "passed";
}

export function RecruiterApplicantDetails({ id }: { id: string }) {
    const { data: session, isPending: sessionLoading } = useSession();
    const recruiterId = session?.user?.id ?? null;
    const {
        applicants,
        loading,
        error,
        refresh,
    } = useRecruiterApplications(recruiterId);
    const applicant = applicants.find((item) => item.id === id);
    const [notice, setNotice] = React.useState<string | null>(null);
    const [pending, setPending] = React.useState(false);

    if (sessionLoading || loading) {
        return (
            <div className="space-y-6">
                <BackLink />
                <Panel title="Candidate" contentClassName="pt-4">
                    <EmptyState
                        icon={UserRound}
                        title="Loading candidate"
                        description="Fetching this application from your job postings."
                    />
                </Panel>
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-6">
                <BackLink />
                <Panel title="Candidate" contentClassName="pt-4">
                    <EmptyState
                        icon={UserRound}
                        title="Could not load candidate"
                        description={error}
                        action={
                            <Link
                                href="/dashboard/recruiter/applications"
                                className={primaryButtonClass}
                            >
                                Back to applications
                            </Link>
                        }
                    />
                </Panel>
            </div>
        );
    }

    if (!applicant) {
        return (
            <div className="space-y-6">
                <BackLink />
                <Panel
                    title="Candidate not found"
                    contentClassName="pt-4"
                >
                    <EmptyState
                        icon={UserRound}
                        title="This candidate is unavailable"
                        description="The application may have been removed or belongs to another recruiter."
                        action={
                            <Link
                                href="/dashboard/recruiter/applications"
                                className={primaryButtonClass}
                            >
                                Back to applications
                            </Link>
                        }
                    />
                </Panel>
            </div>
        );
    }

    const nextStage = getNextStage(applicant.stage);
    const stagePassed = hasPassedCurrentStage(applicant);

    async function moveTo(stage: ApplicantStage, message: string) {
        if (!applicant || !recruiterId || pending) {
            return;
        }

        setPending(true);
        setNotice(null);

        try {
            await updateApplicantStage(applicant.id, stage, recruiterId);
            await refresh();
            setNotice(message);
        } catch (err) {
            setNotice(
                err instanceof Error
                    ? err.message
                    : "Unable to update the application."
            );
        } finally {
            setPending(false);
        }
    }

    function advance() {
        if (!applicant || !nextStage) {
            return;
        }

        if (!stagePassed) {
            setNotice(
                `${applicant.name} must be marked as passed before moving to ${nextStage}.`
            );
            return;
        }

        void moveTo(nextStage, `${applicant.name} moved to ${nextStage}.`);
    }

    function reject() {
        if (!applicant) {
            return;
        }

        void moveTo("Rejected", `${applicant.name} marked as rejected.`);
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Candidate profile"
                title={applicant.name}
                description={`${applicant.role} · ${applicant.company}`}
                action={
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/dashboard/recruiter/applications"
                            className={secondaryButtonClass}
                        >
                            <ArrowLeft className="size-3.5" />
                            Back
                        </Link>
                        <button
                            type="button"
                            onClick={reject}
                            disabled={applicant.stage === "Rejected" || pending}
                            className={cn(
                                secondaryButtonClass,
                                "border-rose-400/20 text-rose-300 hover:bg-rose-400/10 hover:text-rose-200"
                            )}
                        >
                            <X className="size-3.5" />
                            Reject
                        </button>
                        <button
                            type="button"
                            onClick={advance}
                            disabled={!nextStage || pending || !stagePassed}
                            title={
                                nextStage && !stagePassed
                                    ? "Mark this stage as passed before advancing"
                                    : undefined
                            }
                            className={primaryButtonClass}
                        >
                            <ArrowRight className="size-3.5" />
                            {nextStage ? `Move to ${nextStage}` : "Stage complete"}
                        </button>
                    </div>
                }
            />

            <Toast message={notice} />

            <ProfileHeader applicant={applicant} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Pipeline stage"
                    value={applicant.stage}
                    detail={
                        nextStage
                            ? `Next: ${nextStage}`
                            : "No further stages"
                    }
                    icon={Sparkles}
                    accent="purple"
                />
                <StatCard
                    label="Applied"
                    value={applicant.applied}
                    detail={`Source: ${applicant.source}`}
                    icon={CalendarDays}
                    accent="blue"
                />
                <StatCard
                    label="Open role"
                    value={applicant.role}
                    detail={applicant.company}
                    icon={BriefcaseBusiness}
                    accent="pink"
                />
                <StatCard
                    label="Experience"
                    value={`${applicant.experience.length} role${applicant.experience.length === 1 ? "" : "s"}`}
                    detail={applicant.education[0]?.degree ?? "Education not listed"}
                    icon={GraduationCap}
                    accent="green"
                />
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <div className="flex flex-col gap-6">
                    <Panel
                        title="Application summary"
                        description="Why this candidate applied"
                        contentClassName="pt-4"
                    >
                        <p className="font-inter text-sm leading-relaxed text-[#a1a4aa]">
                            {applicant.summary}
                        </p>
                    </Panel>

                    {applicant.experience.length > 0 ? (
                        <Panel
                            title="Experience"
                            description={`${applicant.experience.length} role${applicant.experience.length === 1 ? "" : "s"} on record`}
                            contentClassName="space-y-4 pt-4"
                        >
                        {applicant.experience.map((role) => (
                            <div
                                key={`${role.company}-${role.title}`}
                                className="rounded-lg border border-white/[0.06] bg-[#0f0f11] p-3.5"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <p className="font-inter text-sm font-semibold text-[#f4f4f5]">
                                            {role.title}
                                        </p>
                                        <p className="font-inter text-xs text-[#a1a4aa]">
                                            {role.company}
                                        </p>
                                    </div>
                                    <span className="font-inter text-[10px] text-[#7c7f87]">
                                        {role.period}
                                    </span>
                                </div>
                                <p className="mt-2 font-inter text-xs leading-relaxed text-[#7c7f87]">
                                    {role.summary}
                                </p>
                            </div>
                        ))}
                        </Panel>
                    ) : null}

                    <Panel
                        title="Cover letter"
                        description="Submitted with the application"
                        contentClassName="pt-4"
                    >
                        <p className="font-inter text-sm leading-relaxed text-[#a1a4aa]">
                            {applicant.coverLetter}
                        </p>
                    </Panel>

                    <Panel
                        title="Application timeline"
                        description="Everything that has happened so far"
                        contentClassName="pt-4"
                    >
                        <ol className="space-y-4">
                            {applicant.timeline.map((entry, index) => (
                                <li
                                    key={`${entry.date}-${entry.label}`}
                                    className="relative flex gap-3 pl-1"
                                >
                                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-[#5c53fe]/30 bg-[#5c53fe]/15">
                                        <CheckCircle2 className="size-3 text-[#a49eff]" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                                {entry.label}
                                            </p>
                                            <span className="font-inter text-[10px] text-[#7c7f87]">
                                                {entry.date}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 font-inter text-[11px] text-[#7c7f87]">
                                            {entry.detail}
                                        </p>
                                    </div>
                                    {index < applicant.timeline.length - 1 ? (
                                        <span className="absolute top-6 left-3.5 h-[calc(100%-8px)] w-px bg-white/[0.06]" />
                                    ) : null}
                                </li>
                            ))}
                        </ol>
                    </Panel>
                </div>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Contact"
                        description="How to reach this candidate"
                        contentClassName="space-y-3 pt-4"
                    >
                        <ContactRow
                            icon={Mail}
                            label="Email"
                            value={applicant.email || "Not provided"}
                            href={
                                applicant.email
                                    ? `mailto:${applicant.email}`
                                    : undefined
                            }
                        />
                        <ContactRow
                            icon={Phone}
                            label="Phone"
                            value={applicant.phone || "Not provided"}
                            href={
                                applicant.phone
                                    ? `tel:${applicant.phone.replace(/[^\d+]/g, "")}`
                                    : undefined
                            }
                        />
                        <ContactRow
                            icon={MapPin}
                            label="Location"
                            value={applicant.location}
                        />
                    </Panel>

                    <Panel
                        title="Application details"
                        description="Submitted information"
                        contentClassName="space-y-3 pt-4"
                    >
                        <DetailRow label="Role" value={applicant.role} />
                        <DetailRow label="Company" value={applicant.company} />
                        <DetailRow label="Applied" value={applicant.applied} />
                        <DetailRow label="Source" value={applicant.source} />
                        <div className="flex items-center justify-between gap-3">
                            <span className="font-inter text-[11px] text-[#7c7f87]">
                                Stage
                            </span>
                            <StatusPill status={applicant.stage} />
                        </div>
                    </Panel>

                    <SchedulePanel
                        key={applicant.id}
                        applicant={applicant}
                        recruiterId={recruiterId}
                        onSaved={refresh}
                    />

                    {applicant.skills.length > 0 ? (
                        <Panel
                            title="Skills"
                            description="Highlighted by the candidate"
                            contentClassName="pt-4"
                        >
                            <div className="flex flex-wrap gap-1.5">
                                {applicant.skills.map((skill) => (
                                    <span
                                        key={skill}
                                        className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-inter text-[10px] text-[#a1a4aa]"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </Panel>
                    ) : null}

                    {applicant.education.length > 0 ? (
                        <Panel
                            title="Education"
                            description="Highest qualification"
                            contentClassName="space-y-3 pt-4"
                        >
                            {applicant.education.map((entry) => (
                                <div
                                    key={`${entry.school}-${entry.degree}`}
                                >
                                    <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                        {entry.degree}
                                    </p>
                                    <p className="font-inter text-[11px] text-[#7c7f87]">
                                        {entry.school} · {entry.period}
                                    </p>
                                </div>
                            ))}
                        </Panel>
                    ) : null}

                    <Panel
                        title="Resume"
                        description="Attached to this application"
                        contentClassName="pt-4"
                    >
                        <div className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a49eff]">
                                <FileText className="size-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-inter text-xs font-semibold text-[#f4f4f5]">
                                    {applicant.resume}
                                </p>
                                <p className="font-inter text-[10px] text-[#7c7f87]">
                                    PDF · uploaded with application
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    setNotice(
                                        "Resume downloads will be available once file storage is connected."
                                    )
                                }
                                className={subtleButtonClass}
                            >
                                <Download className="size-3" />
                                Download
                            </button>
                        </div>
                        {applicant.portfolio ? (
                            <p className="mt-3 font-inter text-[11px] text-[#7c7f87]">
                                Portfolio:{" "}
                                <span className="text-[#a49eff]">
                                    {applicant.portfolio}
                                </span>
                            </p>
                        ) : null}
                    </Panel>
                </div>
            </div>
        </div>
    );
}

function BackLink() {
    return (
        <Link
            href="/dashboard/recruiter/applications"
            className="inline-flex items-center gap-1.5 font-inter text-[11px] font-semibold text-[#a49eff] transition-colors hover:text-white"
        >
            <ArrowLeft className="size-3.5" />
            Back to applications
        </Link>
    );
}

function ProfileHeader({ applicant }: { applicant: RecruiterApplicant }) {
    return (
        <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#141416]">
            <div className="h-20 bg-[linear-gradient(120deg,rgba(92,83,254,0.35),rgba(220,2,206,0.18))]" />
            <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-end gap-4">
                    <InitialsAvatar
                        name={applicant.name}
                        className="-mt-8 size-16 rounded-2xl text-lg ring-4 ring-[#141416]"
                    />
                    <div className="min-w-0 pb-1">
                        <h2 className="truncate font-manrope text-lg font-semibold text-[#f4f4f5]">
                            {applicant.name}
                        </h2>
                        <p className="truncate font-inter text-xs text-[#a1a4aa]">
                            {applicant.role} · {applicant.company}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 pb-1">
                    <StatusPill status={applicant.stage} />
                    <span className="font-inter text-[11px] text-[#7c7f87]">
                        Applied {applicant.applied}
                    </span>
                </div>
            </div>
        </section>
    );
}

function ContactRow({
    icon: Icon,
    label,
    value,
    href,
}: {
    icon: typeof Mail;
    label: string;
    value: string;
    href?: string;
}) {
    const content = (
        <>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a49eff]">
                <Icon className="size-3.5" />
            </span>
            <div className="min-w-0">
                <p className="font-inter text-[10px] text-[#7c7f87]">{label}</p>
                <p className="truncate font-inter text-xs text-[#f4f4f5]">
                    {value}
                </p>
            </div>
        </>
    );

    if (href) {
        return (
            <a
                href={href}
                className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-[#0f0f11] p-2.5 transition-colors hover:border-[#5c53fe]/30"
            >
                {content}
            </a>
        );
    }

    return (
        <div className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-[#0f0f11] p-2.5">
            {content}
        </div>
    );
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="font-inter text-[11px] text-[#7c7f87]">
                {label}
            </span>
            <span className="truncate text-right font-inter text-xs text-[#f4f4f5]">
                {value}
            </span>
        </div>
    );
}

const scheduleStages: {
    key: ApplicationScheduleKey;
    label: string;
    outcomeKey?: StageOutcomeKey;
}[] = [
    { key: "screening", label: "Screening time", outcomeKey: "screening" },
    { key: "interview", label: "Interview time", outcomeKey: "interview" },
    { key: "offer", label: "Offer time", outcomeKey: "offer" },
    { key: "hired", label: "Hired / joining time" },
    { key: "rejected", label: "Rejected time" },
];

type OutcomeDraft = {
    screening: { attended: StageAttendance; passed: StageResult };
    interview: { attended: StageAttendance; passed: StageResult };
    offer: { attended: StageAttendance; passed: StageResult };
};

function toLocalDateTimeInput(value?: string | null) {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    const pad = (part: number) => String(part).padStart(2, "0");

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
        date.getDate()
    )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function SchedulePanel({
    applicant,
    recruiterId,
    onSaved,
}: {
    applicant: RecruiterApplicant;
    recruiterId: string | null;
    onSaved: () => Promise<void>;
}) {
    const [draft, setDraft] = React.useState<
        Record<ApplicationScheduleKey, string>
    >(() => ({
        screening: toLocalDateTimeInput(applicant.schedule?.screening),
        interview: toLocalDateTimeInput(applicant.schedule?.interview),
        offer: toLocalDateTimeInput(applicant.schedule?.offer),
        hired: toLocalDateTimeInput(applicant.schedule?.hired),
        rejected: toLocalDateTimeInput(applicant.schedule?.rejected),
    }));
    const [outcomes, setOutcomes] = React.useState<OutcomeDraft>(() => ({
        screening: {
            attended: applicant.outcomes?.screening?.attended ?? "pending",
            passed: applicant.outcomes?.screening?.passed ?? "pending",
        },
        interview: {
            attended: applicant.outcomes?.interview?.attended ?? "pending",
            passed: applicant.outcomes?.interview?.passed ?? "pending",
        },
        offer: {
            attended: applicant.outcomes?.offer?.attended ?? "pending",
            passed: applicant.outcomes?.offer?.passed ?? "pending",
        },
    }));
    const [pending, setPending] = React.useState(false);
    const [notice, setNotice] = React.useState<string | null>(null);

    async function saveSchedule(event: React.FormEvent) {
        event.preventDefault();

        if (pending) {
            return;
        }

        setPending(true);
        setNotice(null);

        try {
            const schedulePayload: ApplicationSchedule = {};

            for (const stage of scheduleStages) {
                const value = draft[stage.key];
                schedulePayload[stage.key] = value
                    ? new Date(value).toISOString()
                    : null;
            }

            const outcomePayload: StageOutcomes = {
                screening: {
                    attended: outcomes.screening.attended,
                    passed: outcomes.screening.passed,
                },
                interview: {
                    attended: outcomes.interview.attended,
                    passed: outcomes.interview.passed,
                },
                offer: {
                    attended: outcomes.offer.attended,
                    passed: outcomes.offer.passed,
                },
            };

            const updated = await updateApplicantScheduleAndOutcomes(
                applicant.id,
                {
                    schedule: schedulePayload,
                    outcomes: outcomePayload,
                },
                recruiterId
            );

            await onSaved();

            setNotice(
                updated.status === "Rejected" &&
                    applicant.stage !== "Rejected"
                    ? "Saved. Candidate was marked as Rejected because the current stage was not passed."
                    : "Schedule and status saved. The candidate can see it now."
            );
        } catch (err) {
            setNotice(
                err instanceof Error
                    ? err.message
                    : "Unable to save the schedule."
            );
        } finally {
            setPending(false);
        }
    }

    return (
        <Panel
            title="Interview & hiring schedule"
            description="Set times and attendance / pass results for each step"
            contentClassName="space-y-4 pt-4"
        >
            <form onSubmit={saveSchedule} className="space-y-3">
                {scheduleStages.map((stage) => {
                    const outcomeKey = stage.outcomeKey;

                    return (
                        <div
                            key={stage.key}
                            className="space-y-3 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-3"
                        >
                            <Field
                                label={stage.label}
                                htmlFor={`schedule-${stage.key}`}
                            >
                                <input
                                    id={`schedule-${stage.key}`}
                                    type="datetime-local"
                                    value={draft[stage.key]}
                                    onChange={(event) =>
                                        setDraft((current) => ({
                                            ...current,
                                            [stage.key]: event.target.value,
                                        }))
                                    }
                                    className={inputClass}
                                />
                            </Field>

                            {outcomeKey ? (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {outcomeKey !== "offer" ? (
                                        <Field
                                            label="Attendance"
                                            htmlFor={`attendance-${outcomeKey}`}
                                        >
                                            <select
                                                id={`attendance-${outcomeKey}`}
                                                value={
                                                    outcomes[outcomeKey]
                                                        .attended
                                                }
                                                onChange={(event) =>
                                                    setOutcomes((current) => ({
                                                        ...current,
                                                        [outcomeKey]: {
                                                            ...current[
                                                                outcomeKey
                                                            ],
                                                            attended: event
                                                                .target
                                                                .value as StageAttendance,
                                                        },
                                                    }))
                                                }
                                                className={inputClass}
                                            >
                                                <option value="pending">
                                                    Pending
                                                </option>
                                                <option value="attended">
                                                    Attended
                                                </option>
                                                <option value="no-show">
                                                    No-show
                                                </option>
                                            </select>
                                        </Field>
                                    ) : (
                                        <div className="hidden sm:block" />
                                    )}

                                    <Field
                                        label={
                                            outcomeKey === "offer"
                                                ? "Offer response"
                                                : "Result"
                                        }
                                        htmlFor={`result-${outcomeKey}`}
                                    >
                                        <select
                                            id={`result-${outcomeKey}`}
                                            value={
                                                outcomes[outcomeKey].passed
                                            }
                                            onChange={(event) =>
                                                setOutcomes((current) => ({
                                                    ...current,
                                                    [outcomeKey]: {
                                                        ...current[
                                                            outcomeKey
                                                        ],
                                                        passed: event.target
                                                            .value as StageResult,
                                                    },
                                                }))
                                            }
                                            className={inputClass}
                                        >
                                            <option value="pending">
                                                Pending
                                            </option>
                                            {outcomeKey === "offer" ? (
                                                <>
                                                    <option value="passed">
                                                        Accepted
                                                    </option>
                                                    <option value="failed">
                                                        Declined
                                                    </option>
                                                </>
                                            ) : (
                                                <>
                                                    <option value="passed">
                                                        Passed
                                                    </option>
                                                    <option value="failed">
                                                        Failed
                                                    </option>
                                                </>
                                            )}
                                        </select>
                                    </Field>
                                </div>
                            ) : null}
                        </div>
                    );
                })}

                <p className="font-inter text-[10px] leading-relaxed text-[#7c7f87]">
                    A failed result or no-show on the current stage
                    automatically moves the candidate to Rejected and blocks
                    the next step.
                </p>

                <button
                    type="submit"
                    disabled={pending}
                    className={primaryButtonClass}
                >
                    <CalendarClock className="size-3.5" />
                    {pending ? "Saving..." : "Save schedule & status"}
                </button>
            </form>

            <Toast message={notice} />
        </Panel>
    );
}
