"use client";

import * as React from "react";
import {
    Activity,
    ArrowUpRight,
    BriefcaseBusiness,
    Building2,
    Check,
    CheckCircle2,
    CreditCard,
    DollarSign,
    Flag,
    Plus,
    Settings,
    ShieldCheck,
    Users,
    Wallet,
    X,
} from "lucide-react";

import { cn } from "@/lib/utils";

import {
    EmptyState,
    Field,
    FilterSelect,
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
    TableHead,
    TableRow,
    TableShell,
} from "./ui";

type AdminUser = {
    id: string;
    name: string;
    email: string;
    role: "Seeker" | "Recruiter" | "Admin";
    status: "Active" | "Pending" | "Suspended";
    joined: string;
};

const seedUsers: AdminUser[] = [
    {
        id: "user-1",
        name: "Maya Chen",
        email: "maya.chen@example.com",
        role: "Seeker",
        status: "Active",
        joined: "Mar 12",
    },
    {
        id: "user-2",
        name: "Jordan Lee",
        email: "jordan.lee@example.com",
        role: "Recruiter",
        status: "Active",
        joined: "Mar 11",
    },
    {
        id: "user-3",
        name: "Priya Nair",
        email: "priya.nair@example.com",
        role: "Seeker",
        status: "Pending",
        joined: "Mar 11",
    },
    {
        id: "user-4",
        name: "Tom Becker",
        email: "tom.becker@example.com",
        role: "Recruiter",
        status: "Suspended",
        joined: "Mar 10",
    },
    {
        id: "user-5",
        name: "Ana Silva",
        email: "ana.silva@example.com",
        role: "Admin",
        status: "Active",
        joined: "Mar 09",
    },
    {
        id: "user-6",
        name: "Liam Wright",
        email: "liam.wright@example.com",
        role: "Seeker",
        status: "Active",
        joined: "Mar 08",
    },
    {
        id: "user-7",
        name: "Sofia Rossi",
        email: "sofia.rossi@example.com",
        role: "Recruiter",
        status: "Active",
        joined: "Mar 07",
    },
];

export function AdminUsersPage() {
    const [users, setUsers] = React.useState(seedUsers);
    const [query, setQuery] = React.useState("");
    const [role, setRole] = React.useState("All");
    const [status, setStatus] = React.useState("All");
    const [notice, setNotice] = React.useState<string | null>(null);

    const results = users.filter((user) => {
        const matchesQuery =
            !query ||
            `${user.name} ${user.email}`
                .toLowerCase()
                .includes(query.toLowerCase());
        const matchesRole = role === "All" || user.role === role;
        const matchesStatus = status === "All" || user.status === status;

        return matchesQuery && matchesRole && matchesStatus;
    });

    function toggleStatus(user: AdminUser) {
        const nextStatus = user.status === "Suspended" ? "Active" : "Suspended";

        setUsers((current) =>
            current.map((item) =>
                item.id === user.id ? { ...item, status: nextStatus } : item
            )
        );
        setNotice(
            `${user.name} ${nextStatus === "Active" ? "reactivated" : "suspended"}.`
        );
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Admin console"
                title="Users"
                description="Search accounts, review roles and keep access under control."
                action={
                    <button
                        type="button"
                        onClick={() => setNotice("Invite flow is coming soon.")}
                        className={primaryButtonClass}
                    >
                        <Plus className="size-3.5" />
                        Invite user
                    </button>
                }
            />

            <Toast message={notice} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total users"
                    value={String(users.length)}
                    trend={{ value: "+124 this week", direction: "up" }}
                    detail="1,836 active"
                    icon={Users}
                    accent="purple"
                />
                <StatCard
                    label="Seekers"
                    value={String(
                        users.filter((user) => user.role === "Seeker").length
                    )}
                    detail="Looking for roles"
                    icon={Users}
                    accent="blue"
                />
                <StatCard
                    label="Recruiters"
                    value={String(
                        users.filter((user) => user.role === "Recruiter").length
                    )}
                    detail="Hiring on the platform"
                    icon={BriefcaseBusiness}
                    accent="pink"
                />
                <StatCard
                    label="Suspended"
                    value={String(
                        users.filter((user) => user.status === "Suspended")
                            .length
                    )}
                    detail="Access restricted"
                    icon={ShieldCheck}
                    accent="green"
                />
            </div>

            <Panel
                title="All users"
                description={`${results.length} of ${users.length} accounts shown`}
                contentClassName="space-y-4 pt-4"
            >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <SearchField
                        value={query}
                        onChange={setQuery}
                        placeholder="Search name or email..."
                    />
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <FilterSelect
                            label="Role"
                            value={role}
                            onChange={setRole}
                            className="sm:w-36"
                            options={["All", "Seeker", "Recruiter", "Admin"].map(
                                (value) => ({ value, label: value })
                            )}
                        />
                        <FilterSelect
                            label="Status"
                            value={status}
                            onChange={setStatus}
                            className="sm:w-36"
                            options={[
                                "All",
                                "Active",
                                "Pending",
                                "Suspended",
                            ].map((value) => ({ value, label: value }))}
                        />
                    </div>
                </div>

                {results.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="No accounts match"
                        description="Try a different name, role or status."
                    />
                ) : (
                    <TableShell>
                        <TableHead>
                            <span className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1.5fr)_90px_100px_90px_80px] gap-3">
                                <span>User</span>
                                <span>Email</span>
                                <span>Role</span>
                                <span>Status</span>
                                <span>Joined</span>
                                <span>Action</span>
                            </span>
                        </TableHead>
                        {results.map((user) => (
                            <TableRow key={user.id}>
                                <span className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1.5fr)_90px_100px_90px_80px] gap-3">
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
                                    <button
                                        type="button"
                                        onClick={() => toggleStatus(user)}
                                        className={cn(
                                            subtleButtonClass,
                                            "justify-self-start"
                                        )}
                                    >
                                        {user.status === "Suspended"
                                            ? "Activate"
                                            : "Suspend"}
                                    </button>
                                </span>
                            </TableRow>
                        ))}
                    </TableShell>
                )}
            </Panel>
        </div>
    );
}

