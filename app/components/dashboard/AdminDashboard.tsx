"use client";

import * as React from "react";
import {
    Activity,
    ArrowUpRight,
    BriefcaseBusiness,
    Building2,
    Check,
    Database,
    DollarSign,
    Server,
    ShieldCheck,
    Users,
    X,
} from "lucide-react";

import { cn } from "@/lib/utils";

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
        label: "Total users",
        value: "2,482",
        trend: { value: "+124 this week", direction: "up" as const },
        detail: "1,836 active",
        icon: Users,
        accent: "purple" as const,
    },
    {
        label: "Companies",
        value: "364",
        trend: { value: "+18 this month", direction: "up" as const },
        detail: "42 pending review",
        icon: Building2,
        accent: "blue" as const,
    },
    {
        label: "Active jobs",
        value: "1,208",
        trend: { value: "+63 this week", direction: "up" as const },
        detail: "96 closing soon",
        icon: BriefcaseBusiness,
        accent: "pink" as const,
    },
    {
        label: "Monthly revenue",
        value: "$48.2k",
        trend: { value: "+9.4%", direction: "up" as const },
        detail: "vs. last month",
        icon: DollarSign,
        accent: "green" as const,
    },
];

const signups = [
    { day: "Mon", value: 42 },
    { day: "Tue", value: 58 },
    { day: "Wed", value: 46 },
    { day: "Thu", value: 71 },
    { day: "Fri", value: 64 },
    { day: "Sat", value: 82 },
    { day: "Sun", value: 55 },
];

const recentUsers = [
    {
        name: "Maya Chen",
        email: "maya.chen@example.com",
        role: "Seeker",
        status: "Active",
        joined: "Mar 12",
    },
    {
        name: "Jordan Lee",
        email: "jordan.lee@example.com",
        role: "Recruiter",
        status: "Active",
        joined: "Mar 11",
    },
    {
        name: "Priya Nair",
        email: "priya.nair@example.com",
        role: "Seeker",
        status: "Pending",
        joined: "Mar 11",
    },
    {
        name: "Tom Becker",
        email: "tom.becker@example.com",
        role: "Recruiter",
        status: "Suspended",
        joined: "Mar 10",
    },
    {
        name: "Ana Silva",
        email: "ana.silva@example.com",
        role: "Admin",
        status: "Active",
        joined: "Mar 09",
    },
];

type Approval = {
    id: string;
    name: string;
    industry: string;
    employees: string;
    submitted: string;
};

const initialApprovals: Approval[] = [
    {
        id: "northstar",
        name: "Northstar Health",
        industry: "Healthcare",
        employees: "24 employees",
        submitted: "2h ago",
    },
    {
        id: "loop-finance",
        name: "Loop Finance",
        industry: "Fintech",
        employees: "12 employees",
        submitted: "6h ago",
    },
    {
        id: "atlas-ai",
        name: "Atlas AI",
        industry: "Artificial intelligence",
        employees: "8 employees",
        submitted: "1d ago",
    },
];

