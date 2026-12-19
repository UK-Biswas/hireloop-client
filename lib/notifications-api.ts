const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

export type NotificationRecord = {
    _id: string;
    userId: string;
    role?: string;
    type?: string;
    title?: string;
    message?: string;
    link?: string | null;
    read?: boolean;
    readAt?: string | null;
    actorId?: string;
    actorName?: string;
    actorRole?: string;
    meta?: Record<string, unknown>;
    createdAt?: string;
};

export type NotificationsResponse = {
    success: boolean;
    notifications: NotificationRecord[];
    unreadCount: number;
};

async function readErrorMessage(response: Response, fallback: string) {
    try {
        const data = (await response.json()) as { message?: string } | null;
        return data?.message || fallback;
    } catch {
        return fallback;
    }
}

export async function fetchNotifications(
    userId: string
): Promise<NotificationsResponse> {
    const response = await fetch(
        `${API_BASE_URL}/notifications?userId=${encodeURIComponent(userId)}`,
        { cache: "no-store" }
    );

    if (!response.ok) {
        throw new Error(
            await readErrorMessage(response, "Unable to load notifications.")
        );
    }

    return (await response.json()) as NotificationsResponse;
}

export async function markNotificationRead(
    notificationId: string,
    userId: string
): Promise<NotificationRecord> {
    const response = await fetch(
        `${API_BASE_URL}/notifications/${encodeURIComponent(notificationId)}`,
        {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, read: true }),
            cache: "no-store",
        }
    );

    if (!response.ok) {
        throw new Error(
            await readErrorMessage(response, "Unable to update the notification.")
        );
    }

    return (await response.json()) as NotificationRecord;
}

export async function markAllNotificationsRead(
    userId: string
): Promise<{ success: boolean; modifiedCount: number }> {
    const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(
            await readErrorMessage(
                response,
                "Unable to mark notifications as read."
            )
        );
    }

    return (await response.json()) as {
        success: boolean;
        modifiedCount: number;
    };
}
