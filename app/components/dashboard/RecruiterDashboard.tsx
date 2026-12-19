"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowUpRight,
    Banknote,
    BriefcaseBusiness,
    CalendarClock,
    Crown,
    MapPin,
    Plus,
    Sparkles,
    UserRoundCheck,
    Users,
} from "lucide-react";

import { createJobAction } from "@/lib/actions/job";
import type { NewJobInput, RecruiterJob } from "@/lib/job-types";
import {
    PremiumRequiredError,
    type JobPostingUsage,
} from "@/lib/jobs-api";
import { cn } from "@/lib/utils";

import { AddJobDialog } from "./AddJobDialog";
import { EmptyState, Toast } from "./page-kit";
import { PageHeading, Panel, StatCard, StatusPill } from "./ui";

export function RecruiterDashboard({
    jobs,
    usage = null,
}: {
    jobs: RecruiterJob[];
    usage?: JobPostingUsage | null;
}) {
    const router = useRouter();
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [justAdded, setJustAdded] = React.useState<string | null>(null);
    const [notice, setNotice] = React.useState<string | null>(null);
    const [pending, setPending] = React.useState(false);

    const activeJobs = jobs.filter((job) => job.status === "Active").length;
    const totalApplicants = jobs.reduce(
        (total, job) => total + job.applicants,
        0
    );
    const limitReached = Boolean(usage && !usage.canPost);
    const remainingPosts = usage?.remaining ?? null;

    async function handleAddJob(input: NewJobInput) {
        if (pending) {
            return;
        }

        setPending(true);

        try {
            const job = await createJobAction(input);
            setJustAdded(job.id);
            setNotice(`${job.title} published.`);
            setIsDialogOpen(false);
            router.refresh();
        } catch (error) {
            setNotice(
                error instanceof PremiumRequiredError
                    ? `${error.message} Upgrade to Premium to keep posting.`
                    : error instanceof Error
                      ? error.message
                      : "Unable to publish the job. Please try again."
            );
            setIsDialogOpen(false);
        } finally {
            setPending(false);
        }
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Recruiter"
                title="Hiring dashboard"
                description="Manage your open roles, keep candidates moving, and spot where to focus next."
                action={
                    limitReached ? (
                        <Link
                            href="/upgrade?for=recruiter"
                            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#dc02ce] px-3.5 font-inter text-xs font-semibold text-white shadow-[0_8px_24px_-10px_#dc02ce] transition-colors hover:bg-[#ef2ae0]"
                        >
                            <Crown className="size-3.5" />
                            Upgrade to post more
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setIsDialogOpen(true)}
                            disabled={pending}
                            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#5c53fe] px-3.5 font-inter text-xs font-semibold text-white shadow-[0_8px_24px_-10px_#5c53fe] transition-colors hover:bg-[#6d65ff] disabled:opacity-60"
                        >
                            <Plus className="size-3.5" />
                            Add job
                        </button>
                    )
                }
            />

            <Toast message={notice} />

            {usage && !usage.isPremium ? (
                <div
                    className={cn(
                        "flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between",
                        limitReached
                            ? "border-[#dc02ce]/30 bg-[#dc02ce]/[0.08]"
                            : "border-white/[0.07] bg-[#141416]"
                    )}
                >
                    <div className="min-w-0">
                        <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                            {limitReached
                                ? "You have used all 3 free job posts"
                                : `${remainingPosts} free job post${remainingPosts === 1 ? "" : "s"} left`}
                        </p>
                        <p className="mt-1 font-inter text-[11px] text-[#a1a4aa]">
                            {usage.used} of {usage.limit} free postings used.
                            Premium unlocks unlimited job postings.
                        </p>
                    </div>
                    <Link
                        href="/upgrade?for=recruiter"
                        className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#dc02ce]/30 bg-[#dc02ce]/15 px-3 font-inter text-[11px] font-semibold text-[#f0a6ef] transition-colors hover:bg-[#dc02ce]/25 hover:text-white"
                    >
                        <Crown className="size-3.5" />
                        Upgrade to Premium
                    </Link>
                </div>
            ) : null}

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
                    label="Interviews"
                    value="—"
                    detail="No interviews scheduled"
                    icon={CalendarClock}
                    accent="blue"
                />
                <StatCard
                    label="Free posts left"
                    value={
                        usage?.isPremium
                            ? "Unlimited"
                            : String(remainingPosts ?? 0)
                    }
                    detail={
                        usage?.isPremium
                            ? "Premium plan active"
                            : `${usage?.used ?? 0} of ${usage?.limit ?? 3} used`
                    }
                    icon={UserRoundCheck}
                    accent="green"
                />
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <Panel
                    title="Your job postings"
                    description="Roles currently visible to candidates"
                    action={
                        <Link
                            href="/dashboard/recruiter/jobs"
                            className="inline-flex items-center gap-1 font-inter text-[11px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                        >
                            Manage all
                            <ArrowUpRight className="size-3" />
                        </Link>
                    }
                    contentClassName="p-0 pt-4"
                >
                    {jobs.length === 0 ? (
                        <div className="px-5 pb-5">
                            <EmptyState
                                icon={BriefcaseBusiness}
                                title="No job postings yet"
                                description="Create your first posting to start receiving applicants."
                                action={
                                    limitReached ? undefined : (
                                        <button
                                            type="button"
                                            onClick={() => setIsDialogOpen(true)}
                                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#5c53fe] px-3 font-inter text-[11px] font-semibold text-white transition-colors hover:bg-[#6d65ff]"
                                        >
                                            <Plus className="size-3.5" />
                                            Add job
                                        </button>
                                    )
                                }
                            />
                        </div>
                    ) : (
                    <div className="divide-y divide-white/[0.05]">
                        {jobs.map((job) => (
                            <div
                                key={job.id}
                                className={cn(
                                    "flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between",
                                    job.id === justAdded &&
                                        "bg-[#5c53fe]/[0.06]"
                                )}
                            >
                                <div className="flex min-w-0 items-start gap-3">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a49eff]">
                                        <BriefcaseBusiness className="size-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                                                {job.title}
                                            </p>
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
                                            <span className="text-white/15">|</span>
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

                                <div className="flex items-center justify-between gap-4 sm:justify-end">
                                    <div className="text-right">
                                        <p className="font-inter text-sm font-semibold text-[#f4f4f5]">
                                            {job.applicants}
                                        </p>
                                        <p className="font-inter text-[10px] text-[#7c7f87]">
                                            applicants
                                        </p>
                                    </div>
                                    <div className="flex min-w-[92px] flex-col items-end gap-1.5">
                                        <StatusPill status={job.status} />
                                        <span className="font-inter text-[10px] text-[#7c7f87]">
                                            {job.posted}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    )}

                    <div className="border-t border-white/[0.06] px-5 py-3">
                        {limitReached ? (
                            <Link
                                href="/upgrade?for=recruiter"
                                className="inline-flex items-center gap-1.5 font-inter text-[11px] font-semibold text-[#f0a6ef] transition-colors hover:text-white"
                            >
                                <Crown className="size-3" />
                                Upgrade to post more
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setIsDialogOpen(true)}
                                className="inline-flex items-center gap-1.5 font-inter text-[11px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                            >
                                <Plus className="size-3" />
                                Add another job
                            </button>
                        )}
                    </div>
                </Panel>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Recent applicants"
                        description="Newest candidates in your pipeline"
                        action={
                            <Link
                                href="/dashboard/recruiter/applications"
                                className="font-inter text-[11px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                            >
                                View all
                            </Link>
                        }
                        contentClassName="pt-4"
                    >
                        <EmptyState
                            icon={Users}
                            title="No applicants yet"
                            description="Candidates will appear here once they apply to a job."
                        />
                    </Panel>

                    <Panel
                        title="Hiring funnel"
                        description="Conversion across all open roles"
                        contentClassName="pt-4"
                    >
                        <EmptyState
                            icon={UserRoundCheck}
                            title="No pipeline data yet"
                            description="Stage counts will appear here as candidates move through your pipeline."
                        />
                    </Panel>
                </div>
            </div>

            <AddJobDialog
                key={isDialogOpen ? "open" : "closed"}
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                onAdd={handleAddJob}
            />
        </div>
    );
}