type Company = {
    id: string;
    name: string;
    industry: string;
    employees: string;
    openJobs: number;
    status: "Active" | "Pending" | "Suspended";
    submitted: string;
};

const seedCompanies: Company[] = [
    {
        id: "northstar",
        name: "Northstar Health",
        industry: "Healthcare",
        employees: "24 employees",
        openJobs: 6,
        status: "Pending",
        submitted: "2h ago",
    },
    {
        id: "loop-finance",
        name: "Loop Finance",
        industry: "Fintech",
        employees: "12 employees",
        openJobs: 3,
        status: "Pending",
        submitted: "6h ago",
    },
    {
        id: "atlas-ai",
        name: "Atlas AI",
        industry: "Artificial intelligence",
        employees: "8 employees",
        openJobs: 4,
        status: "Pending",
        submitted: "1d ago",
    },
    {
        id: "nova-labs",
        name: "Nova Labs",
        industry: "Product & Design",
        employees: "42 employees",
        openJobs: 8,
        status: "Active",
        submitted: "Jan 18",
    },
    {
        id: "vercel",
        name: "Vercel",
        industry: "Developer tools",
        employees: "180 employees",
        openJobs: 12,
        status: "Active",
        submitted: "Jan 12",
    },
    {
        id: "nimbus",
        name: "Nimbus Cloud",
        industry: "Infrastructure",
        employees: "36 employees",
        openJobs: 2,
        status: "Suspended",
        submitted: "Feb 02",
    },
];

