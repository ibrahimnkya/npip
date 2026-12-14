"use client";

import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogoutIcon } from "./icons";
import { PageHeader, PageSkeleton, Panel, button } from "./ui";
import { roleLabel, type Role } from "./nav";
import { clearSessionLock } from "./SessionLock";
import { siteContact } from "@/lib/site";

/*
 * Account details for the signed-in user, read from the session.
 * Profile and password changes return with features.accountEditing; until then
 * NPIP support makes those changes.
 */
export default function AccountPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    if (status === "loading") return <PageSkeleton stats={0} rows={4} />;
    const user = session?.user;
    const role = (user?.role || "USER") as Role;

    const signOutEverywhere = async () => {
        clearSessionLock();
        await fetch("/api/auth/remote-logout", { method: "POST" }).catch(() => undefined);
        await signOut({ redirect: false });
        router.push("/login");
    };

    const details: [string, string | null | undefined][] = [
        ["Name", user?.name],
        ["Email address", user?.email],
        ["Account type", roleLabel[role]],
        ...(user?.companyName ? ([["Company", user.companyName]] as [string, string][]) : []),
    ];

    return (
        <div className="space-y-6">
            <PageHeader title="Account" description="The details NPIP holds for your sign-in." />

            <Panel title="Your details">
                <dl className="grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2">
                    {details.map(([label, value]) => (
                        <div key={label}>
                            <dt className="text-slate-500">{label}</dt>
                            <dd className="mt-1 font-medium text-[#00171F]">{value || "—"}</dd>
                        </div>
                    ))}
                </dl>
            </Panel>

            <Panel title="Changing your details or password">
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                    To change your name, email address or password, contact NPIP support from your registered email address. We&apos;ll confirm the
                    change with you before making it.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                    <a href={`mailto:${siteContact.email}?subject=${encodeURIComponent("Account change request")}`} className={button.secondary}>
                        Email {siteContact.email}
                    </a>
                    <Link href="/dashboard/help" className={button.ghost}>
                        Help and support
                    </Link>
                </div>
            </Panel>

            <Panel title="Sign out">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-600">Ends your session on this device and revokes its access token.</p>
                    <button onClick={signOutEverywhere} className={button.secondary}>
                        <LogoutIcon className="h-4 w-4" />
                        Sign out
                    </button>
                </div>
            </Panel>
        </div>
    );
}
