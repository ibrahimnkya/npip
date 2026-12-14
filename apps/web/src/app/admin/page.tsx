"use client";

import { useMemo } from "react";
import Link from "next/link";
import { FormAlert } from "@/components/auth/fields";
import { BusIcon, InsurerIcon, KeyIcon, TicketIcon, WalletIcon } from "@/components/dashboard/icons";
import BarChartCard from "@/components/dashboard/BarChartCard";
import { features } from "@/lib/site";
import { EmptyState, PageHeader, PageSkeleton, Panel, StatCard, StatusBadge, UnavailableNotice, formatDate, formatTZS, table } from "@/components/dashboard/ui";
import { useRoleList } from "@/components/dashboard/useRoleList";
import { PUBLIC_API_BASE_URL } from "@/lib/api";

/*
 * Admin overview. Built from GET /admin/vendors, the admin data the API
 * offers today. Ticket and premium figures return with features.adminTicketData.
 */
export default function AdminOverviewPage() {
    const { items: vendors, loading, error, unavailable } = useRoleList("/api/admin/vendors", "ADMIN");
    // Ticket figures come from the local portal API while production has no admin ticket endpoint.
    const tickets = useRoleList(features.adminTicketData ? "/api/admin/passenger-tickets" : "", "ADMIN");

    const ticketSummary = useMemo(() => {
        const now = new Date();
        const months = Array.from({ length: 6 }, (_, i) => {
            const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
            return { key: `${d.getFullYear()}-${d.getMonth()}`, month: d.toLocaleDateString("en-GB", { month: "short" }), premium: 0 };
        });
        const byKey = new Map(months.map((m) => [m.key, m]));
        let premium = 0;
        for (const t of tickets.items as any[]) {
            const amount = Number(t.insuranceAmount) || 0;
            premium += amount;
            const d = new Date(t.createdAt);
            const m = byKey.get(`${d.getFullYear()}-${d.getMonth()}`);
            if (m) m.premium += amount;
        }
        return { count: tickets.items.length, premium, months };
    }, [tickets.items]);

    const summary = useMemo(() => {
        const active = vendors.filter((v: any) => v.isActive).length;
        const withSystem = vendors.filter((v: any) => v.applicationName).length;
        const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        const recent = vendors.filter((v: any) => v.createdAt && new Date(v.createdAt).getTime() >= monthAgo).length;
        const latest = [...vendors]
            .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
            .slice(0, 6);
        return { active, withSystem, recent, latest };
    }, [vendors]);

    if (loading) return <PageSkeleton stats={4} rows={6} />;

    return (
        <div className="space-y-6">
            <PageHeader
                title="Overview"
                description="Operators connected to NPIP and the tasks waiting for you."
            />
            {error && <FormAlert tone="error">{error}</FormAlert>}
            {unavailable && <UnavailableNotice what="Operators" />}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Registered operators" value={vendors.length.toLocaleString()} icon={BusIcon} />
                <StatCard label="Active API access" value={summary.active.toLocaleString()} icon={KeyIcon} />
                <StatCard label="Tickets insured" value={features.adminTicketData ? ticketSummary.count.toLocaleString() : "—"} icon={TicketIcon} />
                <StatCard label="Premium" value={features.adminTicketData ? formatTZS(ticketSummary.premium) : "—"} icon={WalletIcon} />
            </div>

            {features.adminTicketData && (
                <Panel
                    title="Premium by month"
                    description="Last six months"
                    actions={
                        <Link href="/admin/reports" className="text-sm font-medium text-[#007EA7] hover:text-[#003459]">
                            Full report
                        </Link>
                    }
                >
                    {tickets.error ? (
                        <p className="text-sm text-red-700">{tickets.error}</p>
                    ) : (
                        <BarChartCard
                            data={ticketSummary.months}
                            xKey="month"
                            yKey="premium"
                            valueLabel="Premium"
                            formatValue={formatTZS}
                            emptyText="Monthly premium appears here once operators issue insured tickets."
                        />
                    )}
                </Panel>
            )}

            <div className="grid gap-6 xl:grid-cols-3">
                <Panel
                    title="Recently registered operators"
                    className="xl:col-span-2"
                    bodyClassName="p-0"
                    actions={
                        <Link href="/admin/vendors" className="text-sm font-medium text-[#007EA7] hover:text-[#003459]">
                            View all
                        </Link>
                    }
                >
                    {summary.latest.length > 0 ? (
                        <div className={table.wrapper}>
                            <table className={table.table}>
                                <thead className={table.head}>
                                    <tr>
                                        <th className={table.th}>Operator</th>
                                        <th className={table.th}>Booking system</th>
                                        <th className={table.th}>Registered</th>
                                        <th className={table.th}>API access</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {summary.latest.map((v: any) => (
                                        <tr key={v.id} className={table.row}>
                                            <td className={table.td}>
                                                <span className="block font-medium text-[#00171F]">{v.name}</span>
                                                <span className="block text-slate-500">{v.email}</span>
                                            </td>
                                            <td className={table.td}>{v.applicationName || "—"}</td>
                                            <td className={`${table.td} whitespace-nowrap`}>{formatDate(v.createdAt)}</td>
                                            <td className={table.td}>
                                                <StatusBadge tone={v.isActive ? "success" : "neutral"}>{v.isActive ? "Active" : "Inactive"}</StatusBadge>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <EmptyState
                            icon={BusIcon}
                            title="No operators yet"
                            description="Register a transport operator to issue API credentials for their booking system."
                            action={
                                <Link href="/admin/vendors?new=1" className="text-sm font-medium text-[#007EA7] hover:text-[#003459]">
                                    Register an operator
                                </Link>
                            }
                        />
                    )}
                </Panel>

                <div className="space-y-6">
                    <Panel title="How operators connect">
                        <ol className="space-y-4 text-sm text-slate-600">
                            {[
                                ["Register the operator", "You receive a client ID and secret to share with them."],
                                ["The booking system gets a token", "It calls POST /auth/token with those credentials."],
                                ["The operator adds vehicles", "From the operator portal, each with the TIN of the insurer covering it."],
                                ["Tickets are insured", "Every ticket sold returns a cover note registered with TIRA."],
                            ].map(([title, text], i) => (
                                <li key={title} className="flex gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-300 text-xs font-medium text-[#003459]">
                                        {i + 1}
                                    </span>
                                    <span>
                                        <span className="block font-medium text-[#00171F]">{title}</span>
                                        {text}
                                    </span>
                                </li>
                            ))}
                        </ol>
                        <p className="mt-5 border-t border-slate-200 pt-4 text-xs text-slate-500">
                            API base URL <code className="ml-1 font-mono text-[#00171F]">{PUBLIC_API_BASE_URL}</code>
                        </p>
                    </Panel>

                    <Panel title="Insurers">
                        <p className="text-sm text-slate-600">
                            Insurers join when an operator registers a vehicle with their TIN. Look one up to check their status or finish their
                            registration.
                        </p>
                        <Link
                            href="/admin/insurers"
                            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#007EA7] hover:text-[#003459]"
                        >
                            <InsurerIcon className="h-4 w-4" />
                            Look up an insurer
                        </Link>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
