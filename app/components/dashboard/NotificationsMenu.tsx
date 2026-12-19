"use client";

import * as React from "react";
import Link from "next/link";
import {
    Bell,
    BriefcaseBusiness,
    CalendarClock,
    CheckCircle2,
    FileText,
    Flag,
    UserRoundCheck,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import type { NotificationRecord } from "@/lib/notifications-api";
import { cn } from "@/lib/utils";

import { useNotifications } from "./notifications-store";

const notificationDateFormatter = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
});

function formatNotificationTime(value?: string) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return notificationDateFormatter.format(date);
}

function NotificationIcon({
    type,
    className,
}: {
    type?: string;
    className?: string;
}) {
    switch (type) {
        case "job_posted":
            return <BriefcaseBusiness className={className} />;
        case "job_approved":
            return <CheckCircle2 className={className} />;
        case "job_flagged":
            return <Flag className={className} />;
        case "application_submitted":
            return <UserRoundCheck className={className} />;
        case "application_schedule":
            return <CalendarClock className={className} />;
        case "application_status":
        case "application_rejected":
        case "application_outcome":
            return <FileText className={className} />;
        default:
            return <Bell className={className} />;
    }
}

function NotificationItem({
    notification,
    onOpen,
    onMarkRead,
}: {
    notification: NotificationRecord;
    onOpen: () => void;
    onMarkRead: (id: string) => void;
}) {
    const unread = !notification.read;
    const content = (
        <>
            <span
                className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border",
                    unread
                        ? "border-[#5c53fe]/30 bg-[#5c53fe]/15 text-[#c7c3ff]"
                        : "border-white/[0.07] bg-white/[0.03] text-[#7c7f87]"
                )}
            >
                <NotificationIcon
                    type={notification.type}
                    className="size-3.5"
                />
            </span>
            <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2">
                    <span
                        className={cn(
                            "truncate font-inter text-xs",
                            unread
                                ? "font-semibold text-[#f4f4f5]"
                                : "font-medium text-[#d4d4d8]"
                        )}
                    >
                        {notification.title || "Notification"}
                    </span>
                    {unread ? (
                        <span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#dc02ce]" />
                    ) : null}
                </span>
                <span className="mt-0.5 line-clamp-2 block font-inter text-[11px] leading-relaxed text-[#a1a4aa]">
                    {notification.message}
                </span>
                <span className="mt-1 block font-inter text-[10px] text-[#7c7f87]">
                    {formatNotificationTime(notification.createdAt)}
                </span>
            </span>
        </>
    );

    const className = cn(
        "flex w-full items-start gap-3 border-b border-white/[0.05] px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-white/[0.03]",
        unread && "bg-[#5c53fe]/[0.05]"
    );

    if (notification.link) {
        return (
            <Link
                href={notification.link}
                onClick={() => {
                    onMarkRead(notification._id);
                    onOpen();
                }}
                className={className}
            >
                {content}
            </Link>
        );
    }

    return (
        <button
            type="button"
            onClick={() => {
                onMarkRead(notification._id);
                onOpen();
            }}
            className={className}
        >
            {content}
        </button>
    );
}

export function NotificationsMenu() {
    const { data: session } = useSession();
    const userId = session?.user?.id ?? null;
    const {
        notifications,
        unreadCount,
        loading,
        error,
        refresh,
        markRead,
        markAllRead,
    } = useNotifications(userId);
    const [open, setOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);
    const badge = unreadCount > 9 ? "9+" : String(unreadCount);

    React.useEffect(() => {
        if (!open) return;

        function handlePointerDown(event: MouseEvent | TouchEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("touchstart", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("touchstart", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    function toggleOpen() {
        const next = !open;

        setOpen(next);

        if (next && userId) {
            void refresh();
        }
    }

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                aria-label={
                    unreadCount > 0
                        ? `Notifications, ${unreadCount} unread`
                        : "Notifications"
                }
                aria-haspopup="true"
                aria-expanded={open}
                onClick={toggleOpen}
                className={cn(
                    "relative flex size-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#a1a4aa] transition-colors hover:bg-white/[0.06] hover:text-white",
                    open && "border-[#5c53fe]/40 bg-[#5c53fe]/10 text-white"
                )}
            >
                <Bell className="size-4" />
                {unreadCount > 0 ? (
                    <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#dc02ce] px-1 font-inter text-[9px] font-bold text-white ring-2 ring-[#0e0e11]">
                        {badge}
                    </span>
                ) : null}
            </button>

            {open ? (
                <div className="absolute top-[calc(100%+10px)] right-0 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-white/[0.08] bg-[#141416] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)]">
                    <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3">
                        <div>
                            <p className="font-inter text-sm font-semibold text-[#f4f4f5]">
                                Notifications
                            </p>
                            <p className="mt-0.5 font-inter text-[10px] text-[#7c7f87]">
                                {unreadCount > 0
                                    ? `${unreadCount} unread`
                                    : "You're all caught up"}
                            </p>
                        </div>
                        {unreadCount > 0 ? (
                            <button
                                type="button"
                                onClick={() => void markAllRead()}
                                className="font-inter text-[10px] font-semibold text-[#a49eff] transition-colors hover:text-white"
                            >
                                Mark all read
                            </button>
                        ) : null}
                    </div>

                    {error ? (
                        <p className="border-b border-rose-400/10 bg-rose-400/[0.06] px-4 py-2 font-inter text-[10px] text-rose-300">
                            {error}
                        </p>
                    ) : null}

                    <div className="max-h-[360px] overflow-y-auto">
                        {loading && notifications.length === 0 ? (
                            <p className="px-4 py-8 text-center font-inter text-xs text-[#7c7f87]">
                                Loading notifications...
                            </p>
                        ) : notifications.length === 0 ? (
                            <div className="px-4 py-8 text-center">
                                <span className="mx-auto flex size-10 items-center justify-center rounded-full border border-white/[0.07] bg-white/[0.03] text-[#7c7f87]">
                                    <Bell className="size-4" />
                                </span>
                                <p className="mt-3 font-inter text-xs font-semibold text-[#d4d4d8]">
                                    No notifications yet
                                </p>
                                <p className="mt-1 font-inter text-[11px] leading-relaxed text-[#7c7f87]">
                                    Updates about jobs and applications will
                                    appear here.
                                </p>
                            </div>
                        ) : (
                            notifications.map((notification) => (
                                <NotificationItem
                                    key={notification._id}
                                    notification={notification}
                                    onMarkRead={(id) => void markRead(id)}
                                    onOpen={() => setOpen(false)}
                                />
                            ))
                        )}
                    </div>
                </div>
            ) : null}
        </div>
    );
}
