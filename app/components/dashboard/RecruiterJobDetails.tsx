"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    ArrowRight,
    Banknote,
    BriefcaseBusiness,
    CalendarDays,
    CheckCircle2,
    Copy,
    MapPin,
    Pause,
    Pencil,
    Play,
    Sparkles,
    Trash2,
    Users,
} from "lucide-react";

import {
    deleteJobAction,
    duplicateJobAction,
    updateJobAction,
} from "@/lib/actions/job";
import type { NewJobInput, RecruiterJob } from "@/lib/job-types";
import { cn } from "@/lib/utils";

import { AddJobDialog } from "./AddJobDialog";
import {
    ConfirmDialog,
    EmptyState,
    primaryButtonClass,
    secondaryButtonClass,
    subtleButtonClass,
    Toast,
} from "./page-kit";
import { PageHeading, Panel, StatCard, StatusPill } from "./ui";

export function RecruiterJobDetails({ job }: { job: RecruiterJob | null }) {
    const router = useRouter();
    const [notice, setNotice] = React.useState<string | null>(null);
    const [pending, setPending] = React.useState(false);
    const [isEditOpen, setIsEditOpen] = React.useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);

    if (!job) {
        return (
            <div className="space-y-6">
                <Link
                    href="/dashboard/recruiter/jobs"
                    className="inline-flex items-center gap-1.5 font-inter text-[11px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                >
                    <ArrowLeft className="size-3.5" />
                    Back to manage jobs
                </Link>
                <Panel title="Job posting not found" contentClassName="pt-4">
                    <EmptyState
                        icon={BriefcaseBusiness}
                        title="This posting is unavailable"
                        description="It may have been deleted or the link is out of date."
                        action={
                            <Link
                                href="/dashboard/recruiter/jobs"
                                className={primaryButtonClass}
                            >
                                Back to manage jobs
                            </Link>
                        }
                    />
                </Panel>
            </div>
        );
    }

    const isActive = job.status === "Active";
    const awaitingApproval =
        job.status === "Pending" || job.status === "Flagged";

    function toFormValues(value: RecruiterJob): NewJobInput {
        return {
            title: value.title,
            company: value.company,
            location: value.location,
            type: value.type,
            workMode: value.workMode,
            salary: value.salary,
            description: value.description ?? "",
        };
    }

    async function runAction<T>(
        action: () => Promise<T>,
        onSuccess: (result: T) => void
    ) {
        if (pending) {
            return;
        }

        setPending(true);

        try {
            const result = await action();
            onSuccess(result);
        } catch (error) {
            setNotice(
                error instanceof Error
                    ? error.message
                    : "Unable to save changes. Please try again."
            );
            setIsEditOpen(false);
            setIsDeleteOpen(false);
        } finally {
            setPending(false);
        }
    }

    function handleEdit(input: NewJobInput) {
        if (!job) {
            return Promise.resolve();
        }

        return runAction(
            () =>
                updateJobAction(job.id, {
                    ...input,
                    company: input.company || job.company,
                }),
            (updated) => {
                setNotice(`${updated.title} updated.`);
                setIsEditOpen(false);
                router.refresh();
            }
        );
    }

    function toggleStatus() {
        if (!job || awaitingApproval) {
            return Promise.resolve();
        }

        const nextStatus = isActive ? "Paused" : "Active";

        return runAction(
            () => updateJobAction(job.id, { status: nextStatus }),
            (updated) => {
                setNotice(
                    updated.status === "Pending"
                        ? `${job.title} submitted for admin approval.`
                        : `${job.title} ${
                              updated.status === "Active"
                                  ? "activated"
                                  : "paused"
                          }.`
                );
                router.refresh();
            }
        );
    }

    function handleDuplicate() {
        if (!job) {
            return Promise.resolve();
        }

        return runAction(
            () => duplicateJobAction(job.id),
            (copy) => {
                if (!copy) {
                    setNotice(`${job.title} could not be duplicated.`);
                    return;
                }

                router.push(`/dashboard/recruiter/jobs/${copy.id}`);
                router.refresh();
            }
        );
    }

    function handleDelete() {
        if (!job) {
            return Promise.resolve();
        }

        return runAction(
            () => deleteJobAction(job.id),
            () => {
                setIsDeleteOpen(false);
                router.push("/dashboard/recruiter/jobs");
                router.refresh();
            }
        );
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Job posting"
                title={job.title}
                description={`${job.company} · ${job.location}`}
                action={
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/dashboard/recruiter/jobs"
                            className={secondaryButtonClass}
                        >
                            <ArrowLeft className="size-3.5" />
                            Back
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsEditOpen(true)}
                            disabled={pending}
                            className={secondaryButtonClass}
                        >
                            <Pencil className="size-3.5" />
                            Edit
                        </button>
                        <button
                            type="button"
                            onClick={toggleStatus}
                            disabled={pending || awaitingApproval}
                            className={primaryButtonClass}
                        >
                            {isActive ? (
                                <>
                                    <Pause className="size-3.5" />
                                    Pause
                                </>
                            ) : awaitingApproval ? (
                                <>
                                    <CalendarDays className="size-3.5" />
                                    {job.status === "Pending"
                                        ? "Pending approval"
                                        : "Flagged"}
                                </>
                            ) : (
                                <>
                                    <Play className="size-3.5" />
                                    {job.status === "Draft"
                                        ? "Submit for approval"
                                        : "Activate"}
                                </>
                            )}
                        </button>
                    </div>
                }
            />

            <Toast message={notice} />

            <JobHero job={job} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Applicants"
                    value={String(job.applicants)}
                    detail="View candidate pipeline"
                    icon={Users}
                    accent="purple"
                />
                <StatCard
                    label="Status"
                    value={job.status}
                    detail={
                        isActive
                            ? "Visible to candidates"
                            : job.status === "Paused"
                              ? "Hidden from candidates"
                              : job.status === "Pending"
                                ? "Waiting for admin approval"
                                : job.status === "Flagged"
                                  ? "Hidden until reviewed"
                                  : job.status === "Draft"
                                    ? "Not published yet"
                                    : "No longer accepting applications"
                    }
                    icon={CheckCircle2}
                    accent="green"
                />
                <StatCard
                    label="Posted"
                    value={job.posted}
                    detail="Date published"
                    icon={CalendarDays}
                    accent="blue"
                />
                <StatCard
                    label="Compensation"
                    value={job.salary || "Not set"}
                    detail="Salary range"
                    icon={Banknote}
                    accent="pink"
                />
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <div className="flex flex-col gap-6">
                    <Panel
                        title="Job description"
                        description="What candidates see on the job board"
                        contentClassName="pt-4"
                    >
                        {job.description ? (
                            <p className="font-inter text-sm leading-relaxed whitespace-pre-line text-[#a1a4aa]">
                                {job.description}
                            </p>
                        ) : (
                            <div className="rounded-lg border border-dashed border-white/[0.08] bg-white/[0.015] p-4">
                                <p className="font-inter text-xs text-[#7c7f87]">
                                    No description has been added yet. Add one
                                    so candidates know what the role involves.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setIsEditOpen(true)}
                                    className={cn(
                                        subtleButtonClass,
                                        "mt-3"
                                    )}
                                >
                                    <Pencil className="size-3" />
                                    Add description
                                </button>
                            </div>
                        )}
                    </Panel>

                    <Panel
                        title="Role snapshot"
                        description="Details shown in the posting"
                        contentClassName="pt-4"
                    >
                        <div className="grid gap-3 sm:grid-cols-2">
                            <DetailRow
                                icon={BriefcaseBusiness}
                                label="Company"
                                value={job.company}
                            />
                            <DetailRow
                                icon={MapPin}
                                label="Location"
                                value={job.location}
                            />
                            <DetailRow
                                icon={CalendarDays}
                                label="Employment type"
                                value={job.type}
                            />
                            <DetailRow
                                icon={Sparkles}
                                label="Work mode"
                                value={job.workMode}
                            />
                            <DetailRow
                                icon={Banknote}
                                label="Salary"
                                value={job.salary || "Not specified"}
                            />
                            <DetailRow
                                icon={CalendarDays}
                                label="Posted"
                                value={job.posted}
                            />
                        </div>
                    </Panel>

                    <Panel
                        title="Applicant activity"
                        description={`${job.applicants} candidate${job.applicants === 1 ? "" : "s"} applied to this role`}
                        contentClassName="pt-4"
                    >
                        <div className="flex flex-col gap-4 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#5c53fe]/25 bg-[#5c53fe]/15 text-[#a49eff]">
                                    <Users className="size-4" />
                                </span>
                                <div>
                                    <p className="font-inter text-sm font-semibold text-[#f4f4f5]">
                                        {job.applicants} applicant
                                        {job.applicants === 1 ? "" : "s"}
                                    </p>
                                    <p className="font-inter text-[11px] text-[#7c7f87]">
                                        Review and move candidates through the
                                        pipeline.
                                    </p>
                                </div>
                            </div>
                            <Link
                                href={`/dashboard/recruiter/applications?job=${encodeURIComponent(job.title)}`}
                                className={secondaryButtonClass}
                            >
                                View candidates
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </div>
                    </Panel>
                </div>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Posting health"
                        description="A quick readiness check"
                        contentClassName="space-y-3 pt-4"
                    >
                        <HealthRow
                            ok={isActive}
                            label={
                                isActive
                                    ? "Live on the job board"
                                    : job.status === "Pending"
                                      ? "Waiting for admin approval"
                                      : job.status === "Flagged"
                                        ? "Flagged by admin — hidden from board"
                                        : "Not visible to candidates"
                            }
                        />
                        <HealthRow
                            ok={Boolean(job.description)}
                            label={
                                job.description
                                    ? "Description is complete"
                                    : "Description is missing"
                            }
                        />
                        <HealthRow
                            ok={job.applicants > 0}
                            label={
                                job.applicants > 0
                                    ? `${job.applicants} applicant${job.applicants === 1 ? "" : "s"} received`
                                    : "No applicants yet"
                            }
                        />
                        <HealthRow
                            ok={Boolean(job.salary)}
                            label={
                                job.salary
                                    ? "Salary range is listed"
                                    : "Salary range is not listed"
                            }
                        />
                    </Panel>

                    <Panel
                        title="Quick actions"
                        description="Manage this posting"
                        contentClassName="space-y-2 pt-4"
                    >
                        <ActionRow
                            icon={Pencil}
                            label="Edit posting"
                            description="Update the title, details or description"
                            onClick={() => setIsEditOpen(true)}
                            disabled={pending}
                        />
                        <ActionRow
                            icon={isActive ? Pause : Play}
                            label={
                                isActive
                                    ? "Pause posting"
                                    : awaitingApproval
                                      ? job.status === "Pending"
                                          ? "Pending admin approval"
                                          : "Flagged by admin"
                                      : job.status === "Draft"
                                        ? "Submit for approval"
                                        : "Activate posting"
                            }
                            description={
                                isActive
                                    ? "Hide this role from candidates"
                                    : awaitingApproval
                                      ? "An admin must approve this posting before it goes live"
                                      : job.status === "Draft"
                                        ? "Send this draft to admin for review"
                                        : "Make this role visible to candidates"
                            }
                            onClick={toggleStatus}
                            disabled={pending || awaitingApproval}
                        />
                        <ActionRow
                            icon={Copy}
                            label="Duplicate as draft"
                            description="Create a copy you can edit and publish"
                            onClick={handleDuplicate}
                            disabled={pending}
                        />
                        <ActionRow
                            icon={Trash2}
                            label="Delete posting"
                            description="Remove this job and its applicant data"
                            onClick={() => setIsDeleteOpen(true)}
                            disabled={pending}
                            tone="danger"
                        />
                    </Panel>
                </div>
            </div>

            <AddJobDialog
                key={isEditOpen ? `edit-${job.id}` : "edit-closed"}
                mode="edit"
                open={isEditOpen}
                initialJob={toFormValues(job)}
                onOpenChange={setIsEditOpen}
                onAdd={handleEdit}
            />

            <ConfirmDialog
                open={isDeleteOpen}
                title="Delete this job posting?"
                description={`"${job.title}" and its ${job.applicants} applicant${job.applicants === 1 ? "" : "s"} will be removed. This action cannot be undone.`}
                confirmLabel="Delete job"
                onCancel={() => setIsDeleteOpen(false)}
                onConfirm={handleDelete}
            />
        </div>
    );
}

