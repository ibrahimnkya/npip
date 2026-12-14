"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

/**
 * Loads a JSON array from `url` once the signed-in user has `role`.
 * Sends signed-out visitors to the login page.
 */
export function useRoleList<T = any>(url: string, role: "ADMIN" | "INSURER" | "VENDOR") {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [items, setItems] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    // True when the API has no endpoint for this list yet (it answers 404).
    const [unavailable, setUnavailable] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") router.push("/login");
    }, [status, router]);

    const reload = useCallback(async () => {
        setLoading(true);
        setError(null);
        setUnavailable(false);
        try {
            const res = await fetch(url);
            if (res.status === 404) {
                setUnavailable(true);
                setItems([]);
                return;
            }
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setError(
                    res.status === 401
                        ? session?.user?.source === "local"
                            ? "This page shows data from the NPIP API, which needs a production NPIP account. You're signed in with a portal account, so it can't be loaded."
                            : "Your session with the NPIP API has expired. Sign out and sign in again."
                        : data.error || "This list could not be loaded. Refresh the page to try again."
                );
                return;
            }
            const data = await res.json();
            setItems(Array.isArray(data) ? data : []);
        } catch {
            setError("This list could not be loaded. Refresh the page to try again.");
        } finally {
            setLoading(false);
        }
    }, [url, session?.user?.source]);

    useEffect(() => {
        if (url && session?.user?.role === role) reload();
        else if (!url) setLoading(false);
    }, [session, role, reload]);

    return { items, loading: status === "loading" || loading, error, unavailable, reload, session };
}
