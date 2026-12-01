"use client";

import * as React from "react";
import Link from "next/link";
import {
    ArrowRight,
    Banknote,
    BriefcaseBusiness,
    CalendarClock,
    CheckCircle2,
    Copy,
    Eye,
    MapPin,
    Pause,
    Pencil,
    Play,
    Plus,
    Sparkles,
    Trash2,
    UserRoundCheck,
    Users,
    X,
} from "lucide-react";

import {
    createJobAction,
    deleteJobAction,
    duplicateJobAction,
    updateJobAction,
} from "@/lib/actions/job";
import { useSession } from "@/lib/auth-client";
import type { NewJobInput, RecruiterJob } from "@/lib/job-types";
import { cn } from "@/lib/utils";

import { AddJobDialog } from "./AddJobDialog";
import { type ApplicantStage } from "./applicants-data";
import {
    updateApplicantStage,
    useRecruiterApplicants,
} from "./applicants-store";
import {
    ConfirmDialog,
    EmptyState,
    Field,
    FilterSelect,
    FilterTabs,
    SearchField,
    ToggleRow,
    Toast,
    inputClass,
    primaryButtonClass,
    secondaryButtonClass,
    subtleButtonClass,
    textareaClass,
} from "./page-kit";
import {
    InitialsAvatar,
    PageHeading,
    Panel,
    ProgressBar,
    StatCard,
    StatusPill,
} from "./ui";

