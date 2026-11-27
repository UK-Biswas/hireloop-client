"use client";

import * as React from "react";
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    Banknote,
    BriefcaseBusiness,
    CalendarClock,
    CheckCircle2,
    MapPin,
    Plus,
    Sparkles,
    UserRoundCheck,
    Users,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { AddJobDialog, type NewJobInput } from "./AddJobDialog";
import { addRecruiterJob, useRecruiterJobs } from "./jobs-store";
import {
    InitialsAvatar,
    PageHeading,
    Panel,
    ProgressBar,
    StatCard,
    StatusPill,
} from "./ui";

const recentApplicants = [
    {
        name: "Maya Chen",
        role: "Senior Product Designer",
        time: "2h ago",
        status: "In review",
    },
    {
        name: "Jordan Lee",
        role: "Frontend Engineer",
        time: "5h ago",
        status: "Interview",
    },
    {
        name: "Priya Nair",
        role: "Growth Marketing Manager",
        time: "1d ago",
        status: "New",
    },
    {
        name: "Tom Becker",
        role: "Customer Success Lead",
        time: "2d ago",
        status: "Screening",
    },
];

const funnel = [
    { stage: "Applied", count: 148, percent: 100 },
    { stage: "Screened", count: 54, percent: 36 },
    { stage: "Interviewed", count: 12, percent: 8 },
    { stage: "Hired", count: 4, percent: 3 },
];

export function RecruiterDashboard() {
    const jobs = useRecruiterJobs();
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [justAdded, setJustAdded] = React.useState<string | null>(null);

    const activeJobs = jobs.filter((job) => job.status === "Active").length;
    const totalApplicants = jobs.reduce(
        (total, job) => total + job.applicants,
        0
    );

    function handleAddJob(input: NewJobInput) {
        const job = addRecruiterJob(input);
        setJustAdded(job.id);
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Recruiter"
                title="Hiring dashboard"
                description="Manage your open roles, keep candidates moving, and spot where to focus next."
                action={
                    <button
                        type="button"
                        onClick={() => setIsDialogOpen(true)}
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#5c53fe] px-3.5 font-inter text-xs font-semibold text-white shadow-[0_8px_24px_-10px_#5c53fe] transition-colors hover:bg-[#6d65ff]"
                    >
                        <Plus className="size-3.5" />
                        Add job
                    </button>
                }
            />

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
                    trend={{ value: "+18 this week", direction: "up" }}
                    detail="Across all roles"
                    icon={Users}
                    accent="pink"
                />
                <StatCard
                    label="Interviews"
                    value="12"
                    detail="4 scheduled this week"
                    icon={CalendarClock}
                    accent="blue"
                />
                <StatCard
                    label="Hires this month"
                    value="4"
                    trend={{ value: "+1 vs. last month", direction: "up" }}
                    detail="Avg. 21 days to hire"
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

                    <div className="border-t border-white/[0.06] px-5 py-3">
                        <button
                            type="button"
                            onClick={() => setIsDialogOpen(true)}
                            className="inline-flex items-center gap-1.5 font-inter text-[11px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                        >
                            <Plus className="size-3" />
                            Add another job
                        </button>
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
                        contentClassName="space-y-3 pt-4"
                    >
                        {recentApplicants.map((applicant) => (
                            <div
                                key={applicant.name}
                                className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-[#0f0f11] p-2.5"
                            >
                                <InitialsAvatar
                                    name={applicant.name}
                                    className="size-8 text-[10px]"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-inter text-xs font-semibold text-[#f4f4f5]">
                                        {applicant.name}
                                    </p>
                                    <p className="truncate font-inter text-[10px] text-[#7c7f87]">
                                        {applicant.role}
                                    </p>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1">
                                    <StatusPill status={applicant.status} />
                                    <span className="font-inter text-[9px] text-[#7c7f87]">
                                        {applicant.time}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </Panel>

                    <Panel
                        title="Hiring funnel"
                        description="Conversion across all open roles"
                        contentClassName="space-y-4 pt-4"
                    >
                        {funnel.map((item) => (
                            <div key={item.stage}>
                                <div className="mb-1.5 flex items-center justify-between font-inter text-xs">
                                    <span className="text-[#a1a4aa]">
                                        {item.stage}
                                    </span>
                                    <span className="font-semibold text-[#f4f4f5]">
                                        {item.count}
                                    </span>
                                </div>
                                <ProgressBar value={item.percent} />
                            </div>
                        ))}
                        <div className="flex items-center justify-between rounded-lg border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-2">
                            <span className="inline-flex items-center gap-1.5 font-inter text-[11px] text-emerald-200">
                                <CheckCircle2 className="size-3.5" />
                                4 hires completed
                            </span>
                            <ArrowRight className="size-3.5 text-emerald-300" />
                        </div>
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