export function AdminCompaniesPage() {
    const [companies, setCompanies] = React.useState(seedCompanies);
    const [query, setQuery] = React.useState("");
    const [status, setStatus] = React.useState("All");
    const [notice, setNotice] = React.useState<string | null>(null);

    const results = companies.filter((company) => {
        const matchesQuery =
            !query ||
            `${company.name} ${company.industry}`
                .toLowerCase()
                .includes(query.toLowerCase());
        const matchesStatus = status === "All" || company.status === status;

        return matchesQuery && matchesStatus;
    });

    const pending = companies.filter(
        (company) => company.status === "Pending"
    ).length;

    function resolve(id: string, nextStatus: Company["status"]) {
        const company = companies.find((item) => item.id === id);

        setCompanies((current) =>
            current.map((item) =>
                item.id === id ? { ...item, status: nextStatus } : item
            )
        );

        if (company) {
            setNotice(
                `${company.name} ${nextStatus === "Active" ? "approved" : nextStatus === "Suspended" ? "suspended" : "updated"}.`
            );
        }
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Admin console"
                title="Companies"
                description="Approve new organizations and monitor every company on the platform."
            />

            <Toast message={notice} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Companies"
                    value={String(companies.length)}
                    trend={{ value: "+18 this month", direction: "up" }}
                    detail="Total organizations"
                    icon={Building2}
                    accent="purple"
                />
                <StatCard
                    label="Pending review"
                    value={String(pending)}
                    detail="Awaiting approval"
                    icon={ShieldCheck}
                    accent="blue"
                />
                <StatCard
                    label="Open jobs"
                    value={String(
                        companies.reduce(
                            (total, company) => total + company.openJobs,
                            0
                        )
                    )}
                    detail="Across all companies"
                    icon={BriefcaseBusiness}
                    accent="pink"
                />
                <StatCard
                    label="Active companies"
                    value={String(
                        companies.filter(
                            (company) => company.status === "Active"
                        ).length
                    )}
                    detail="Hiring right now"
                    icon={CheckCircle2}
                    accent="green"
                />
            </div>

            <Panel
                title="Organizations"
                description={`${results.length} of ${companies.length} companies shown`}
                contentClassName="space-y-4 pt-4"
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <SearchField
                        value={query}
                        onChange={setQuery}
                        placeholder="Search company or industry..."
                    />
                    <FilterSelect
                        label="Company status"
                        value={status}
                        onChange={setStatus}
                        className="sm:w-36"
                        options={["All", "Active", "Pending", "Suspended"].map(
                            (value) => ({ value, label: value })
                        )}
                    />
                </div>

                {results.length === 0 ? (
                    <EmptyState
                        icon={Building2}
                        title="No companies found"
                        description="Try another name or clear the status filter."
                    />
                ) : (
                    <div className="grid gap-3 lg:grid-cols-2">
                        {results.map((company) => (
                            <article
                                key={company.id}
                                className="min-w-0 rounded-lg border border-white/[0.06] bg-[#0f0f11] p-4"
                            >
                                <div className="flex items-start gap-3">
                                    <InitialsAvatar
                                        name={company.name}
                                        className="size-10 text-xs"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                                            {company.name}
                                        </p>
                                        <p className="truncate font-inter text-[11px] text-[#7c7f87]">
                                            {company.industry} ·{" "}
                                            {company.employees}
                                        </p>
                                    </div>
                                    <StatusPill status={company.status} />
                                </div>

                                <div className="mt-3 flex items-center gap-4 border-t border-white/[0.05] pt-3 font-inter text-[11px] text-[#7c7f87]">
                                    <span className="inline-flex items-center gap-1">
                                        <BriefcaseBusiness className="size-3" />
                                        {company.openJobs} open jobs
                                    </span>
                                    <span>Submitted {company.submitted}</span>
                                </div>

                                <div className="mt-3 flex items-center gap-2">
                                    {company.status === "Pending" ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    resolve(
                                                        company.id,
                                                        "Active"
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
                                                    resolve(
                                                        company.id,
                                                        "Suspended"
                                                    )
                                                }
                                                className={cn(
                                                    secondaryButtonClass,
                                                    "h-7 flex-1 gap-1 text-[10px]"
                                                )}
                                            >
                                                <X className="size-3" />
                                                Reject
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                resolve(
                                                    company.id,
                                                    company.status === "Active"
                                                        ? "Suspended"
                                                        : "Active"
                                                )
                                            }
                                            className={cn(
                                                subtleButtonClass,
                                                "flex-1"
                                            )}
                                        >
                                            {company.status === "Active"
                                                ? "Suspend company"
                                                : "Reactivate company"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </Panel>
        </div>
    );
}

type AdminJob = {
    id: string;
    title: string;
    company: string;
    status: "Active" | "Paused" | "Flagged";
    applicants: number;
    posted: string;
};

const seedAdminJobs: AdminJob[] = [
    {
        id: "job-1",
        title: "Senior Product Designer",
        company: "Nova Labs",
        status: "Active",
        applicants: 32,
        posted: "2 days ago",
    },
    {
        id: "job-2",
        title: "Frontend Engineer",
        company: "Nova Labs",
        status: "Active",
        applicants: 48,
        posted: "5 days ago",
    },
    {
        id: "job-3",
        title: "Growth Marketing Manager",
        company: "Nova Labs",
        status: "Paused",
        applicants: 21,
        posted: "1 week ago",
    },
    {
        id: "job-4",
        title: "Staff Platform Engineer",
        company: "Vercel",
        status: "Active",
        applicants: 86,
        posted: "1 day ago",
    },
    {
        id: "job-5",
        title: "Unrealistic Salary Range",
        company: "Nimbus Cloud",
        status: "Flagged",
        applicants: 0,
        posted: "3 hours ago",
    },
    {
        id: "job-6",
        title: "Customer Success Lead",
        company: "Atlas AI",
        status: "Active",
        applicants: 12,
        posted: "2 weeks ago",
    },
];

export function AdminJobsPage() {
    const [jobs, setJobs] = React.useState(seedAdminJobs);
    const [query, setQuery] = React.useState("");
    const [status, setStatus] = React.useState("All");
    const [notice, setNotice] = React.useState<string | null>(null);

    const results = jobs.filter((job) => {
        const matchesQuery =
            !query ||
            `${job.title} ${job.company}`
                .toLowerCase()
                .includes(query.toLowerCase());
        const matchesStatus = status === "All" || job.status === status;

        return matchesQuery && matchesStatus;
    });

    function setJobStatus(id: string, nextStatus: AdminJob["status"]) {
        const job = jobs.find((item) => item.id === id);

        setJobs((current) =>
            current.map((item) =>
                item.id === id ? { ...item, status: nextStatus } : item
            )
        );

        if (job) {
            setNotice(`${job.title} marked ${nextStatus.toLowerCase()}.`);
        }
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Admin console"
                title="Jobs"
                description="Moderate postings, resolve reports and keep listings trustworthy."
            />

            <Toast message={notice} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Active jobs"
                    value={String(
                        jobs.filter((job) => job.status === "Active").length
                    )}
                    trend={{ value: "+63 this week", direction: "up" }}
                    detail="Live on the board"
                    icon={BriefcaseBusiness}
                    accent="purple"
                />
                <StatCard
                    label="Total applicants"
                    value={String(
                        jobs.reduce((total, job) => total + job.applicants, 0)
                    )}
                    detail="Across all postings"
                    icon={Users}
                    accent="blue"
                />
                <StatCard
                    label="Flagged"
                    value={String(
                        jobs.filter((job) => job.status === "Flagged").length
                    )}
                    detail="Needs moderation"
                    icon={Flag}
                    accent="pink"
                />
                <StatCard
                    label="Paused"
                    value={String(
                        jobs.filter((job) => job.status === "Paused").length
                    )}
                    detail="Temporarily hidden"
                    icon={Activity}
                    accent="green"
                />
            </div>

            <Panel
                title="All job postings"
                description={`${results.length} of ${jobs.length} postings shown`}
                contentClassName="space-y-4 pt-4"
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <SearchField
                        value={query}
                        onChange={setQuery}
                        placeholder="Search role or company..."
                    />
                    <FilterSelect
                        label="Job status"
                        value={status}
                        onChange={setStatus}
                        className="sm:w-36"
                        options={["All", "Active", "Paused", "Flagged"].map(
                            (value) => ({ value, label: value })
                        )}
                    />
                </div>

                {results.length === 0 ? (
                    <EmptyState
                        icon={BriefcaseBusiness}
                        title="No postings match"
                        description="Try a different role, company or status."
                    />
                ) : (
                    <TableShell>
                        <TableHead>
                            <span className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_90px_80px_80px_140px] gap-3">
                                <span>Role</span>
                                <span>Company</span>
                                <span>Status</span>
                                <span>Applicants</span>
                                <span>Posted</span>
                                <span>Actions</span>
                            </span>
                        </TableHead>
                        {results.map((job) => (
                            <TableRow key={job.id}>
                                <span className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_90px_80px_80px_140px] gap-3">
                                    <span className="truncate font-medium text-[#f4f4f5]">
                                        {job.title}
                                    </span>
                                    <span className="truncate text-[#a1a4aa]">
                                        {job.company}
                                    </span>
                                    <StatusPill status={job.status} />
                                    <span className="text-[#a1a4aa]">
                                        {job.applicants}
                                    </span>
                                    <span className="text-[#7c7f87]">
                                        {job.posted}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setJobStatus(job.id, "Active")
                                            }
                                            disabled={job.status === "Active"}
                                            className={subtleButtonClass}
                                        >
                                            Approve
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setJobStatus(job.id, "Flagged")
                                            }
                                            disabled={job.status === "Flagged"}
                                            aria-label={`Flag ${job.title}`}
                                            className="inline-flex size-7 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.02] text-[#7c7f87] transition-colors hover:bg-amber-400/10 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Flag className="size-3" />
                                        </button>
                                    </span>
                                </span>
                            </TableRow>
                        ))}
                    </TableShell>
                )}
            </Panel>
        </div>
    );
}

const transactions = [
    {
        id: "TXN-9042",
        customer: "Nova Labs",
        plan: "Premium recruiter",
        amount: "$149.00",
        date: "Mar 12, 2026",
        status: "Paid",
    },
    {
        id: "TXN-9041",
        customer: "Maya Chen",
        plan: "Professional seeker",
        amount: "$19.00",
        date: "Mar 12, 2026",
        status: "Paid",
    },
    {
        id: "TXN-9040",
        customer: "Vercel",
        plan: "Premium recruiter",
        amount: "$149.00",
        date: "Mar 11, 2026",
        status: "Paid",
    },
    {
        id: "TXN-9039",
        customer: "Priya Nair",
        plan: "Professional seeker",
        amount: "$19.00",
        date: "Mar 11, 2026",
        status: "Refunded",
    },
    {
        id: "TXN-9038",
        customer: "Nimbus Cloud",
        plan: "Premium recruiter",
        amount: "$149.00",
        date: "Mar 10, 2026",
        status: "Failed",
    },
];

export function AdminPaymentsPage() {
    const [query, setQuery] = React.useState("");
    const [notice, setNotice] = React.useState<string | null>(null);

    const results = transactions.filter(
        (transaction) =>
            !query ||
            `${transaction.id} ${transaction.customer} ${transaction.plan}`
                .toLowerCase()
                .includes(query.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Admin console"
                title="Payments"
                description="Track revenue, review transactions and manage payouts."
                action={
                    <button
                        type="button"
                        onClick={() =>
                            setNotice("Payout settings require a connected bank account.")
                        }
                        className={secondaryButtonClass}
                    >
                        <Wallet className="size-3.5" />
                        Payout settings
                    </button>
                }
            />

            <Toast message={notice} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Monthly revenue"
                    value="$48.2k"
                    trend={{ value: "+9.4%", direction: "up" }}
                    detail="vs. last month"
                    icon={DollarSign}
                    accent="purple"
                />
                <StatCard
                    label="Active subscriptions"
                    value="1,284"
                    trend={{ value: "+72 this month", direction: "up" }}
                    detail="Seekers and recruiters"
                    icon={CreditCard}
                    accent="blue"
                />
                <StatCard
                    label="Avg. revenue per user"
                    value="$37.50"
                    detail="Blended across plans"
                    icon={Activity}
                    accent="pink"
                />
                <StatCard
                    label="Failed payments"
                    value="6"
                    detail="Retry scheduled"
                    icon={X}
                    accent="green"
                />
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <Panel
                    title="Transactions"
                    description="Most recent payments across the platform"
                    contentClassName="space-y-4 pt-4"
                >
                    <SearchField
                        value={query}
                        onChange={setQuery}
                        placeholder="Search transaction, customer or plan..."
                    />

                    <TableShell>
                        <TableHead>
                            <span className="grid grid-cols-[90px_minmax(0,1.2fr)_minmax(0,1.2fr)_80px_80px_80px] gap-3">
                                <span>Txn</span>
                                <span>Customer</span>
                                <span>Plan</span>
                                <span>Amount</span>
                                <span>Date</span>
                                <span>Status</span>
                            </span>
                        </TableHead>
                        {results.map((transaction) => (
                            <TableRow key={transaction.id}>
                                <span className="grid grid-cols-[90px_minmax(0,1.2fr)_minmax(0,1.2fr)_80px_80px_80px] gap-3">
                                    <span className="font-medium text-[#f4f4f5]">
                                        {transaction.id}
                                    </span>
                                    <span className="truncate text-[#a1a4aa]">
                                        {transaction.customer}
                                    </span>
                                    <span className="truncate text-[#7c7f87]">
                                        {transaction.plan}
                                    </span>
                                    <span className="text-[#a1a4aa]">
                                        {transaction.amount}
                                    </span>
                                    <span className="text-[#7c7f87]">
                                        {transaction.date}
                                    </span>
                                    <StatusPill status={transaction.status} />
                                </span>
                            </TableRow>
                        ))}
                    </TableShell>
                </Panel>

                <div className="flex flex-col gap-6">
                    <Panel
                        title="Revenue mix"
                        description="Subscription breakdown this month"
                        contentClassName="space-y-4 pt-4"
                    >
                        {[
                            { label: "Premium recruiter", value: 68, amount: "$32.8k" },
                            { label: "Professional seeker", value: 24, amount: "$11.6k" },
                            { label: "Boosts & add-ons", value: 8, amount: "$3.8k" },
                        ].map((item) => (
                            <div key={item.label}>
                                <div className="mb-1.5 flex items-center justify-between font-inter text-xs">
                                    <span className="text-[#a1a4aa]">
                                        {item.label}
                                    </span>
                                    <span className="font-semibold text-[#f4f4f5]">
                                        {item.amount}
                                    </span>
                                </div>
                                <ProgressBar value={item.value} />
                            </div>
                        ))}
                    </Panel>

                    <Panel
                        title="Payout account"
                        description="Where platform earnings are sent"
                        contentClassName="pt-4"
                    >
                        <div className="flex items-center gap-3 rounded-lg border border-white/[0.07] bg-[#0f0f11] p-3">
                            <span className="flex size-10 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a49eff]">
                                <CreditCard className="size-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="font-inter text-xs font-semibold text-[#f4f4f5]">
                                    Business checking · 8821
                                </p>
                                <p className="font-inter text-[10px] text-[#7c7f87]">
                                    Next payout Mar 15 · $12,480
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                setNotice("Payout account changes require re-verification.")
                            }
                            className={cn(secondaryButtonClass, "mt-3 w-full")}
                        >
                            Manage payout account
                        </button>
                    </Panel>
                </div>
            </div>
        </div>
    );
}

export function AdminSettingsPage() {
    const [platformName, setPlatformName] = React.useState("HireLoop");
    const [supportEmail, setSupportEmail] = React.useState(
        "support@hireloop.com"
    );
    const [description, setDescription] = React.useState(
        "HireLoop connects ambitious teams with vetted product, design and engineering talent."
    );
    const [registration, setRegistration] = React.useState(true);
    const [companyApproval, setCompanyApproval] = React.useState(true);
    const [maintenance, setMaintenance] = React.useState(false);
    const [maintenanceMessage, setMaintenanceMessage] = React.useState(
        "We are performing scheduled maintenance and will be back shortly."
    );
    const [notice, setNotice] = React.useState<string | null>(null);
    const [admins, setAdmins] = React.useState([
        { name: "Ana Silva", email: "ana.silva@example.com", role: "Owner" },
        { name: "Alex Morgan", email: "alex.morgan@example.com", role: "Admin" },
    ]);
    const [inviteEmail, setInviteEmail] = React.useState("");

    function inviteAdmin(event: React.FormEvent) {
        event.preventDefault();
        const email = inviteEmail.trim();

        if (!email || !email.includes("@")) {
            setNotice("Enter a valid email to invite an admin.");
            return;
        }

        setAdmins((current) => [
            ...current,
            { name: email.split("@")[0], email, role: "Admin" },
        ]);
        setInviteEmail("");
        setNotice(`Admin invite sent to ${email}.`);
    }

    return (
        <div className="space-y-6">
            <PageHeading
                eyebrow="Admin console"
                title="Settings"
                description="Configure platform defaults, registration and administrator access."
            />

            <Toast message={notice} />

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                <div className="flex flex-col gap-6">
                    <Panel
                        title="Platform details"
                        description="Branding and support information"
                        contentClassName="space-y-4 pt-4"
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label="Platform name"
                                htmlFor="platform-name"
                            >
                                <input
                                    id="platform-name"
                                    value={platformName}
                                    onChange={(event) =>
                                        setPlatformName(event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <Field
                                label="Support email"
                                htmlFor="support-email"
                            >
                                <input
                                    id="support-email"
                                    type="email"
                                    value={supportEmail}
                                    onChange={(event) =>
                                        setSupportEmail(event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                        </div>
                        <Field
                            label="Platform description"
                            htmlFor="platform-description"
                        >
                            <textarea
                                id="platform-description"
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                                className={textareaClass}
                            />
                        </Field>
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() =>
                                    setNotice("Platform settings saved.")
                                }
                                className={primaryButtonClass}
                            >
                                Save settings
                            </button>
                        </div>
                    </Panel>

                    <Panel
                        title="Administrators"
                        description="People with full console access"
                        contentClassName="space-y-4 pt-4"
                    >
                        <div className="space-y-2">
                            {admins.map((admin) => (
                                <div
                                    key={admin.email}
                                    className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-[#0f0f11] p-2.5"
                                >
                                    <InitialsAvatar
                                        name={admin.name}
                                        className="size-8 text-[10px]"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-inter text-xs font-semibold text-[#f4f4f5]">
                                            {admin.name}
                                        </p>
                                        <p className="truncate font-inter text-[10px] text-[#7c7f87]">
                                            {admin.email}
                                        </p>
                                    </div>
                                    <StatusPill status={admin.role} />
                                </div>
                            ))}
                        </div>

                        <form
                            onSubmit={inviteAdmin}
                            className="flex flex-col gap-2 sm:flex-row"
                        >
                            <input
                                type="email"
                                value={inviteEmail}
                                onChange={(event) =>
                                    setInviteEmail(event.target.value)
                                }
                                placeholder="admin@hireloop.com"
                                aria-label="Admin email"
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
                        title="Access controls"
                        description="How people join and publish"
                        contentClassName="pt-4"
                    >
                        <ToggleRow
                            label="Open registration"
                            description="Allow new seeker and recruiter signups"
                            checked={registration}
                            onChange={setRegistration}
                        />
                        <ToggleRow
                            label="Require company approval"
                            description="Review companies before they can post"
                            checked={companyApproval}
                            onChange={setCompanyApproval}
                        />
                    </Panel>

                    <Panel
                        title="Maintenance mode"
                        description="Temporarily pause the public site"
                        contentClassName="pt-4"
                    >
                        <ToggleRow
                            label="Enable maintenance mode"
                            description="Only admins can access the platform"
                            checked={maintenance}
                            onChange={setMaintenance}
                        />
                        <div className="mt-4">
                            <Field
                                label="Maintenance message"
                                htmlFor="maintenance-message"
                            >
                                <textarea
                                    id="maintenance-message"
                                    value={maintenanceMessage}
                                    onChange={(event) =>
                                        setMaintenanceMessage(
                                            event.target.value
                                        )
                                    }
                                    className={textareaClass}
                                />
                            </Field>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                setNotice(
                                    maintenance
                                        ? "Maintenance mode enabled."
                                        : "Maintenance settings saved."
                                )
                            }
                            className={cn(primaryButtonClass, "mt-4 w-full")}
                        >
                            <Settings className="size-3.5" />
                            Apply changes
                        </button>
                    </Panel>

                    <Panel
                        title="Security"
                        description="Platform-wide safeguards"
                        contentClassName="pt-4"
                    >
                        <div className="flex items-center gap-2.5 rounded-lg border border-[#5c53fe]/20 bg-[#5c53fe]/[0.07] p-3">
                            <ShieldCheck className="size-4 shrink-0 text-[#a49eff]" />
                            <p className="font-inter text-[11px] text-[#b9b4ff]">
                                Two-factor authentication is enforced for all
                                administrators.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                setNotice("Security audit report queued.")
                            }
                            className={cn(secondaryButtonClass, "mt-3 w-full")}
                        >
                            Download audit report
                            <ArrowUpRight className="size-3" />
                        </button>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