export function AdminDashboard() {
    const [approvals, setApprovals] = React.useState(initialApprovals);
    const [lastAction, setLastAction] = React.useState<string | null>(null);

    function resolveApproval(id: string, action: "approved" | "rejected") {
        const company = approvals.find((item) => item.id === id);
        setApprovals((current) => current.filter((item) => item.id !== id));

        if (company) {
            setLastAction(
                `${company.name} ${action === "approved" ? "approved" : "rejected"}.`
            );
        }
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Admin console"
                title="Platform overview"
                description="Monitor growth, review new companies, and keep the marketplace healthy."
                action={
                    <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/[0.08] px-3 font-inter text-xs font-semibold text-emerald-300">
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                        </span>
                        All systems operational
                    </span>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statistics.map((stat) => (
                    <StatCard key={stat.label} {...stat} />
                ))}
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <Panel
                    title="New signups"
                    description="User registrations over the last 7 days"
                    action={
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-2 py-0.5 font-inter text-[10px] font-semibold text-emerald-300">
                            <ArrowUpRight className="size-3" />
                            +16.8%
                        </span>
                    }
                    contentClassName="pt-5"
                >
                    <div className="flex h-40 items-end justify-between gap-2 sm:gap-3">
                        {signups.map((item) => {
                            const height = Math.round((item.value / 82) * 100);

                            return (
                                <div
                                    key={item.day}
                                    className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                                >
                                    <span className="font-inter text-[10px] font-semibold text-[#7c7f87] opacity-0 transition-opacity group-hover:opacity-100">
                                        {item.value}
                                    </span>
                                    <div
                                        className="w-full max-w-10 rounded-t-md bg-[linear-gradient(180deg,#5c53fe,#5c53fe33)] transition-all group-hover:bg-[linear-gradient(180deg,#8f88ff,#5c53fe66)]"
                                        style={{ height: `${height}%` }}
                                        title={`${item.value} signups`}
                                    />
                                    <span className="font-inter text-[10px] text-[#7c7f87]">
                                        {item.day}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                        <span className="font-inter text-[11px] text-[#7c7f87]">
                            418 signups this week
                        </span>
                        <span className="inline-flex items-center gap-1 font-inter text-[11px] font-semibold text-[#a49eff]">
                            View report
                            <ArrowUpRight className="size-3" />
                        </span>
                    </div>
                </Panel>

                <Panel
                    title="System health"
                    description="Live infrastructure status"
                    contentClassName="space-y-4 pt-4"
                >
                    <HealthRow
                        icon={Server}
                        label="API uptime"
                        value="99.99%"
                        percent={99}
                    />
                    <HealthRow
                        icon={Activity}
                        label="Avg. response time"
                        value="128 ms"
                        percent={72}
                    />
                    <HealthRow
                        icon={Database}
                        label="Database storage"
                        value="62%"
                        percent={62}
                    />
                    <div className="flex items-center gap-2 rounded-lg border border-[#5c53fe]/20 bg-[#5c53fe]/[0.07] px-3 py-2">
                        <ShieldCheck className="size-4 shrink-0 text-[#a49eff]" />
                        <p className="font-inter text-[11px] text-[#b9b4ff]">
                            Last security scan passed 4 hours ago.
                        </p>
                    </div>
                </Panel>
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <Panel
                    title="Recent users"
                    description="Latest accounts across the platform"
                    action={
                        <span className="font-inter text-[11px] font-semibold text-[#a49eff]">
                            View all
                        </span>
                    }
                    contentClassName="p-0 pt-4"
                >
                    <TableShell>
                        <TableHead>
                            <div className="grid grid-cols-[1.3fr_1.4fr_.7fr_.7fr_.6fr] gap-3">
                                <span>User</span>
                                <span>Email</span>
                                <span>Role</span>
                                <span>Status</span>
                                <span>Joined</span>
                            </div>
                        </TableHead>
                        {recentUsers.map((user) => (
                            <TableRow key={user.email}>
                                <div className="grid grid-cols-[1.3fr_1.4fr_.7fr_.7fr_.6fr] gap-3">
                                    <span className="flex min-w-0 items-center gap-2.5">
                                        <InitialsAvatar
                                            name={user.name}
                                            className="size-7 text-[10px]"
                                        />
                                        <span className="truncate font-medium text-[#f4f4f5]">
                                            {user.name}
                                        </span>
                                    </span>
                                    <span className="truncate text-[#7c7f87]">
                                        {user.email}
                                    </span>
                                    <span className="text-[#a1a4aa]">
                                        {user.role}
                                    </span>
                                    <StatusPill status={user.status} />
                                    <span className="text-[#7c7f87]">
                                        {user.joined}
                                    </span>
                                </div>
                            </TableRow>
                        ))}
                    </TableShell>
                </Panel>

                <Panel
                    title="Company approvals"
                    description={
                        approvals.length > 0
                            ? `${approvals.length} waiting for review`
                            : "No pending approvals"
                    }
                    action={
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-0.5 font-inter text-[10px] font-semibold text-amber-300">
                            {approvals.length} pending
                        </span>
                    }
                    contentClassName="space-y-3 pt-4"
                >
                    {approvals.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-white/[0.08] px-4 py-8 text-center">
                            <ShieldCheck className="size-6 text-emerald-300" />
                            <p className="mt-2 font-inter text-xs font-semibold text-[#f4f4f5]">
                                You&apos;re all caught up
                            </p>
                            <p className="mt-0.5 font-inter text-[11px] text-[#7c7f87]">
                                New company requests will appear here.
                            </p>
                        </div>
                    ) : (
                        approvals.map((company) => (
                            <div
                                key={company.id}
                                className="rounded-lg border border-white/[0.06] bg-[#0f0f11] p-3"
                            >
                                <div className="flex items-start gap-2.5">
                                    <InitialsAvatar
                                        name={company.name}
                                        className="size-8 text-[10px]"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-inter text-xs font-semibold text-[#f4f4f5]">
                                            {company.name}
                                        </p>
                                        <p className="font-inter text-[10px] text-[#7c7f87]">
                                            {company.industry} ·{" "}
                                            {company.employees}
                                        </p>
                                    </div>
                                    <span className="font-inter text-[9px] text-[#7c7f87]">
                                        {company.submitted}
                                    </span>
                                </div>
                                <div className="mt-3 flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            resolveApproval(
                                                company.id,
                                                "approved"
                                            )
                                        }
                                        className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-md bg-emerald-400/15 font-inter text-[10px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/25"
                                    >
                                        <Check className="size-3" />
                                        Approve
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            resolveApproval(
                                                company.id,
                                                "rejected"
                                            )
                                        }
                                        className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-white/[0.08] font-inter text-[10px] font-semibold text-[#a1a4aa] transition-colors hover:bg-white/5 hover:text-white"
                                    >
                                        <X className="size-3" />
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))
                    )}

                    {lastAction ? (
                        <p className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2.5 py-2 font-inter text-[10px] text-[#a1a4aa]">
                            {lastAction}
                        </p>
                    ) : null}
                </Panel>
            </div>
        </div>
    );
}

function HealthRow({
    icon: Icon,
    label,
    value,
    percent,
}: {
    icon: typeof Server;
    label: string;
    value: string;
    percent: number;
}) {
    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-inter text-xs text-[#a1a4aa]">
                    <Icon className="size-3.5 text-[#7c7f87]" />
                    {label}
                </span>
                <span
                    className={cn(
                        "font-inter text-xs font-semibold",
                        percent >= 80 ? "text-emerald-300" : "text-[#f4f4f5]"
                    )}
                >
                    {value}
                </span>
            </div>
            <ProgressBar value={percent} />
        </div>
    );
}
