import type * as React from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

import DashboardSidebar from "../components/DashboardSidebar";
import { DashboardRoleGuard } from "../components/dashboard/DashboardRoleGuard";
import { DashboardTopbar } from "../components/dashboard/DashboardTopbar";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <SidebarProvider
            className="min-h-svh bg-[#08080a]"
            style={
                {
                    "--sidebar-width": "248px",
                    "--sidebar-width-icon": "3rem",
                    "--sidebar": "#0b0b0c",
                    "--sidebar-foreground": "#f4f4f5",
                    "--sidebar-primary": "#5c53fe",
                    "--sidebar-primary-foreground": "#ffffff",
                    "--sidebar-accent": "#1b1b1e",
                    "--sidebar-accent-foreground": "#f4f4f5",
                    "--sidebar-border": "rgba(255,255,255,0.06)",
                    "--sidebar-ring": "#5c53fe",
                } as React.CSSProperties
            }
        >
            <DashboardSidebar />
            <DashboardRoleGuard />
            <SidebarInset className="m-0 flex min-h-svh w-full min-w-0 flex-col overflow-hidden bg-[#08080a] md:m-2 md:ml-0 md:h-[calc(100svh-16px)] md:min-h-0 md:rounded-xl md:border md:border-white/[0.07] md:bg-[#0e0e11]">
                <DashboardTopbar />
                <div className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
};

export default DashboardLayout;
