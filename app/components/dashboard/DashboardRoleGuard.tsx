"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

import { useSession } from "@/lib/auth-client";

import { getRoleFromPathname, isUserRole } from "@/app/components/DashboardSidebar";

/**
 * Keep signed-in users inside their own role dashboard. Guests can preview the
 * dashboards, which keeps the UI reviewable before an account exists.
 */
export function DashboardRoleGuard() {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session, isPending } = useSession();

    React.useEffect(() => {
        if (isPending) {
            return;
        }

        const routeRole = getRoleFromPathname(pathname);

        if (!routeRole || !session?.user || !isUserRole(session.user.role)) {
            return;
        }

        if (session.user.role !== routeRole) {
            router.replace(`/dashboard/${session.user.role}`);
        }
    }, [isPending, pathname, router, session]);

    return null;
}
