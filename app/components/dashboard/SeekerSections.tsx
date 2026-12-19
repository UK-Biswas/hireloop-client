"use client";

import * as React from "react";
import Link from "next/link";
import {
    ArrowUpRight,
    Banknote,
    Bookmark,
    Briefcase,
    CalendarCheck,
    CheckCircle2,
    CreditCard,
    Download,
    FileText,
    MapPin,
    Send,
    Settings,
    ShieldCheck,
    Sparkles,
    Trash2,
    UserRound,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

import {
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
    removeSavedJob,
    toggleSavedJob,
    useSavedJobIds,
    type SeekerJob,
} from "./seeker-jobs-data";
import {
    SEEKER_APPLICATION_STAGES,
    getApplicationOutcomeSummary,
    getApplicationScheduleInfo,
    getUpcomingApplicationEvents,
    useSeekerApplications,
} from "./seeker-applications-store";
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

function JobMeta({ job }: { job: SeekerJob }) {
    return (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-inter text-[11px] text-[#7c7f87]">
            <span className="inline-flex items-center gap-1">
                <MapPin className="size-3" />
                {job.location}
            </span>
            <span className="inline-flex items-center gap-1">
                <Briefcase className="size-3" />
                {job.type}
            </span>
            <span className="inline-flex items-center gap-1">
                <Banknote className="size-3" />
                {job.salary}
            </span>
        </div>
    );
}

function SaveJobButton({ job }: { job: SeekerJob }) {
    const savedIds = useSavedJobIds();
    const isSaved = savedIds.includes(job.id);

    return (
        <button
            type="button"
            onClick={() => toggleSavedJob(job.id)}
            aria-label={isSaved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
            aria-pressed={isSaved}
            className={cn(
                "flex size-8 items-center justify-center rounded-md border transition-colors",
                isSaved
                    ? "border-[#5c53fe]/40 bg-[#5c53fe]/15 text-[#c7c3ff]"
                    : "border-white/[0.08] bg-white/[0.02] text-[#7c7f87] hover:bg-white/[0.06] hover:text-white"
            )}
        >
            <Bookmark
                className={cn("size-3.5", isSaved && "fill-current")}
            />
        </button>
    );
}

function JobCard({ job }: { job: SeekerJob }) {
    return (
        <article className="flex min-w-0 flex-col rounded-xl border border-white/[0.07] bg-[#0f0f11] p-4 transition-colors hover:border-[#5c53fe]/35">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <InitialsAvatar
                        name={job.company}
                        className="size-10 text-xs"
                    />
                    <div className="min-w-0">
                        <h3 className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                            {job.title}
                        </h3>
                        <p className="truncate font-inter text-xs text-[#a1a4aa]">
                            {job.company} · {job.posted}
                        </p>
                    </div>
                </div>
                <SaveJobButton job={job} />
            </div>

            <JobMeta job={job} />

            <div className="mt-3 flex flex-wrap gap-1.5">
                {job.tags.map((tag) => (
                    <span
                        key={tag}
                        className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-inter text-[10px] text-[#a1a4aa]"
                    >
                        {tag}
                    </span>
                ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <span className="inline-flex items-center gap-1.5 font-inter text-[10px] font-semibold text-[#7c7f87]">
                    <Sparkles className="size-3 text-[#a49eff]" />
                    {job.workMode}
                </span>
                <Link
                    href={`/browse-jobs/${encodeURIComponent(job.id)}/checkout`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#5c53fe] px-3 font-inter text-[11px] font-semibold text-white transition-colors hover:bg-[#6d65ff]"
                >
                    Apply now
                    <ArrowUpRight className="size-3" />
                </Link>
            </div>
        </article>
    );
}

export function SeekerJobsPage({ jobs }: { jobs: SeekerJob[] }) {
    const [query, setQuery] = React.useState("");
    const [workMode, setWorkMode] = React.useState("all");
    const [type, setType] = React.useState("all");
    const savedIds = useSavedJobIds();
    const [savedOnly, setSavedOnly] = React.useState(false);

    const results = jobs.filter((job) => {
        const matchesQuery =
            !query ||
            `${job.title} ${job.company} ${job.tags.join(" ")}`
                .toLowerCase()
                .includes(query.toLowerCase());
        const matchesMode = workMode === "all" || job.workMode === workMode;
        const matchesType = type === "all" || job.type === type;
        const matchesSaved = !savedOnly || savedIds.includes(job.id);

        return matchesQuery && matchesMode && matchesType && matchesSaved;
    });

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Job Seeker"
                title="Browse jobs"
                description="Search live roles from vetted teams. Save the ones you like and apply when you are ready."
                action={
                    <Link
                        href="/dashboard/seeker/saved-jobs"
                        className={secondaryButtonClass}
                    >
                        <Bookmark className="size-3.5" />
                        Saved jobs ({savedIds.length})
                    </Link>
                }
            />

            <Panel
                title="Open roles"
                description={`${results.length} of ${jobs.length} roles match your filters`}
                contentClassName="space-y-4 pt-4"
            >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <SearchField
                        value={query}
                        onChange={setQuery}
                        placeholder="Search role, company or skill..."
                    />
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <FilterSelect
                            label="Work mode"
                            value={workMode}
                            onChange={setWorkMode}
                            className="sm:w-36"
                            options={[
                                { value: "all", label: "All modes" },
                                { value: "Remote", label: "Remote" },
                                { value: "Hybrid", label: "Hybrid" },
                                { value: "On-site", label: "On-site" },
                            ]}
                        />
                        <FilterSelect
                            label="Employment type"
                            value={type}
                            onChange={setType}
                            className="sm:w-36"
                            options={[
                                { value: "all", label: "All types" },
                                { value: "Full-time", label: "Full-time" },
                                { value: "Part-time", label: "Part-time" },
                                { value: "Contract", label: "Contract" },
                                { value: "Internship", label: "Internship" },
                            ]}
                        />
                    </div>
                </div>

                <FilterTabs
                    value={savedOnly ? "saved" : "all"}
                    onChange={(value) => setSavedOnly(value === "saved")}
                    options={[
                        {
                            value: "all",
                            label: "All jobs",
                            count: jobs.length,
                        },
                        {
                            value: "saved",
                            label: "Saved",
                            count: savedIds.length,
                        },
                    ]}
                />

                {results.length === 0 ? (
                    <EmptyState
                        icon={Briefcase}
                        title="No roles match those filters"
                        description="Try clearing the search or choosing a different work mode."
                        action={
                            <button
                                type="button"
                                onClick={() => {
                                    setQuery("");
                                    setWorkMode("all");
                                    setType("all");
                                    setSavedOnly(false);
                                }}
                                className={secondaryButtonClass}
                            >
                                Reset filters
                            </button>
                        }
                    />
                ) : (
                    <div className="grid gap-3 lg:grid-cols-2">
                        {results.map((job) => (
                            <JobCard key={job.id} job={job} />
                        ))}
                    </div>
                )}
            </Panel>
        </div>
    );
}

export function SeekerSavedJobsPage({ jobs }: { jobs: SeekerJob[] }) {
    const savedIds = useSavedJobIds();
    const savedJobs = jobs.filter((job) => savedIds.includes(job.id));

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Job Seeker"
                title="Saved jobs"
                description="Keep track of roles worth a second look. Saved jobs are stored on this device."
                action={
                    <Link
                        href="/dashboard/seeker/jobs"
                        className={primaryButtonClass}
                    >
                        <Briefcase className="size-3.5" />
                        Browse more jobs
                    </Link>
                }
            />

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Saved roles"
                    value={String(savedJobs.length)}
                    detail="Across all companies"
                    icon={Bookmark}
                    accent="purple"
                />
                <StatCard
                    label="Remote friendly"
                    value={String(
                        savedJobs.filter((job) => job.workMode === "Remote")
                            .length
                    )}
                    detail="Work from anywhere"
                    icon={MapPin}
                    accent="blue"
                />
                <StatCard
                    label="Top salary"
                    value={savedJobs[0]?.salary.split(" - ")[1] ?? "—"}
                    detail="Highest saved range"
                    icon={Banknote}
                    accent="green"
                />
            </div>

            <Panel
                title="Your shortlist"
                description={`${savedJobs.length} saved ${savedJobs.length === 1 ? "role" : "roles"}`}
                contentClassName="pt-4"
            >
                {savedJobs.length === 0 ? (
                    <EmptyState
                        icon={Bookmark}
                        title="Nothing saved yet"
                        description="Tap the bookmark icon on any role to keep it here for later."
                        action={
                            <Link
                                href="/dashboard/seeker/jobs"
                                className={primaryButtonClass}
                            >
                                Find jobs
                            </Link>
                        }
                    />
                ) : (
                    <div className="space-y-3">
                        {savedJobs.map((job) => (
                            <article
                                key={job.id}
                                className="flex flex-col gap-3 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex min-w-0 items-start gap-3">
                                    <InitialsAvatar
                                        name={job.company}
                                        className="size-9 text-[11px]"
                                    />
                                    <div className="min-w-0">
                                        <h3 className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                                            {job.title}
                                        </h3>
                                        <p className="font-inter text-xs text-[#a1a4aa]">
                                            {job.company}
                                        </p>
                                        <JobMeta job={job} />
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    <Link
                                        href="/dashboard/seeker/jobs"
                                        className={secondaryButtonClass}
                                    >
                                        View role
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => removeSavedJob(job.id)}
                                        aria-label={`Remove ${job.title} from saved jobs`}
                                        className={subtleButtonClass}
                                    >
                                        <Trash2 className="size-3" />
                                        Remove
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </Panel>
        </div>
    );
}

const seekerStatuses = ["All", ...SEEKER_APPLICATION_STAGES] as const;

export function SeekerApplicationsPage() {
    const { data: session, isPending: sessionLoading } = useSession();
    const userId = session?.user?.id ?? null;
    const { applications, loading, error } = useSeekerApplications(userId);
    const isLoading = sessionLoading || loading;
    const [query, setQuery] = React.useState("");
    const [status, setStatus] = React.useState("All");

    const results = applications.filter((application) => {
        const matchesQuery =
            !query ||
            `${application.company} ${application.role} ${application.location}`
                .toLowerCase()
                .includes(query.toLowerCase());
        const matchesStatus =
            status === "All" || application.status === status;

        return matchesQuery && matchesStatus;
    });

    const counts = SEEKER_APPLICATION_STAGES.reduce<Record<string, number>>(
        (acc, stage) => {
            acc[stage] = applications.filter(
                (application) => application.status === stage
            ).length;
            return acc;
        },
        {}
    );

    const interviewCount = counts.Interview ?? 0;
    const offerCount = counts.Offer ?? 0;
    const hiredCount = counts.Hired ?? 0;
    const awaitingCount = counts.Applied ?? 0;
    const respondedCount = applications.length - awaitingCount;
    const responseRate =
        applications.length > 0
            ? Math.round((respondedCount / applications.length) * 100)
            : 0;

    const events = getUpcomingApplicationEvents(applications);
    const nextInterview = events.find(
        (event) => event.label === "Interview"
    );

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Job Seeker"
                title="Applications"
                description="Every application in one place, from first submission to final offer."
                action={
                    <Link
                        href="/dashboard/seeker/jobs"
                        className={primaryButtonClass}
                    >
                        <Send className="size-3.5" />
                        Find more roles
                    </Link>
                }
            />

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Total applications"
                    value={isLoading ? "—" : String(applications.length)}
                    detail={
                        applications.length > 0
                            ? `${awaitingCount} awaiting response`
                            : "Start applying to roles"
                    }
                    icon={Send}
                    accent="purple"
                />
                <StatCard
                    label="Interviews"
                    value={isLoading ? "—" : String(interviewCount)}
                    detail={
                        nextInterview
                            ? `Next: ${nextInterview.formatted}`
                            : "No interviews scheduled"
                    }
                    icon={CalendarCheck}
                    accent="green"
                />
                <StatCard
                    label="Offers & hires"
                    value={
                        isLoading
                            ? "—"
                            : String(offerCount + hiredCount)
                    }
                    detail={`Offers ${offerCount} · Hired ${hiredCount} · ${responseRate}% responded`}
                    icon={FileText}
                    accent="blue"
                />
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
                <Panel
                    title="All applications"
                    description={`${results.length} of ${applications.length} shown`}
                    contentClassName="space-y-4 pt-4"
                >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <SearchField
                            value={query}
                            onChange={setQuery}
                            placeholder="Search company, role or location..."
                        />
                        <FilterSelect
                            label="Application status"
                            value={status}
                            onChange={setStatus}
                            className="sm:w-40"
                            options={seekerStatuses.map((value) => ({
                                value,
                                label: value,
                            }))}
                        />
                    </div>

                    {isLoading ? (
                        <EmptyState
                            icon={FileText}
                            title="Loading applications"
                            description="Fetching your latest application status."
                        />
                    ) : error && applications.length === 0 ? (
                        <EmptyState
                            icon={FileText}
                            title="Could not load applications"
                            description={error}
                        />
                    ) : results.length === 0 ? (
                        <EmptyState
                            icon={FileText}
                            title={
                                applications.length === 0
                                    ? "No applications yet"
                                    : "No applications found"
                            }
                            description={
                                applications.length === 0
                                    ? "Apply to a role and its status will appear here."
                                    : "Try a different search term or status filter."
                            }
                            action={
                                applications.length === 0 ? (
                                    <Link
                                        href="/dashboard/seeker/jobs"
                                        className={primaryButtonClass}
                                    >
                                        <Send className="size-3.5" />
                                        Browse jobs
                                    </Link>
                                ) : undefined
                            }
                        />
                    ) : (
                        <TableShell>
                            <TableHead>
                                <span className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_110px_100px_190px] gap-3">
                                    <span>Company</span>
                                    <span>Role</span>
                                    <span>Applied</span>
                                    <span>Status</span>
                                    <span>Schedule</span>
                                </span>
                            </TableHead>
                            {results.map((application) => {
                                const scheduleInfo =
                                    getApplicationScheduleInfo(application);
                                const outcomeSummary =
                                    getApplicationOutcomeSummary(application);

                                return (
                                    <TableRow key={application.id}>
                                        <span className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_110px_100px_190px] gap-3">
                                            <span className="flex min-w-0 items-center gap-2.5">
                                                <InitialsAvatar
                                                    name={application.company}
                                                    className="size-7 text-[10px]"
                                                />
                                                <span className="min-w-0">
                                                    <span className="block truncate font-medium text-[#f4f4f5]">
                                                        {application.company}
                                                    </span>
                                                    <span className="block truncate font-inter text-[10px] text-[#7c7f87]">
                                                        {application.location}
                                                    </span>
                                                </span>
                                            </span>
                                            <span className="truncate text-[#a1a4aa]">
                                                {application.role}
                                            </span>
                                            <span className="text-[#7c7f87]">
                                                {application.applied}
                                            </span>
                                            <StatusPill
                                                status={application.status}
                                            />
                                            <span className="min-w-0">
                                                <span className="block truncate text-[11px] text-[#a1a4aa]">
                                                    {scheduleInfo
                                                        ? `${scheduleInfo.label}: ${scheduleInfo.formatted}`
                                                        : "—"}
                                                </span>
                                                {outcomeSummary ? (
                                                    <span className="block truncate font-inter text-[10px] text-[#7c7f87]">
                                                        {outcomeSummary}
                                                    </span>
                                                ) : null}
                                            </span>
                                        </span>
                                    </TableRow>
                                );
                            })}
                        </TableShell>
                    )}
                </Panel>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Pipeline"
                        description="Where you stand overall"
                        contentClassName="space-y-4 pt-4"
                    >
                        {SEEKER_APPLICATION_STAGES.map((stage) => {
                            const count = counts[stage] ?? 0;
                            const percent =
                                (count / Math.max(applications.length, 1)) *
                                100;

                            return (
                                <div key={stage}>
                                    <div className="mb-1.5 flex items-center justify-between font-inter text-xs">
                                        <span className="text-[#a1a4aa]">
                                            {stage}
                                        </span>
                                        <span className="font-semibold text-[#f4f4f5]">
                                            {count}
                                        </span>
                                    </div>
                                    <ProgressBar value={percent} />
                                </div>
                            );
                        })}
                    </Panel>

                    <Panel
                        title="Next step"
                        description="Your scheduled interviews & offers"
                        contentClassName="pt-4"
                    >
                        {events.length === 0 ? (
                            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                                <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                    Nothing scheduled yet
                                </p>
                                <p className="mt-1 font-inter text-[11px] leading-relaxed text-[#7c7f87]">
                                    When a recruiter sets an interview, offer
                                    or hiring time, it will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2.5">
                                {events.slice(0, 3).map((event) => {
                                    const outcomeSummary =
                                        getApplicationOutcomeSummary(
                                            event.application
                                        );

                                    return (
                                        <div
                                            key={`${event.application.id}-${event.label}-${event.date.toISOString()}`}
                                            className="rounded-lg border border-[#5c53fe]/20 bg-[#5c53fe]/[0.07] p-3"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="min-w-0 font-inter text-xs font-semibold text-[#c7c3ff]">
                                                    {event.label} ·{" "}
                                                    {event.application.role}
                                                </p>
                                                <StatusPill
                                                    status={
                                                        event.application
                                                            .status
                                                    }
                                                />
                                            </div>
                                            <p className="mt-1 font-inter text-[11px] leading-relaxed text-[#9a94d8]">
                                                {event.application.company} —{" "}
                                                {event.formatted}
                                            </p>
                                            {outcomeSummary ? (
                                                <p className="mt-1 font-inter text-[10px] leading-relaxed text-[#9a94d8]">
                                                    {outcomeSummary}
                                                </p>
                                            ) : null}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        <Link
                            href="/dashboard/seeker/settings"
                            className="mt-3 inline-flex items-center gap-1 font-inter text-[11px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                        >
                            Update your profile
                            <ArrowUpRight className="size-3" />
                        </Link>
                    </Panel>
                </div>
            </div>
        </div>
    );
}

const invoices = [
    { id: "INV-2026-003", date: "Mar 1, 2026", amount: "$19.00", status: "Paid" },
    { id: "INV-2026-002", date: "Feb 1, 2026", amount: "$19.00", status: "Paid" },
    { id: "INV-2026-001", date: "Jan 1, 2026", amount: "$19.00", status: "Paid" },
    { id: "INV-2025-012", date: "Dec 1, 2025", amount: "$19.00", status: "Paid" },
];

export function SeekerBillingPage() {
    const [notice, setNotice] = React.useState<string | null>(null);
    const [billingEmail, setBillingEmail] = React.useState(
        "alex.morgan@example.com"
    );

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Job Seeker"
                title="Billing"
                description="Manage your subscription, payment method and invoices."
                action={
                    <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#5c53fe]/25 bg-[#5c53fe]/10 px-3 font-inter text-xs font-semibold text-[#c7c3ff]">
                        <ShieldCheck className="size-3.5" />
                        Professional tier
                    </span>
                }
            />

            <Toast message={notice} />

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                <Panel
                    title="Current plan"
                    description="Renews on April 1, 2026"
                    contentClassName="pt-4"
                >
                    <div className="rounded-xl border border-[#5c53fe]/25 bg-[linear-gradient(135deg,#5c53fe18,#dc02ce0d)] p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="font-inter text-[11px] font-semibold tracking-[0.12em] text-[#a49eff] uppercase">
                                    Professional
                                </p>
                                <p className="mt-2 font-manrope text-3xl font-semibold text-[#f4f4f5]">
                                    $19
                                    <span className="font-inter text-sm font-normal text-[#a1a4aa]">
                                        {" "}
                                        / month
                                    </span>
                                </p>
                            </div>
                            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 font-inter text-[10px] font-semibold text-emerald-300">
                                Active
                            </span>
                        </div>

                        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                            {[
                                "Unlimited applications",
                                "Priority profile placement",
                                "See who viewed your profile",
                                "Early access to new roles",
                            ].map((feature) => (
                                <li
                                    key={feature}
                                    className="flex items-center gap-2 font-inter text-xs text-[#d4d4d8]"
                                >
                                    <CheckCircle2 className="size-3.5 shrink-0 text-emerald-300" />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                        <Link href="/checkout" className={primaryButtonClass}>
                            Manage plan
                        </Link>
                        <button
                            type="button"
                            onClick={() =>
                                setNotice(
                                    "Your invoices will be emailed after the next billing cycle."
                                )
                            }
                            className={secondaryButtonClass}
                        >
                            Billing history
                        </button>
                    </div>
                </Panel>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Usage this month"
                        description="Resets on April 1"
                        contentClassName="space-y-4 pt-4"
                    >
                        <div>
                            <div className="mb-1.5 flex items-center justify-between font-inter text-xs">
                                <span className="text-[#a1a4aa]">
                                    Applications
                                </span>
                                <span className="font-semibold text-[#f4f4f5]">
                                    24 / 50
                                </span>
                            </div>
                            <ProgressBar value={48} />
                        </div>
                        <div>
                            <div className="mb-1.5 flex items-center justify-between font-inter text-xs">
                                <span className="text-[#a1a4aa]">
                                    Profile boosts
                                </span>
                                <span className="font-semibold text-[#f4f4f5]">
                                    1 / 4
                                </span>
                            </div>
                            <ProgressBar value={25} />
                        </div>
                        <div>
                            <div className="mb-1.5 flex items-center justify-between font-inter text-xs">
                                <span className="text-[#a1a4aa]">
                                    Saved jobs
                                </span>
                                <span className="font-semibold text-[#f4f4f5]">
                                    8 / unlimited
                                </span>
                            </div>
                            <ProgressBar value={100} />
                        </div>
                    </Panel>

                    <Panel
                        title="Payment method"
                        description="Used for your subscription"
                        contentClassName="pt-4"
                    >
                        <div className="flex items-center gap-3 rounded-lg border border-white/[0.07] bg-[#0f0f11] p-3">
                            <span className="flex size-10 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a49eff]">
                                <CreditCard className="size-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                    Visa ending in 4242
                                </p>
                                <p className="font-inter text-[10px] text-[#7c7f87]">
                                    Expires 09 / 2028
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    setNotice(
                                        "Payment updates are disabled in this preview."
                                    )
                                }
                                className={subtleButtonClass}
                            >
                                Update
                            </button>
                        </div>

                        <div className="mt-4">
                            <Field
                                label="Billing email"
                                htmlFor="billing-email"
                                hint="Invoices and receipts are sent here."
                            >
                                <input
                                    id="billing-email"
                                    type="email"
                                    value={billingEmail}
                                    onChange={(event) =>
                                        setBillingEmail(event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <button
                                type="button"
                                onClick={() =>
                                    setNotice(
                                        `Billing email updated to ${billingEmail}.`
                                    )
                                }
                                className={cn(secondaryButtonClass, "mt-3")}
                            >
                                Save email
                            </button>
                        </div>
                    </Panel>
                </div>
            </div>

            <Panel
                title="Invoices"
                description="Your recent subscription receipts"
                contentClassName="p-0 pt-4"
            >
                <TableShell>
                    <TableHead>
                        <span>Invoice</span>
                        <span>Date</span>
                        <span>Amount</span>
                        <span>Status</span>
                        <span>Action</span>
                    </TableHead>
                    {invoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                            <span className="font-medium text-[#f4f4f5]">
                                {invoice.id}
                            </span>
                            <span className="text-[#a1a4aa]">
                                {invoice.date}
                            </span>
                            <span className="text-[#a1a4aa]">
                                {invoice.amount}
                            </span>
                            <StatusPill status={invoice.status} />
                            <button
                                type="button"
                                onClick={() =>
                                    setNotice(`${invoice.id} download started.`)
                                }
                                className="inline-flex items-center gap-1 font-inter text-[10px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                            >
                                <Download className="size-3" />
                                PDF
                            </button>
                        </TableRow>
                    ))}
                </TableShell>
            </Panel>
        </div>
    );
}

export function SeekerSettingsPage() {
    const { data: session } = useSession();
    const [name, setName] = React.useState<string | null>(null);
    const [headline, setHeadline] = React.useState(
        "Product designer focused on design systems"
    );
    const [location, setLocation] = React.useState("Austin, TX");
    const [bio, setBio] = React.useState(
        "I design calm, accessible product experiences and love turning messy workflows into simple interfaces."
    );
    const [openToWork, setOpenToWork] = React.useState(true);
    const [jobAlerts, setJobAlerts] = React.useState(true);
    const [weeklyDigest, setWeeklyDigest] = React.useState(false);
    const [notice, setNotice] = React.useState<string | null>(null);
    const [confirmDelete, setConfirmDelete] = React.useState(false);

    const email = session?.user?.email ?? "you@example.com";
    const profileName = name ?? session?.user?.name ?? "";
    const displayName = profileName || "Your profile";

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Job Seeker"
                title="Settings"
                description="Control your public profile, job alerts and account preferences."
            />

            <Toast message={notice} />

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                <div className="flex flex-col gap-6">
                    <Panel
                        title="Profile"
                        description="This is what recruiters see when they find you"
                        contentClassName="space-y-4 pt-4"
                    >
                        <div className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-3">
                            <InitialsAvatar
                                name={displayName}
                                className="size-12 text-sm"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                                    {displayName}
                                </p>
                                <p className="truncate font-inter text-xs text-[#7c7f87]">
                                    {email}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    setNotice(
                                        "Avatar uploads are coming with the media service."
                                    )
                                }
                                className={secondaryButtonClass}
                            >
                                Change photo
                            </button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Full name" htmlFor="seeker-name">
                                <input
                                    id="seeker-name"
                                    value={profileName}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    placeholder="Your name"
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Email" htmlFor="seeker-email">
                                <input
                                    id="seeker-email"
                                    type="email"
                                    value={email}
                                    readOnly
                                    className={cn(
                                        inputClass,
                                        "cursor-not-allowed text-[#7c7f87]"
                                    )}
                                />
                            </Field>
                        </div>

                        <Field label="Headline" htmlFor="seeker-headline">
                            <input
                                id="seeker-headline"
                                value={headline}
                                onChange={(event) =>
                                    setHeadline(event.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>

                        <Field label="Location" htmlFor="seeker-location">
                            <input
                                id="seeker-location"
                                value={location}
                                onChange={(event) =>
                                    setLocation(event.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>

                        <Field
                            label="About you"
                            htmlFor="seeker-bio"
                            hint="A short summary helps recruiters understand your focus."
                        >
                            <textarea
                                id="seeker-bio"
                                value={bio}
                                onChange={(event) =>
                                    setBio(event.target.value)
                                }
                                className={textareaClass}
                            />
                        </Field>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() =>
                                    setNotice("Profile changes saved.")
                                }
                                className={primaryButtonClass}
                            >
                                Save changes
                            </button>
                        </div>
                    </Panel>

                    <Panel
                        title="Danger zone"
                        description="Irreversible account actions"
                        contentClassName="pt-4"
                    >
                        <div className="flex flex-col gap-3 rounded-lg border border-rose-400/15 bg-rose-400/[0.05] p-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-2.5">
                                <Trash2 className="mt-0.5 size-4 shrink-0 text-rose-300" />
                                <div>
                                    <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                        Delete account
                                    </p>
                                    <p className="font-inter text-[11px] text-[#7c7f87]">
                                        Permanently remove your profile and
                                        application history.
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setConfirmDelete((current) => !current);
                                    setNotice(
                                        "Account deletion is disabled for this demo account."
                                    );
                                }}
                                className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 font-inter text-[11px] font-semibold text-rose-300 transition-colors hover:bg-rose-400/20"
                            >
                                {confirmDelete ? "Contact support" : "Delete"}
                            </button>
                        </div>
                    </Panel>
                </div>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Job preferences"
                        description="Choose what shows up in your feed"
                        contentClassName="pt-4"
                    >
                        <Field label="Desired role" htmlFor="desired-role">
                            <select
                                id="desired-role"
                                defaultValue="design"
                                className={inputClass}
                            >
                                <option value="design" className="bg-[#141416]">
                                    Product & UX Design
                                </option>
                                <option
                                    value="engineering"
                                    className="bg-[#141416]"
                                >
                                    Engineering
                                </option>
                                <option
                                    value="marketing"
                                    className="bg-[#141416]"
                                >
                                    Marketing
                                </option>
                            </select>
                        </Field>
                        <div className="mt-4">
                            <Field
                                label="Preferred location"
                                htmlFor="preferred-location"
                            >
                                <select
                                    id="preferred-location"
                                    defaultValue="remote"
                                    className={inputClass}
                                >
                                    <option
                                        value="remote"
                                        className="bg-[#141416]"
                                    >
                                        Remote only
                                    </option>
                                    <option value="us" className="bg-[#141416]">
                                        United States
                                    </option>
                                    <option
                                        value="anywhere"
                                        className="bg-[#141416]"
                                    >
                                        Anywhere
                                    </option>
                                </select>
                            </Field>
                        </div>
                        <div className="mt-4">
                            <ToggleRow
                                label="Open to work"
                                description="Show a badge on your profile"
                                checked={openToWork}
                                onChange={setOpenToWork}
                            />
                        </div>
                    </Panel>

                    <Panel
                        title="Notifications"
                        description="Pick how we reach you"
                        contentClassName="pt-4"
                    >
                        <ToggleRow
                            label="Job alerts"
                            description="Daily email with matching roles"
                            checked={jobAlerts}
                            onChange={setJobAlerts}
                        />
                        <ToggleRow
                            label="Weekly digest"
                            description="Trends and tips every Monday"
                            checked={weeklyDigest}
                            onChange={setWeeklyDigest}
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setNotice("Notification preferences saved.")
                            }
                            className={cn(primaryButtonClass, "mt-4 w-full")}
                        >
                            <Settings className="size-3.5" />
                            Save preferences
                        </button>
                    </Panel>

                    <Panel
                        title="Account"
                        description="Security and session controls"
                        contentClassName="pt-4"
                    >
                        <div className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-3">
                            <UserRound className="size-4 shrink-0 text-[#a49eff]" />
                            <div className="min-w-0">
                                <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                    Email verified
                                </p>
                                <p className="truncate font-inter text-[10px] text-[#7c7f87]">
                                    {email}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                setNotice(
                                    "Password changes are handled from the sign-in screen."
                                )
                            }
                            className={cn(secondaryButtonClass, "mt-3 w-full")}
                        >
                            Change password
                        </button>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
