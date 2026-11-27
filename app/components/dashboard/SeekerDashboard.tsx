"use client";

import Link from "next/link";
import {
    ArrowUpRight,
    Banknote,
    Bookmark,
    Briefcase,
    CalendarCheck,
    CheckCircle2,
    Circle,
    Eye,
    MapPin,
    Search,
    Send,
    Sparkles,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";

import {
    InitialsAvatar,
    PageHeading,
    Panel,
    ProgressBar,
    StatCard,
    StatusPill,
    TableHead,
    TableRow,
    TableShell,
} from "./ui";

const statistics = [
    {
        label: "Applications sent",
        value: "24",
        detail: "6 awaiting response",
        trend: { value: "+3 this week", direction: "up" as const },
        icon: Send,
        accent: "purple" as const,
    },
    {
        label: "Saved jobs",
        value: "8",
        detail: "2 closing soon",
        icon: Bookmark,
        accent: "pink" as const,
    },
    {
        label: "Profile views",
        value: "132",
        detail: "vs. last month",
        trend: { value: "+12%", direction: "up" as const },
        icon: Eye,
        accent: "blue" as const,
    },
    {
        label: "Interviews",
        value: "3",
        detail: "Next on Thu, 2:00 PM",
        icon: CalendarCheck,
        accent: "green" as const,
    },
];

const pipeline = [
    { stage: "Applied", count: 24, percent: 100 },
    { stage: "Screening", count: 9, percent: 38 },
    { stage: "Interview", count: 3, percent: 13 },
    { stage: "Offer", count: 1, percent: 4 },
];

const applications = [
    {
        company: "Linear",
        role: "Senior Product Designer",
        applied: "Mar 12",
        status: "In review",
    },
    {
        company: "Vercel",
        role: "Frontend Engineer",
        applied: "Mar 10",
        status: "Interview",
    },
    {
        company: "Stripe",
        role: "Product Designer",
        applied: "Mar 8",
        status: "Screening",
    },
    {
        company: "Notion",
        role: "Design Systems Lead",
        applied: "Mar 5",
        status: "Applied",
    },
    {
        company: "Figma",
        role: "UX Researcher",
        applied: "Feb 28",
        status: "Rejected",
    },
];

const recommended = [
    {
        company: "Notion",
        role: "Product Designer",
        location: "Remote",
        type: "Full-time",
        salary: "$120k - $150k",
    },
    {
        company: "Figma",
        role: "Design Systems Lead",
        location: "Hybrid · San Francisco",
        type: "Full-time",
        salary: "$140k - $170k",
    },
    {
        company: "Airbnb",
        role: "Senior UX Designer",
        location: "Remote",
        type: "Contract",
        salary: "$130k - $160k",
    },
];

const profileTasks = [
    { label: "Resume uploaded", done: true },
    { label: "Portfolio linked", done: true },
    { label: "Skills added", done: true },
    { label: "Add work experience", done: false },
];

export function SeekerDashboard() {
    const { data: session } = useSession();
    const firstName =
        session?.user?.name?.trim().split(" ")[0] ||
        session?.user?.email?.split("@")[0] ||
        "";

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Job Seeker"
                title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
                description="Keep the momentum going — review your pipeline and discover roles picked for your profile."
                action={
                    <Link
                        href="/dashboard/seeker/jobs"
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#5c53fe] px-3.5 font-inter text-xs font-semibold text-white shadow-[0_8px_24px_-10px_#5c53fe] transition-colors hover:bg-[#6d65ff]"
                    >
                        <Search className="size-3.5" />
                        Browse jobs
                    </Link>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statistics.map((stat) => (
                    <StatCard key={stat.label} {...stat} />
                ))}
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <Panel
                    title="Recent applications"
                    description="Your latest activity across companies"
                    action={
                        <Link
                            href="/dashboard/seeker/applications"
                            className="inline-flex items-center gap-1 font-inter text-[11px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                        >
                            View all
                            <ArrowUpRight className="size-3" />
                        </Link>
                    }
                    contentClassName="p-0 pt-4"
                >
                    <TableShell>
                        <TableHead>
                            <span className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_80px_88px] gap-3">
                                <span>Company</span>
                                <span>Role</span>
                                <span>Applied</span>
                                <span>Status</span>
                            </span>
                        </TableHead>
                        {applications.map((application) => (
                            <TableRow key={`${application.company}-${application.role}`}>
                                <span className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_80px_88px] gap-3">
                                    <span className="flex min-w-0 items-center gap-2.5">
                                        <InitialsAvatar
                                            name={application.company}
                                            className="size-7 text-[10px]"
                                        />
                                        <span className="truncate font-medium text-[#f4f4f5]">
                                            {application.company}
                                        </span>
                                    </span>
                                    <span className="truncate text-[#a1a4aa]">
                                        {application.role}
                                    </span>
                                    <span className="text-[#7c7f87]">
                                        {application.applied}
                                    </span>
                                    <StatusPill status={application.status} />
                                </span>
                            </TableRow>
                        ))}
                    </TableShell>
                </Panel>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Application pipeline"
                        description="Where your applications stand"
                        contentClassName="space-y-4 pt-4"
                    >
                        {pipeline.map((stage) => (
                            <div key={stage.stage}>
                                <div className="mb-1.5 flex items-center justify-between font-inter text-xs">
                                    <span className="text-[#a1a4aa]">
                                        {stage.stage}
                                    </span>
                                    <span className="font-semibold text-[#f4f4f5]">
                                        {stage.count}
                                    </span>
                                </div>
                                <ProgressBar value={stage.percent} />
                            </div>
                        ))}
                    </Panel>

                    <Panel
                        title="Profile strength"
                        description="A complete profile gets 3x more views"
                        contentClassName="pt-4"
                    >
                        <div className="flex items-center gap-4">
                            <div className="relative flex size-16 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#0e0e11]">
                                <svg
                                    viewBox="0 0 36 36"
                                    className="absolute inset-0 size-full -rotate-90"
                                    aria-hidden="true"
                                >
                                    <circle
                                        cx="18"
                                        cy="18"
                                        r="15.5"
                                        fill="none"
                                        stroke="rgba(255,255,255,0.07)"
                                        strokeWidth="2.5"
                                    />
                                    <circle
                                        cx="18"
                                        cy="18"
                                        r="15.5"
                                        fill="none"
                                        stroke="url(#profile-gradient)"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeDasharray="97.4"
                                        strokeDashoffset="21.4"
                                    />
                                    <defs>
                                        <linearGradient
                                            id="profile-gradient"
                                            x1="0"
                                            y1="0"
                                            x2="1"
                                            y2="1"
                                        >
                                            <stop offset="0%" stopColor="#5c53fe" />
                                            <stop offset="100%" stopColor="#dc02ce" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <span className="font-manrope text-sm font-semibold text-[#f4f4f5]">
                                    78%
                                </span>
                            </div>
                            <div className="min-w-0">
                                <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                    Looking good
                                </p>
                                <p className="mt-0.5 font-inter text-[11px] leading-relaxed text-[#7c7f87]">
                                    One more step to stand out to recruiters.
                                </p>
                            </div>
                        </div>

                        <ul className="mt-4 space-y-2.5">
                            {profileTasks.map((task) => (
                                <li
                                    key={task.label}
                                    className="flex items-center gap-2 font-inter text-xs"
                                >
                                    {task.done ? (
                                        <CheckCircle2 className="size-4 text-emerald-300" />
                                    ) : (
                                        <Circle className="size-4 text-[#7c7f87]" />
                                    )}
                                    <span
                                        className={
                                            task.done
                                                ? "text-[#a1a4aa] line-through decoration-white/20"
                                                : "text-[#f4f4f5]"
                                        }
                                    >
                                        {task.label}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        <Link
                            href="/dashboard/seeker/settings"
                            className="mt-4 inline-flex items-center gap-1.5 font-inter text-[11px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                        >
                            Complete profile
                            <ArrowUpRight className="size-3" />
                        </Link>
                    </Panel>
                </div>
            </div>

            <Panel
                title="Recommended for you"
                description="Based on your skills and recent activity"
                action={
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5c53fe]/25 bg-[#5c53fe]/10 px-2 py-0.5 font-inter text-[10px] font-semibold text-[#a49eff]">
                        <Sparkles className="size-3" />
                        Smart matches
                    </span>
                }
                contentClassName="grid gap-3 pt-4 md:grid-cols-3"
            >
                {recommended.map((job) => (
                    <article
                        key={`${job.company}-${job.role}`}
                        className="group flex min-w-0 flex-col rounded-lg border border-white/[0.06] bg-[#0f0f11] p-4 transition-colors hover:border-[#5c53fe]/40"
                    >
                        <div className="flex items-center justify-between">
                            <InitialsAvatar
                                name={job.company}
                                className="size-8 text-[11px]"
                            />
                            <button
                                type="button"
                                aria-label={`Save ${job.role} at ${job.company}`}
                                className="flex size-7 items-center justify-center rounded-md text-[#7c7f87] transition-colors hover:bg-white/5 hover:text-white"
                            >
                                <Bookmark className="size-3.5" />
                            </button>
                        </div>
                        <h4 className="mt-3 font-inter text-sm font-semibold text-[#f4f4f5]">
                            {job.role}
                        </h4>
                        <p className="mt-0.5 font-inter text-xs text-[#a1a4aa]">
                            {job.company}
                        </p>
                        <div className="mt-3 space-y-1.5 font-inter text-[11px] text-[#7c7f87]">
                            <p className="flex items-center gap-1.5">
                                <MapPin className="size-3" />
                                {job.location}
                            </p>
                            <p className="flex items-center gap-1.5">
                                <Briefcase className="size-3" />
                                {job.type}
                            </p>
                            <p className="flex items-center gap-1.5">
                                <Banknote className="size-3" />
                                {job.salary}
                            </p>
                        </div>
                        <Link
                            href="/dashboard/seeker/jobs"
                            className="mt-4 inline-flex items-center gap-1 font-inter text-[11px] font-semibold text-[#a49eff] transition-colors group-hover:text-white"
                        >
                            View role
                            <ArrowUpRight className="size-3" />
                        </Link>
                    </article>
                ))}
            </Panel>
        </div>
    );
}