export function RecruiterJobsPage({ jobs }: { jobs: RecruiterJob[] }) {
    const [query, setQuery] = React.useState("");
    const [status, setStatus] = React.useState("All");
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [editingJob, setEditingJob] = React.useState<RecruiterJob | null>(
        null
    );
    const [isEditOpen, setIsEditOpen] = React.useState(false);
    const [deleteTarget, setDeleteTarget] = React.useState<RecruiterJob | null>(
        null
    );
    const [justAdded, setJustAdded] = React.useState<string | null>(null);
    const [notice, setNotice] = React.useState<string | null>(null);
    const [pending, setPending] = React.useState(false);

    const activeJobs = jobs.filter((job) => job.status === "Active").length;
    const pausedJobs = jobs.filter((job) => job.status === "Paused").length;
    const draftJobs = jobs.filter((job) => job.status === "Draft").length;
    const totalApplicants = jobs.reduce(
        (total, job) => total + job.applicants,
        0
    );

    const statuses = ["All", "Active", "Paused", "Draft", "Closed"];
    const results = jobs.filter((job) => {
        const matchesQuery =
            !query ||
            `${job.title} ${job.company} ${job.location} ${job.type} ${job.workMode}`
                .toLowerCase()
                .includes(query.toLowerCase());
        const matchesStatus = status === "All" || job.status === status;

        return matchesQuery && matchesStatus;
    });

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
            // Close dialogs so the message above is visible after a failure.
            setIsDialogOpen(false);
            setIsEditOpen(false);
            setEditingJob(null);
            setDeleteTarget(null);
        } finally {
            setPending(false);
        }
    }

    function handleAddJob(input: NewJobInput) {
        return runAction(
            () => createJobAction(input),
            (job) => {
                setJustAdded(job.id);
                setNotice(`${job.title} published.`);
                setIsDialogOpen(false);
            }
        );
    }

    function handleEditJob(input: NewJobInput) {
        if (!editingJob) {
            return Promise.resolve();
        }

        const target = editingJob;

        return runAction(
            () =>
                updateJobAction(target.id, {
                    ...input,
                    company: input.company || target.company,
                }),
            (job) => {
                setJustAdded(job.id);
                setNotice(`${job.title} updated.`);
                setIsEditOpen(false);
                setEditingJob(null);
            }
        );
    }

    function toggleStatus(job: RecruiterJob) {
        const nextStatus = job.status === "Active" ? "Paused" : "Active";

        return runAction(
            () => updateJobAction(job.id, { status: nextStatus }),
            () => {
                setNotice(
                    `${job.title} ${nextStatus === "Active" ? "activated" : "paused"}.`
                );
            }
        );
    }

    function handleDuplicate(job: RecruiterJob) {
        return runAction(
            () => duplicateJobAction(job.id),
            (copy) => {
                if (!copy) {
                    setNotice(`${job.title} could not be duplicated.`);
                    return;
                }

                setJustAdded(copy.id);
                setStatus("All");
                setNotice(`${job.title} duplicated as a draft.`);
            }
        );
    }

    function handleDelete() {
        if (!deleteTarget) {
            return Promise.resolve();
        }

        const target = deleteTarget;

        return runAction(
            () => deleteJobAction(target.id),
            () => {
                setNotice(`${target.title} deleted.`);
                setDeleteTarget(null);
            }
        );
    }

    function toFormValues(job: RecruiterJob): NewJobInput {
        return {
            title: job.title,
            company: job.company,
            location: job.location,
            type: job.type,
            workMode: job.workMode,
            salary: job.salary,
            description: job.description ?? "",
        };
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Recruiter"
                title="Manage jobs"
                description="Create new postings, update availability and keep an eye on applicant flow."
                action={
                    <button
                        type="button"
                        onClick={() => setIsDialogOpen(true)}
                        disabled={pending}
                        className={primaryButtonClass}
                    >
                        <Plus className="size-3.5" />
                        Add job
                    </button>
                }
            />

            <Toast message={notice} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Active jobs"
                    value={String(activeJobs)}
                    detail={`${jobs.length} total postings`}
                    icon={BriefcaseBusiness}
                    accent="purple"
                />
                <StatCard
                    label="Total applicants"
                    value={String(totalApplicants)}
                    detail="Across all roles"
                    icon={Users}
                    accent="pink"
                />
                <StatCard
                    label="Paused jobs"
                    value={String(pausedJobs)}
                    detail={`${draftJobs} draft${draftJobs === 1 ? "" : "s"} waiting`}
                    icon={Pause}
                    accent="blue"
                />
                <StatCard
                    label="Avg. time to hire"
                    value="—"
                    detail="No completed hires yet"
                    icon={CalendarClock}
                    accent="green"
                />
            </div>

            <Panel
                title="Job postings"
                description={`${results.length} of ${jobs.length} postings shown`}
                contentClassName="space-y-4 pt-4"
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <SearchField
                        value={query}
                        onChange={setQuery}
                        placeholder="Search title, location or type..."
                    />
                    <FilterSelect
                        label="Job status"
                        value={status}
                        onChange={setStatus}
                        className="sm:w-36"
                        options={statuses.map((value) => ({
                            value,
                            label: value,
                        }))}
                    />
                </div>

                {results.length === 0 ? (
                    <EmptyState
                        icon={BriefcaseBusiness}
                        title="No postings match those filters"
                        description="Clear the search or add a new role to get started."
                        action={
                            <button
                                type="button"
                                onClick={() => {
                                    setQuery("");
                                    setStatus("All");
                                }}
                                className={secondaryButtonClass}
                            >
                                Reset filters
                            </button>
                        }
                    />
                ) : (
                    <div className="space-y-3">
                        {results.map((job) => (
                            <article
                                key={job.id}
                                className={cn(
                                    "flex flex-col gap-3 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-4 transition-colors hover:border-white/[0.12] lg:flex-row lg:items-center lg:justify-between",
                                    job.id === justAdded &&
                                        "border-[#5c53fe]/40 bg-[#5c53fe]/[0.06]"
                                )}
                            >
                                <div className="flex min-w-0 items-start gap-3">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a49eff]">
                                        <BriefcaseBusiness className="size-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                                                {job.title}
                                            </h3>
                                            {job.id === justAdded ? (
                                                <span className="inline-flex items-center gap-1 rounded-full border border-[#5c53fe]/25 bg-[#5c53fe]/15 px-1.5 py-0.5 font-inter text-[9px] font-semibold text-[#a49eff]">
                                                    <Sparkles className="size-2.5" />
                                                    New
                                                </span>
                                            ) : null}
                                        </div>
                                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-inter text-[11px] text-[#7c7f87]">
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin className="size-3" />
                                                {job.location}
                                            </span>
                                            <span className="text-white/15">
                                                |
                                            </span>
                                            <span>
                                                {job.workMode} · {job.type}
                                            </span>
                                            {job.salary ? (
                                                <>
                                                    <span className="text-white/15">
                                                        |
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Banknote className="size-3" />
                                                        {job.salary}
                                                    </span>
                                                </>
                                            ) : null}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                                    <Link
                                        href={`/dashboard/recruiter/applications?job=${encodeURIComponent(job.title)}`}
                                        className="text-right transition-colors hover:text-[#a49eff]"
                                        title={`View applicants for ${job.title}`}
                                    >
                                        <p className="font-inter text-sm font-semibold text-[#f4f4f5]">
                                            {job.applicants}
                                        </p>
                                        <p className="font-inter text-[10px] text-[#7c7f87]">
                                            applicants
                                        </p>
                                    </Link>
                                    <div className="min-w-[92px] text-right">
                                        <StatusPill status={job.status} />
                                        <p className="mt-1 font-inter text-[10px] text-[#7c7f87]">
                                            {job.posted}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <Link
                                            href={`/dashboard/recruiter/jobs/${job.id}`}
                                            aria-label={`View details for ${job.title}`}
                                            title="View details"
                                            className="inline-flex size-7 items-center justify-center rounded-md border border-[#5c53fe]/25 bg-[#5c53fe]/10 text-[#a49eff] transition-colors hover:bg-[#5c53fe]/20 hover:text-white"
                                        >
                                            <Eye className="size-3.5" />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingJob(job);
                                                setIsEditOpen(true);
                                            }}
                                            disabled={pending}
                                            className={subtleButtonClass}
                                            aria-label={`Edit ${job.title}`}
                                        >
                                            <Pencil className="size-3" />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => toggleStatus(job)}
                                            disabled={pending}
                                            className={cn(
                                                subtleButtonClass,
                                                "min-w-[76px]"
                                            )}
                                        >
                                            {job.status === "Active" ? (
                                                <>
                                                    <Pause className="size-3" />
                                                    Pause
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="size-3" />
                                                    Activate
                                                </>
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDuplicate(job)}
                                            disabled={pending}
                                            aria-label={`Duplicate ${job.title}`}
                                            title="Duplicate job"
                                            className="inline-flex size-7 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.02] text-[#a1a4aa] transition-colors hover:bg-white/[0.06] hover:text-white"
                                        >
                                            <Copy className="size-3" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget(job)}
                                            disabled={pending}
                                            className="inline-flex h-7 items-center justify-center gap-1.5 rounded-md border border-rose-400/20 bg-rose-400/[0.07] px-2 font-inter text-[10px] font-semibold text-rose-300 transition-colors hover:bg-rose-400/15 hover:text-rose-200 disabled:opacity-60"
                                        >
                                            <Trash2 className="size-3" />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </Panel>

            <AddJobDialog
                key={isDialogOpen ? "create-open" : "create-closed"}
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                onAdd={handleAddJob}
            />

            <AddJobDialog
                key={isEditOpen ? `edit-${editingJob?.id}` : "edit-closed"}
                mode="edit"
                open={isEditOpen}
                initialJob={
                    editingJob ? toFormValues(editingJob) : null
                }
                onOpenChange={(open) => {
                    setIsEditOpen(open);
                    if (!open) {
                        setEditingJob(null);
                    }
                }}
                onAdd={handleEditJob}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete this job posting?"
                description={
                    deleteTarget
                        ? `"${deleteTarget.title}" and its ${deleteTarget.applicants} applicant${deleteTarget.applicants === 1 ? "" : "s"} will be removed. This action cannot be undone.`
                        : ""
                }
                confirmLabel="Delete job"
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
            />
        </div>
    );
}

const stageOrder: ApplicantStage[] = [
    "New",
    "Screening",
    "Interview",
    "Offer",
    "Hired",
];

export function RecruiterApplicationsPage({
    initialQuery = "",
}: {
    initialQuery?: string;
}) {
    const applicants = useRecruiterApplicants();
    const [query, setQuery] = React.useState(initialQuery);
    const [stage, setStage] = React.useState("All");

    const stages = ["All", ...stageOrder, "Rejected"] as const;
    const results = applicants.filter((applicant) => {
        const matchesQuery =
            !query ||
            `${applicant.name} ${applicant.email} ${applicant.role}`
                .toLowerCase()
                .includes(query.toLowerCase());
        const matchesStage = stage === "All" || applicant.stage === stage;

        return matchesQuery && matchesStage;
    });

    const counts = stages.reduce<Record<string, number>>((acc, item) => {
        acc[item] =
            item === "All"
                ? applicants.length
                : applicants.filter((applicant) => applicant.stage === item)
                      .length;
        return acc;
    }, {});

    function advance(id: string) {
        const applicant = applicants.find((item) => item.id === id);

        if (!applicant) {
            return;
        }

        const index = stageOrder.indexOf(applicant.stage);

        if (index === -1 || index === stageOrder.length - 1) {
            return;
        }

        updateApplicantStage(id, stageOrder[index + 1]);
    }

    function reject(id: string) {
        updateApplicantStage(id, "Rejected");
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Recruiter"
                title="Applications"
                description="Move candidates through your pipeline and keep every conversation on track."
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total applicants"
                    value={String(applicants.length)}
                    detail="Across all open roles"
                    icon={Users}
                    accent="purple"
                />
                <StatCard
                    label="In interview"
                    value={String(counts.Interview ?? 0)}
                    detail="No interviews scheduled"
                    icon={CalendarClock}
                    accent="blue"
                />
                <StatCard
                    label="Offers out"
                    value={String(counts.Offer ?? 0)}
                    detail="Awaiting candidate response"
                    icon={CheckCircle2}
                    accent="pink"
                />
                <StatCard
                    label="Hired"
                    value={String(counts.Hired ?? 0)}
                    detail="This month"
                    icon={UserRoundCheck}
                    accent="green"
                />
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
                <Panel
                    title="Candidates"
                    description={`${results.length} of ${applicants.length} candidates shown`}
                    contentClassName="space-y-4 pt-4"
                >
                    <SearchField
                        value={query}
                        onChange={setQuery}
                        placeholder="Search name, email or role..."
                    />

                    <FilterTabs
                        value={stage}
                        onChange={setStage}
                        options={stages.map((value) => ({
                            value,
                            label: value,
                            count: counts[value],
                        }))}
                    />

                    {results.length === 0 ? (
                        <EmptyState
                            icon={Users}
                            title="No candidates match"
                            description="Try another name, role or pipeline stage."
                        />
                    ) : (
                        <div className="space-y-3">
                            {results.map((applicant) => (
                                <article
                                    key={applicant.id}
                                    className="flex flex-col gap-3 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <InitialsAvatar
                                            name={applicant.name}
                                            className="size-9 text-[11px]"
                                        />
                                        <div className="min-w-0">
                                            <p className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                                                {applicant.name}
                                            </p>
                                            <p className="truncate font-inter text-[11px] text-[#7c7f87]">
                                                {applicant.role} · applied{" "}
                                                {applicant.applied}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                        <StatusPill status={applicant.stage} />
                                        <Link
                                            href={`/dashboard/recruiter/applications/${applicant.id}`}
                                            aria-label={`View details for ${applicant.name}`}
                                            title="View details"
                                            className="inline-flex size-7 items-center justify-center rounded-md border border-[#5c53fe]/25 bg-[#5c53fe]/10 text-[#a49eff] transition-colors hover:bg-[#5c53fe]/20 hover:text-white"
                                        >
                                            <Eye className="size-3.5" />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                advance(applicant.id)
                                            }
                                            disabled={
                                                applicant.stage === "Hired" ||
                                                applicant.stage === "Rejected"
                                            }
                                            className={subtleButtonClass}
                                        >
                                            Advance
                                            <ArrowRight className="size-3" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                reject(applicant.id)
                                            }
                                            disabled={
                                                applicant.stage === "Rejected"
                                            }
                                            aria-label={`Reject ${applicant.name}`}
                                            className="inline-flex size-7 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.02] text-[#7c7f87] transition-colors hover:bg-rose-400/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <X className="size-3" />
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </Panel>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Pipeline"
                        description="Conversion across open roles"
                        contentClassName="space-y-4 pt-4"
                    >
                        {stageOrder.map((item, index) => {
                            const count = counts[item] ?? 0;
                            const percent =
                                (count / Math.max(applicants.length, 1)) * 100;

                            return (
                                <div key={item}>
                                    <div className="mb-1.5 flex items-center justify-between font-inter text-xs">
                                        <span className="text-[#a1a4aa]">
                                            {item}
                                        </span>
                                        <span className="font-semibold text-[#f4f4f5]">
                                            {count}
                                        </span>
                                    </div>
                                    <ProgressBar
                                        value={percent}
                                        barClassName={cn(
                                            index === 0 &&
                                                "bg-[linear-gradient(90deg,#5c53fe,#8f88ff)]"
                                        )}
                                    />
                                </div>
                            );
                        })}
                    </Panel>

                    <Panel
                        title="Needs attention"
                        description="Candidates waiting on you"
                        contentClassName="space-y-3 pt-4"
                    >
                        {applicants
                            .filter(
                                (applicant) =>
                                    applicant.stage === "New" ||
                                    applicant.stage === "Offer"
                            )
                            .slice(0, 3)
                            .map((applicant) => (
                                <Link
                                    key={applicant.id}
                                    href={`/dashboard/recruiter/applications/${applicant.id}`}
                                    className="group flex items-center gap-2.5 rounded-lg border border-white/[0.05] bg-[#0f0f11] p-2.5 transition-colors hover:border-[#5c53fe]/30 hover:bg-[#5c53fe]/[0.06]"
                                >
                                    <InitialsAvatar
                                        name={applicant.name}
                                        className="size-7 text-[10px]"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-inter text-xs font-semibold text-[#f4f4f5]">
                                            {applicant.name}
                                        </p>
                                        <p className="truncate font-inter text-[10px] text-[#7c7f87]">
                                            {applicant.stage}
                                        </p>
                                    </div>
                                    <StatusPill status={applicant.stage} />
                                    <Eye className="size-3.5 text-[#7c7f87] transition-colors group-hover:text-[#a49eff]" />
                                </Link>
                            ))}
                    </Panel>
                </div>
            </div>
        </div>
    );
}

export function RecruiterSettingsPage() {
    const { data: session } = useSession();
    const [companyName, setCompanyName] = React.useState("Nova Labs");
    const [website, setWebsite] = React.useState("https://novalabs.io");
    const [industry, setIndustry] = React.useState("Product & Design");
    const [headquarters, setHeadquarters] = React.useState("Austin, TX");
    const [about, setAbout] = React.useState(
        "Nova Labs builds collaborative tools for distributed product teams. We are a remote-first company of 42 people."
    );
    const [inviteEmail, setInviteEmail] = React.useState("");
    const [team, setTeam] = React.useState([
        { name: "Alex Morgan", email: "alex@novalabs.io", role: "Admin" },
        { name: "Sam Rivera", email: "sam@novalabs.io", role: "Recruiter" },
    ]);
    const [autoReject, setAutoReject] = React.useState(false);
    const [candidateEmails, setCandidateEmails] = React.useState(true);
    const [weeklyReport, setWeeklyReport] = React.useState(true);
    const [notice, setNotice] = React.useState<string | null>(null);

    const ownerName = session?.user?.name?.trim() || "Alex Morgan";
    const ownerEmail = session?.user?.email || "alex@novalabs.io";

    function inviteMember(event: React.FormEvent) {
        event.preventDefault();
        const email = inviteEmail.trim();

        if (!email || !email.includes("@")) {
            setNotice("Enter a valid email address to send an invite.");
            return;
        }

        setTeam((current) => [
            ...current,
            { name: email.split("@")[0], email, role: "Recruiter" },
        ]);
        setInviteEmail("");
        setNotice(`Invite sent to ${email}.`);
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Recruiter"
                title="Settings"
                description="Manage your company profile, team access and hiring preferences."
            />

            <Toast message={notice} />

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                <div className="flex flex-col gap-6">
                    <Panel
                        title="Company profile"
                        description="Shown on every job posting you publish"
                        contentClassName="space-y-4 pt-4"
                    >
                        <div className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-3">
                            <span className="flex size-12 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#5c53fe,#dc02ce)] font-manrope text-lg font-semibold text-white">
                                N
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                                    {companyName}
                                </p>
                                <p className="font-inter text-xs text-[#7c7f87]">
                                    Premium account · {team.length} team members
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    setNotice(
                                        "Logo updates are coming with the media service."
                                    )
                                }
                                className={secondaryButtonClass}
                            >
                                Change logo
                            </button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label="Company name"
                                htmlFor="company-name"
                            >
                                <input
                                    id="company-name"
                                    value={companyName}
                                    onChange={(event) =>
                                        setCompanyName(event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Website" htmlFor="company-website">
                                <input
                                    id="company-website"
                                    value={website}
                                    onChange={(event) =>
                                        setWebsite(event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <Field
                                label="Industry"
                                htmlFor="company-industry"
                            >
                                <input
                                    id="company-industry"
                                    value={industry}
                                    onChange={(event) =>
                                        setIndustry(event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <Field
                                label="Headquarters"
                                htmlFor="company-hq"
                            >
                                <input
                                    id="company-hq"
                                    value={headquarters}
                                    onChange={(event) =>
                                        setHeadquarters(event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                        </div>

                        <Field label="About the company" htmlFor="company-about">
                            <textarea
                                id="company-about"
                                value={about}
                                onChange={(event) =>
                                    setAbout(event.target.value)
                                }
                                className={textareaClass}
                            />
                        </Field>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() =>
                                    setNotice("Company profile saved.")
                                }
                                className={primaryButtonClass}
                            >
                                Save profile
                            </button>
                        </div>
                    </Panel>

                    <Panel
                        title="Team members"
                        description="People who can post jobs and review applicants"
                        contentClassName="space-y-4 pt-4"
                    >
                        <div className="space-y-2">
                            {team.map((member) => (
                                <div
                                    key={member.email}
                                    className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-[#0f0f11] p-2.5"
                                >
                                    <InitialsAvatar
                                        name={member.name}
                                        className="size-8 text-[10px]"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-inter text-xs font-semibold text-[#f4f4f5]">
                                            {member.name}
                                        </p>
                                        <p className="truncate font-inter text-[10px] text-[#7c7f87]">
                                            {member.email}
                                        </p>
                                    </div>
                                    <StatusPill status={member.role} />
                                </div>
                            ))}
                        </div>

                        <form
                            onSubmit={inviteMember}
                            className="flex flex-col gap-2 sm:flex-row"
                        >
                            <input
                                type="email"
                                value={inviteEmail}
                                onChange={(event) =>
                                    setInviteEmail(event.target.value)
                                }
                                placeholder="teammate@company.com"
                                aria-label="Team member email"
                                className={inputClass}
                            />
                            <button
                                type="submit"
                                className={cn(
                                    secondaryButtonClass,
                                    "shrink-0"
                                )}
                            >
                                <Plus className="size-3.5" />
                                Invite
                            </button>
                        </form>
                    </Panel>
                </div>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Hiring preferences"
                        description="Defaults applied to new postings"
                        contentClassName="pt-4"
                    >
                        <div className="space-y-4">
                            <Field
                                label="Default work mode"
                                htmlFor="default-work-mode"
                            >
                                <select
                                    id="default-work-mode"
                                    defaultValue="Remote"
                                    className={inputClass}
                                >
                                    <option
                                        value="Remote"
                                        className="bg-[#141416]"
                                    >
                                        Remote
                                    </option>
                                    <option
                                        value="Hybrid"
                                        className="bg-[#141416]"
                                    >
                                        Hybrid
                                    </option>
                                    <option
                                        value="On-site"
                                        className="bg-[#141416]"
                                    >
                                        On-site
                                    </option>
                                </select>
                            </Field>
                            <Field
                                label="Default employment type"
                                htmlFor="default-employment"
                            >
                                <select
                                    id="default-employment"
                                    defaultValue="Full-time"
                                    className={inputClass}
                                >
                                    <option
                                        value="Full-time"
                                        className="bg-[#141416]"
                                    >
                                        Full-time
                                    </option>
                                    <option
                                        value="Part-time"
                                        className="bg-[#141416]"
                                    >
                                        Part-time
                                    </option>
                                    <option
                                        value="Contract"
                                        className="bg-[#141416]"
                                    >
                                        Contract
                                    </option>
                                </select>
                            </Field>
                        </div>

                        <div className="mt-4">
                            <ToggleRow
                                label="Auto-reject after 30 days"
                                description="Close stale applications automatically"
                                checked={autoReject}
                                onChange={setAutoReject}
                            />
                        </div>
                    </Panel>

                    <Panel
                        title="Notifications"
                        description="Choose what lands in your inbox"
                        contentClassName="pt-4"
                    >
                        <ToggleRow
                            label="New candidate emails"
                            description="Instant alert for every application"
                            checked={candidateEmails}
                            onChange={setCandidateEmails}
                        />
                        <ToggleRow
                            label="Weekly hiring report"
                            description="Pipeline summary every Monday"
                            checked={weeklyReport}
                            onChange={setWeeklyReport}
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setNotice("Notification preferences saved.")
                            }
                            className={cn(primaryButtonClass, "mt-4 w-full")}
                        >
                            Save preferences
                        </button>
                    </Panel>

                    <Panel
                        title="Account owner"
                        description="Primary contact for this workspace"
                        contentClassName="pt-4"
                    >
                        <div className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-3">
                            <InitialsAvatar
                                name={ownerName}
                                className="size-9 text-[11px]"
                            />
                            <div className="min-w-0">
                                <p className="truncate font-inter text-xs font-semibold text-[#f4f4f5]">
                                    {ownerName}
                                </p>
                                <p className="truncate font-inter text-[10px] text-[#7c7f87]">
                                    {ownerEmail}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                setNotice(
                                    "Ownership transfer requires support confirmation."
                                )
                            }
                            className={cn(secondaryButtonClass, "mt-3 w-full")}
                        >
                            Transfer ownership
                        </button>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
