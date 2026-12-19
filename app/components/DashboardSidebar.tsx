"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    ArrowLeft,
    Bookmark,
    Briefcase,
    Building2,
    Crown,
    FileText,
    LayoutDashboard,
    LogIn,
    LogOut,
    Settings,
    Users,
    Wallet,
    type LucideIcon,
} from "lucide-react";

import logo from "@/app/images/logo.png";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { authClient, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export type UserRole = "seeker" | "recruiter" | "admin";

export type MenuItem = {
    id: string;
    name: string;
    url: string;
    icon: LucideIcon;
};

export const menuItemsByRole: Record<UserRole, MenuItem[]> = {
    seeker: [
        {
            id: "dashboard",
            name: "Dashboard",
            url: "/dashboard/seeker",
            icon: LayoutDashboard,
        },
        {
            id: "jobs",
            name: "Jobs",
            url: "/dashboard/seeker/jobs",
            icon: Briefcase,
        },
        {
            id: "saved-jobs",
            name: "Saved Jobs",
            url: "/dashboard/seeker/saved-jobs",
            icon: Bookmark,
        },
        {
            id: "applications",
            name: "Applications",
            url: "/dashboard/seeker/applications",
            icon: FileText,
        },
        {
            id: "subscription",
            name: "Subscription",
            url: "/dashboard/seeker/subscription",
            icon: Crown,
        },
        {
            id: "billing",
            name: "Billing",
            url: "/dashboard/seeker/billing",
            icon: Wallet,
        },
        {
            id: "settings",
            name: "Settings",
            url: "/dashboard/seeker/settings",
            icon: Settings,
        },
    ],
    recruiter: [
        {
            id: "dashboard",
            name: "Dashboard",
            url: "/dashboard/recruiter",
            icon: LayoutDashboard,
        },
        {
            id: "jobs",
            name: "Manage Jobs",
            url: "/dashboard/recruiter/jobs",
            icon: Briefcase,
        },
        {
            id: "applications",
            name: "Applications",
            url: "/dashboard/recruiter/applications",
            icon: FileText,
        },
        {
            id: "subscription",
            name: "Subscription",
            url: "/dashboard/recruiter/subscription",
            icon: Crown,
        },
        {
            id: "settings",
            name: "Settings",
            url: "/dashboard/recruiter/settings",
            icon: Settings,
        },
    ],
    admin: [
        {
            id: "dashboard",
            name: "Dashboard",
            url: "/dashboard/admin",
            icon: LayoutDashboard,
        },
        {
            id: "users",
            name: "Users",
            url: "/dashboard/admin/users",
            icon: Users,
        },
        {
            id: "companies",
            name: "Companies",
            url: "/dashboard/admin/companies",
            icon: Building2,
        },
        {
            id: "jobs",
            name: "Jobs",
            url: "/dashboard/admin/jobs",
            icon: Briefcase,
        },
        {
            id: "payments",
            name: "Payments",
            url: "/dashboard/admin/payments",
            icon: Wallet,
        },
        {
            id: "settings",
            name: "Settings",
            url: "/dashboard/admin/settings",
            icon: Settings,
        },
    ],
};

const roleLabels: Record<UserRole, string> = {
    seeker: "Job Seeker",
    recruiter: "Recruiter",
    admin: "Administrator",
};

const fallbackNames: Record<UserRole, string> = {
    seeker: "Seeker Portal",
    recruiter: "Recruiter",
    admin: "Admin",
};

export const isUserRole = (role?: string | null): role is UserRole =>
    role === "seeker" || role === "recruiter" || role === "admin";

export const getRoleFromPathname = (pathname: string): UserRole | null => {
    const segment = pathname.split("/")[2];
    return isUserRole(segment) ? segment : null;
};

export const isMenuItemActive = (pathname: string, item: MenuItem) => {
    if (pathname === item.url) {
        return true;
    }

    // The dashboard root should only highlight on its own page, while section
    // links should stay active across their nested routes.
    if (item.id === "dashboard") {
        return false;
    }

    return pathname.startsWith(`${item.url}/`);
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

const DashboardSidebar = () => {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = useSession();
    const { isMobile, setOpenMobile } = useSidebar();
    const [isSigningOut, setIsSigningOut] = React.useState(false);

    const sessionRole = isUserRole(session?.user?.role)
        ? session.user.role
        : "seeker";
    const role: UserRole = getRoleFromPathname(pathname) ?? sessionRole;

    const user = session?.user;
    const displayName = user?.name?.trim() || fallbackNames[role];
    const items = menuItemsByRole[role];

    async function handleSignOut() {
        setIsSigningOut(true);

        try {
            await authClient.signOut();
            router.push("/");
            router.refresh();
        } finally {
            setIsSigningOut(false);
        }
    }

    return (
        <Sidebar className="md:top-2 md:bottom-2 md:h-auto">
            <SidebarHeader className="gap-0 px-3 pt-5 pb-0">
                <Link
                    href="/"
                    aria-label="HireLoop home"
                    className="inline-flex px-2.5"
                >
                    <Image
                        src={logo}
                        alt="HireLoop"
                        width={154}
                        height={44}
                        priority
                        className="h-8 w-auto"
                    />
                </Link>
                {role === "admin" ? (
                    <p className="mt-1 px-2.5 font-inter text-xs font-medium text-[#7c7f87]">
                        Admin Console
                    </p>
                ) : null}
            </SidebarHeader>

            <SidebarContent className="gap-0 px-3">
                {role === "admin" ? null : (
                    <div className="mt-5 rounded-[10px] border border-white/[0.06] bg-[#141416] px-2.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                        <div className="flex items-center gap-3">
                            <UserAvatar
                                image={user?.image}
                                name={displayName}
                            />
                            <div className="min-w-0">
                                <p className="truncate font-inter text-sm font-semibold text-[#f4f4f5]">
                                    {displayName}
                                </p>
                                <p className="truncate font-inter text-xs text-[#a1a4aa]">
                                    {role === "seeker"
                                        ? "Professional Tier"
                                        : roleLabels[role]}
                                </p>
                            </div>
                        </div>
                        {role === "recruiter" ? (
                            <span className="mt-2 inline-flex items-center rounded-full border border-[#5c53fe]/30 bg-[#5c53fe]/15 px-2 py-0.5 font-inter text-[11px] font-semibold text-[#8f88ff]">
                                Premium account
                            </span>
                        ) : null}
                    </div>
                )}

                <SidebarGroup className="mt-5 p-0">
                    <SidebarMenu className="gap-1">
                        {items.map((item) => {
                            const isActive = isMenuItemActive(pathname, item);

                            return (
                                <SidebarMenuItem key={item.id}>
                                    <SidebarMenuButton
                                        isActive={isActive}
                                        render={<Link href={item.url} />}
                                        onClick={() => {
                                            if (isMobile) {
                                                setOpenMobile(false);
                                            }
                                        }}
                                        className={cn(
                                            "relative h-[34px] gap-2.5 rounded-md px-2.5 py-0 font-inter text-[13px] font-medium text-[#a1a4aa]",
                                            "hover:bg-[#1b1b1e] hover:text-[#f4f4f5]",
                                            "data-active:bg-[#232327] data-active:font-medium data-active:text-[#f4f4f5]",
                                            "[&_svg]:size-[18px]"
                                        )}
                                    >
                                        {isActive ? (
                                            <span className="absolute top-1/2 left-0 h-4 w-0.5 -translate-y-1/2 rounded-full bg-[#5c53fe]" />
                                        ) : null}
                                        <item.icon />
                                        <span>{item.name}</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="gap-1 px-3 pb-4">
                <Link
                    href="/"
                    className="flex h-[34px] items-center gap-2.5 rounded-md px-2.5 font-inter text-[13px] font-medium text-[#7c7f87] transition-colors hover:bg-[#1b1b1e] hover:text-[#f4f4f5]"
                >
                    <ArrowLeft className="size-[18px]" />
                    Back to site
                </Link>

                {user ? (
                    <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={isSigningOut}
                        className="flex h-[34px] items-center gap-2.5 rounded-md px-2.5 font-inter text-[13px] font-medium text-[#7c7f87] transition-colors hover:bg-[#1b1b1e] hover:text-[#f4f4f5] disabled:opacity-50"
                    >
                        <LogOut className="size-[18px]" />
                        {isSigningOut ? "Signing out..." : "Sign out"}
                    </button>
                ) : (
                    <Link
                        href="/sign-in"
                        className="flex h-[34px] items-center gap-2.5 rounded-md px-2.5 font-inter text-[13px] font-medium text-[#7c7f87] transition-colors hover:bg-[#1b1b1e] hover:text-[#f4f4f5]"
                    >
                        <LogIn className="size-[18px]" />
                        Sign in
                    </Link>
                )}
            </SidebarFooter>
        </Sidebar>
    );
};

export default DashboardSidebar;
