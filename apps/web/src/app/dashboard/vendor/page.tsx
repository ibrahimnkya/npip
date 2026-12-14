"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon as ArrowRight, BusIcon as Bus, TicketIcon as Ticket, WalletIcon as Wallet } from "@/components/dashboard/icons";
import { PUBLIC_API_BASE_URL } from "@/lib/api";
import BarChartCard from "@/components/dashboard/BarChartCard";
import {
    EmptyState,
    PageHeader,
    PageSkeleton,
    Panel,
    StatCard,
    StatusBadge,
    formatDate,
    formatTZS,
    statusTone,
    table,
} from "@/components/dashboard/ui";

const API_BASE_URL = PUBLIC_API_BASE_URL;

export default function VendorDashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [stats, setStats] = useState({
        totalTickets: 0,
        totalPremium: 0,
        totalVehicles: 0,
        recentTickets: [] as any[],
        chartData: [] as any[],
        clientId: "",
        clientSecret: "",
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === "unauthenticated") router.push("/login");
    }, [status, router]);

    useEffect(() => {
        if (session?.user?.role === "VENDOR") fetchStats();
    }, [session]);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/vendor/stats");
            if (res.ok) setStats(await res.json());
        } catch (error) {
            console.error("Failed to fetch vendor stats:", error);
        } finally {
            setLoading(false);
        }
    };

    if (status === "loading" || loading) return <PageSkeleton stats={3} rows={5} />;

    return (
        <div className="space-y-6">
            <PageHeader
                title="Overview"
                description="Tickets insured through your booking system and the premiums paid on them."
            />

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard label="Tickets insured" value={(stats.totalTickets || 0).toLocaleString()} icon={Ticket} />
                <StatCard label="Premium paid" value={formatTZS(stats.totalPremium)} icon={Wallet} />
                <StatCard label="Registered vehicles" value={(stats.totalVehicles || 0).toLocaleString()} icon={Bus} />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Panel title="Premium by month" description="Last six months" className="lg:col-span-2">
                    <BarChartCard
                        data={stats.chartData || []}
                        xKey="name"
                        yKey="premium"
                        valueLabel="Premium"
                        formatValue={formatTZS}
                        emptyText="Premiums appear here once your booking system starts issuing insured tickets."
                    />
                </Panel>

                <Panel title="API access">
                    <p className="text-sm text-slate-600">
                        Your booking system uses these details to request cover for each ticket it sells.
                    </p>
                    <dl className="mt-4 space-y-3 text-sm">
                        <div>
                            <dt className="text-slate-500">Client ID</dt>
                            <dd className="mt-1 break-all rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-[#00171F]">
                                {stats.clientId || "Not issued yet"}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-slate-500">Base URL</dt>
                            <dd className="mt-1 break-all rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-[#00171F]">
                                {API_BASE_URL}
                            </dd>
                        </div>
                    </dl>
                    <Link
                        href="/dashboard/vendor/credentials"
                        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#007EA7] hover:underline"
                    >
                        Manage credentials <ArrowRight className="h-4 w-4" />
                    </Link>
                </Panel>
            </div>

            <Panel
                title="Recent tickets"
                bodyClassName="p-0"
                actions={
                    <Link href="/dashboard/vendor/tickets" className="text-sm font-medium text-[#007EA7] hover:underline">
                        View all
                    </Link>
                }
            >
                {stats.recentTickets?.length > 0 ? (
                    <div className={table.wrapper}>
                        <table className={table.table}>
                            <thead className={table.head}>
                                <tr>
                                    <th className={table.th}>Cover note no.</th>
                                    <th className={table.th}>Ticket no.</th>
                                    <th className={table.th}>Date</th>
                                    <th className={`${table.th} text-right`}>Passengers</th>
                                    <th className={`${table.th} text-right`}>Premium</th>
                                    <th className={table.th}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recentTickets.map((t: any) => {
                                    const s = statusTone(t.status ?? t.bookingStatus);
                                    return (
                                        <tr key={t.id} className={table.row}>
                                            <td className={`${table.td} font-mono text-xs text-[#00171F]`}>{t.tiraNumber}</td>
                                            <td className={table.td}>{t.bookingRefId}</td>
                                            <td className={table.td}>{formatDate(t.createdAt)}</td>
                                            <td className={`${table.td} text-right tabular-nums`}>{t.passengersCount}</td>
                                            <td className={`${table.td} text-right tabular-nums`}>{formatTZS(t.insuranceAmount)}</td>
                                            <td className={table.td}>
                                                <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState
                        icon={Ticket}
                        title="No tickets yet"
                        description="Tickets appear here as soon as your booking system requests cover through the API."
                    />
                )}
            </Panel>
        </div>
    );
}
