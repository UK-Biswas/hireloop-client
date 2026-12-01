"use client";

import * as React from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    BriefcaseBusiness,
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

import {
    type ApplicantStage,
    type RecruiterApplicant,
} from "./applicants-data";
import {
    updateApplicantStage,
    useRecruiterApplicants,
} from "./applicants-store";
import {
    EmptyState,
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

export function RecruiterApplicantDetails({ id }: { id: string }) {
    const applicants = useRecruiterApplicants();
    const applicant = applicants.find((item) => item.id === id);
    const [notice, setNotice] = React.useState<string | null>(null);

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
                        description="The application may have been removed or the link is out of date."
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

    function advance() {
        if (!applicant || !nextStage) {
            return;
        }

        updateApplicantStage(applicant.id, nextStage);
        setNotice(`${applicant.name} moved to ${nextStage}.`);
    }

    function reject() {
        if (!applicant) {
            return;
        }

        updateApplicantStage(applicant.id, "Rejected");
        setNotice(`${applicant.name} marked as rejected.`);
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
                            disabled={applicant.stage === "Rejected"}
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
                            disabled={!nextStage}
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
                            value={applicant.email}
                            href={`mailto:${applicant.email}`}
                        />
                        <ContactRow
                            icon={Phone}
                            label="Phone"
                            value={applicant.phone}
                            href={`tel:${applicant.phone.replace(/[^\d+]/g, "")}`}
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

                    <Panel
                        title="Education"
                        description="Highest qualification"
                        contentClassName="space-y-3 pt-4"
                    >
                        {applicant.education.map((entry) => (
                            <div key={`${entry.school}-${entry.degree}`}>
                                <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                    {entry.degree}
                                </p>
                                <p className="font-inter text-[11px] text-[#7c7f87]">
                                    {entry.school} · {entry.period}
                                </p>
                            </div>
                        ))}
                    </Panel>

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
