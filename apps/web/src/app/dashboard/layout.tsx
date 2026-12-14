import type { Metadata } from "next";
import { ReactNode, Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AuthProvider } from "@/components/AuthProvider";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
    title: "Dashboard",
    robots: { index: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
    // The session is read on the server so the sidebar renders the same on both sides.
    const session = await getServerSession(authOptions);
    return (
        <AuthProvider session={session}>
            <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
                <DashboardShell>{children}</DashboardShell>
            </Suspense>
        </AuthProvider>
    );
}
