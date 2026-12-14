"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PageSkeleton } from "@/components/dashboard/ui";
import { features } from "@/lib/site";

/** /dashboard sends each account type to its own home page. */
export default function DashboardHome() {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "loading") return;
        const role = session?.user?.role;
        const home =
            status === "unauthenticated"
                ? "/login"
                : role === "ADMIN"
                  ? "/admin"
                  : role === "INSURER"
                    ? "/dashboard/passenger-premiums"
                    : role === "VENDOR" && features.operatorPortal
                      ? "/dashboard/vendor"
                      : "/dashboard/settings";
        router.replace(home);
    }, [status, session, router]);

    return <PageSkeleton stats={4} rows={6} />;
}
