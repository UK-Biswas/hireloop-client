"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, Search } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

import {
    getRoleFromPathname,
    isMenuItemActive,
    isUserRole,
    menuItemsByRole,
    type UserRole,
} from "@/app/components/DashboardSidebar";

const roleMeta: Record<
    UserRole,
    { label: string; home: string; description: string }
> = {
    seeker: {
        label: "Job Seeker",
        home: "Overview",
        description: "Your job search at a glance",
    },
    recruiter: {
        label: "Recruiter",
        home: "Overview",
        description: "Track roles, applicants and hiring progress",
    },
    admin: {
        label: "Admin",
        home: "Overview",
        description: "Platform health and moderation",
    },
};

function UserAvatar({
    image,
    name,
    className,
}: {
    image?: string | null;
    name: string;
    className?: string;
}) {
    const [failedImage, setFailedImage] = React.useState<string | null>(null);
    const showImage = Boolean(image) && failedImage !== image;

    return (
        <span
            role="img"
            aria-label={`${name} avatar`}
            className={cn(
                "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[linear-gradient(135deg,#5c53fe,#dc02ce)] text-xs font-semibold text-white ring-1 ring-white/10",
                className
            )}
        >
            {showImage ? (
                // eslint-disable-next-line @next/next/no-img-element -- avatars can come from any provider host
                <img
                    src={image ?? undefined}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="size-full object-cover"
                    onError={() => setFailedImage(image ?? null)}
                />
            ) : (
                name.charAt(0).toUpperCase()
            )}
        </span>
    );
}

export function DashboardTopbar() {
    const pathname = usePathname();
    const { data: session } = useSession();

    const sessionRole: UserRole = isUserRole(session?.user?.role)
        ? session.user.role
        : "seeker";
    const role: UserRole = getRoleFromPathname(pathname) ?? sessionRole;
    const meta = roleMeta[role];
    const displayName =
        session?.user?.name?.trim() ||
        session?.user?.email?.split("@")[0] ||
        meta.label;

    const activeItem = [...menuItemsByRole[role]]
        .sort((a, b) => b.url.length - a.url.length)
        .find((item) => isMenuItemActive(pathname, item));
    const sectionTitle = activeItem
        ? activeItem.id === "dashboard"
            ? "Dashboard Overview"
            : activeItem.name
        : "Dashboard Overview";

    return (
        <header className="flex h-14 min-w-0 shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
                <SidebarTrigger className="size-8 text-[#a1a4aa] hover:bg-white/5 hover:text-white md:hidden" />

                <div className="hidden items-center gap-1.5 font-inter text-xs text-[#7c7f87] sm:flex">
                    <Link
                        href={`/dashboard/${role}`}
                        className="transition-colors hover:text-[#f4f4f5]"
                    >
                        {meta.label}
                    </Link>
                    <ChevronRight className="size-3.5" />
                    <span className="text-[#a1a4aa]">
                        {activeItem && activeItem.id !== "dashboard"
                            ? activeItem.name
                            : meta.home}
                    </span>
                </div>

                <span className="hidden h-4 w-px bg-white/10 sm:block" />

                <div className="min-w-0">
                    <h1 className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                        {sectionTitle}
                    </h1>
                    <p className="hidden truncate font-inter text-[11px] text-[#7c7f87] sm:block">
                        {meta.description}
                    </p>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <label className="relative hidden lg:block">
                    <span className="sr-only">Search dashboard</span>
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#7c7f87]" />
                    <input
                        type="search"
                        placeholder="Search jobs, people..."
                        className="h-8 w-56 rounded-lg border border-white/[0.08] bg-white/[0.03] pr-3 pl-8 font-inter text-xs text-[#f4f4f5] outline-none transition-colors placeholder:text-[#7c7f87] focus:border-[#5c53fe]/60 focus:ring-2 focus:ring-[#5c53fe]/20"
                    />
                </label>

                <button
                    type="button"
                    aria-label="Notifications"
                    className="relative flex size-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a1a4aa] transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                    <Bell className="size-4" />
                    <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#dc02ce]" />
                </button>

                <div className="flex items-center gap-2 border-l border-white/[0.07] pl-2 sm:pl-3">
                    <UserAvatar
                        image={session?.user?.image}
                        name={displayName}
                        className="size-7"
                    />
                    <span className="hidden max-w-32 truncate font-inter text-xs font-medium text-[#f4f4f5] sm:block">
                        {displayName}
                    </span>
                </div>
            </div>
        </header>
    );
}
