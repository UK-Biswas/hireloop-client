"use client";

import * as React from "react";

import {
    fetchNotifications,
    markAllNotificationsRead,
    markNotificationRead,
    type NotificationRecord,
} from "@/lib/notifications-api";

const POLL_INTERVAL_MS = 15_000;

type NotificationsState = {
    key: string | null;
    notifications: NotificationRecord[];
    unreadCount: number;
    error: string | null;
};

function errorMessage(error: unknown, fallback: string) {
    return error instanceof Error ? error.message : fallback;
}

export function useNotifications(userId: string | null | undefined) {
    const [state, setState] = React.useState<NotificationsState>({
        key: null,
        notifications: [],
        unreadCount: 0,
        error: null,
    });

    const refresh = React.useCallback(async () => {
        if (!userId) {
            return;
        }

        try {
            const data = await fetchNotifications(userId);
            setState({
                key: userId,
                notifications: data.notifications ?? [],
                unreadCount: data.unreadCount ?? 0,
                error: null,
            });
        } catch (error) {
            setState((current) =>
                current.key === userId
                    ? {
                          ...current,
                          error: errorMessage(
                              error,
                              "Unable to load notifications."
                          ),
                      }
                    : {
                          key: userId,
                          notifications: [],
                          unreadCount: 0,
                          error: errorMessage(
                              error,
                              "Unable to load notifications."
                          ),
                      }
            );
        }
    }, [userId]);

    React.useEffect(() => {
        if (!userId) {
            return;
        }

        let cancelled = false;

        function load() {
            fetchNotifications(userId as string)
                .then((data) => {
                    if (cancelled) return;

                    setState({
                        key: userId as string,
                        notifications: data.notifications ?? [],
                        unreadCount: data.unreadCount ?? 0,
                        error: null,
                    });
                })
                .catch((error) => {
                    if (cancelled) return;

                    setState((current) =>
                        current.key === userId
                            ? {
                                  ...current,
                                  error: errorMessage(
                                      error,
                                      "Unable to load notifications."
                                  ),
                              }
                            : {
                                  key: userId as string,
                                  notifications: [],
                                  unreadCount: 0,
                                  error: errorMessage(
                                      error,
                                      "Unable to load notifications."
                                  ),
                              }
                    );
                });
        }

        load();

        const interval = window.setInterval(load, POLL_INTERVAL_MS);
        const handleFocus = () => load();
        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                load();
            }
        };

        window.addEventListener("focus", handleFocus);
        document.addEventListener("visibilitychange", handleVisibility);

        return () => {
            cancelled = true;
            window.clearInterval(interval);
            window.removeEventListener("focus", handleFocus);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, [userId]);

    const markRead = React.useCallback(
        async (notificationId: string) => {
            if (!userId) return;

            try {
                await markNotificationRead(notificationId, userId);
                setState((current) => {
                    const target = current.notifications.find(
                        (item) => item._id === notificationId
                    );
                    const wasUnread = Boolean(target && !target.read);

                    return {
                        ...current,
                        notifications: current.notifications.map((item) =>
                            item._id === notificationId
                                ? { ...item, read: true }
                                : item
                        ),
                        unreadCount: Math.max(
                            0,
                            current.unreadCount - (wasUnread ? 1 : 0)
                        ),
                    };
                });
            } catch {
                // Leave the item unread if the server could not be updated.
            }
        },
        [userId]
    );

    const markAllRead = React.useCallback(async () => {
        if (!userId) return;

        try {
            await markAllNotificationsRead(userId);
            setState((current) => ({
                ...current,
                notifications: current.notifications.map((item) => ({
                    ...item,
                    read: true,
                })),
                unreadCount: 0,
                error: null,
            }));
        } catch (error) {
            setState((current) => ({
                ...current,
                error: errorMessage(
                    error,
                    "Unable to mark notifications as read."
                ),
            }));
        }
    }, [userId]);

    const ready = Boolean(userId) && state.key === userId;

    return {
        notifications: ready ? state.notifications : [],
        unreadCount: ready ? state.unreadCount : 0,
        loading: Boolean(userId) && !ready,
        error: ready ? state.error : null,
        refresh,
        markRead,
        markAllRead,
    };
}