function JobHero({ job }: { job: RecruiterJob }) {
    return (
        <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#141416]">
            <div className="h-20 bg-[linear-gradient(120deg,rgba(92,83,254,0.35),rgba(220,2,206,0.18))]" />
            <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex min-w-0 items-end gap-4">
                    <span className="flex size-16 shrink-0 -translate-y-8 items-center justify-center rounded-2xl border border-white/10 bg-[linear-gradient(135deg,#5c53fe,#dc02ce)] text-white shadow-[0_12px_30px_-10px_#5c53fe] ring-4 ring-[#141416]">
                        <BriefcaseBusiness className="size-7" />
                    </span>
                    <div className="min-w-0 pb-1">
                        <h2 className="truncate font-manrope text-lg font-semibold text-[#f4f4f5]">
                            {job.title}
                        </h2>
                        <p className="truncate font-inter text-xs text-[#a1a4aa]">
                            {job.company} · {job.location}
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pb-1">
                    <StatusPill status={job.status} />
                    <span className="font-inter text-[11px] text-[#7c7f87]">
                        Posted {job.posted}
                    </span>
                </div>
            </div>
        </section>
    );
}

function DetailRow({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof BriefcaseBusiness;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-[#0f0f11] p-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a49eff]">
                <Icon className="size-3.5" />
            </span>
            <div className="min-w-0">
                <p className="font-inter text-[10px] text-[#7c7f87]">{label}</p>
                <p className="truncate font-inter text-xs text-[#f4f4f5]">
                    {value}
                </p>
            </div>
        </div>
    );
}

function HealthRow({ ok, label }: { ok: boolean; label: string }) {
    return (
        <div className="flex items-center gap-2.5">
            <span
                className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border",
                    ok
                        ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                        : "border-amber-400/25 bg-amber-400/10 text-amber-300"
                )}
            >
                <CheckCircle2 className="size-3" />
            </span>
            <p className="font-inter text-[11px] text-[#d4d4d8]">{label}</p>
        </div>
    );
}

function ActionRow({
    icon: Icon,
    label,
    description,
    onClick,
    disabled,
    tone = "default",
}: {
    icon: typeof Pencil;
    label: string;
    description: string;
    onClick: () => void;
    disabled?: boolean;
    tone?: "default" | "danger";
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={cn(
                "flex w-full items-center gap-3 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-2.5 text-left transition-colors hover:border-[#5c53fe]/30 hover:bg-[#5c53fe]/[0.06] disabled:cursor-not-allowed disabled:opacity-50",
                tone === "danger" &&
                    "hover:border-rose-400/30 hover:bg-rose-400/[0.07]"
            )}
        >
            <span
                className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a49eff]",
                    tone === "danger" &&
                        "border-rose-400/20 bg-rose-400/10 text-rose-300"
                )}
            >
                <Icon className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1">
                <p
                    className={cn(
                        "font-inter text-xs font-semibold text-[#f4f4f5]",
                        tone === "danger" && "text-rose-300"
                    )}
                >
                    {label}
                </p>
                <p className="mt-0.5 font-inter text-[10px] text-[#7c7f87]">
                    {description}
                </p>
            </div>
            <ArrowRight className="size-3.5 shrink-0 text-[#7c7f87]" />
        </button>
    );
}
