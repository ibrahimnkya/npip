"use client";

import { useMemo, useState } from "react";
import BarChartCard from "./BarChartCard";
import { BusIcon, InsurerIcon, RouteIcon, TicketIcon, UsersIcon, WalletIcon } from "./icons";
import { EmptyState, Panel, StatCard, StatusBadge, formatTZS, statusTone, table } from "./ui";
import { cn } from "@/lib/utils";

/*
 * Premium and ticket report built from a list of insured tickets.
 * Shared by the admin and insurer Reports pages so both read the same way.
 */

type Group = "operator" | "insurer" | "route";
export type Period = "today" | "week" | "month" | "year";

export const periods: Record<Period, { label: string; phrase: string; chart: string; file: string }> = {
    today: { label: "Today", phrase: "today", chart: "Premium by hour", file: "today" },
    week: { label: "This week", phrase: "this week", chart: "Premium by day", file: "this-week" },
    month: { label: "This month", phrase: "this month", chart: "Premium by day", file: "this-month" },
    year: { label: "12 months", phrase: "in the last 12 months", chart: "Premium by month", file: "last-12-months" },
};

/** Start of the reporting window, in local time. Weeks start on Monday. */
export const periodStart = (period: Period, now = new Date()) => {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (period === "today") return today;
    if (period === "week") return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
    if (period === "month") return new Date(now.getFullYear(), now.getMonth(), 1);
    return new Date(now.getFullYear(), now.getMonth() - 11, 1);
};

/** When a ticket was issued, falling back to when NPIP received it. */
export const ticketTime = (t: any) => new Date(t.ticketIssuedAt || t.issuedAt || t.createdAt);

/** Tickets issued within the period (up to now). */
export const ticketsInPeriod = (tickets: any[], period: Period) => {
    const start = periodStart(period).getTime();
    return tickets.filter((t) => {
        const at = ticketTime(t).getTime();
        return !Number.isNaN(at) && at >= start;
    });
};

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

/** Chart buckets for a period: hours today, days this week or month, months over a year. */
function buckets(period: Period) {
    const now = new Date();
    const start = periodStart(period, now);
    if (period === "today") {
        return {
            keyOf: (d: Date) => String(d.getHours()),
            list: Array.from({ length: 24 }, (_, h) => ({ key: String(h), label: `${pad(h)}:00`, premium: 0 })),
        };
    }
    if (period === "week" || period === "month") {
        const days = period === "week" ? 7 : new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        return {
            keyOf: dayKey,
            list: Array.from({ length: days }, (_, i) => {
                const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
                const label = period === "week" ? d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }) : String(d.getDate());
                return { key: dayKey(d), label, premium: 0 };
            }),
        };
    }
    return {
        keyOf: monthKey,
        list: Array.from({ length: 12 }, (_, i) => {
            const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
            return { key: monthKey(d), label: d.toLocaleDateString("en-GB", { month: "short" }), premium: 0 };
        }),
    };
}
const operatorOf = (t: any) => t.companyName || t.vendor?.name || "Unknown operator";
const insurerOf = (t: any) => t.insurer?.companyName || t.insurer?.fullName || "Unknown insurer";
const routeOf = (t: any) => {
    const j = t.journeys?.[0];
    return j?.origin && j?.destination ? `${j.origin} to ${j.destination}` : j?.scheduleName || "Unknown route";
};
const groupInfo: Record<Group, { label: string; plural: string; icon: React.ComponentType<{ className?: string }>; of: (t: any) => string }> = {
    operator: { label: "Operator", plural: "Operators", icon: BusIcon, of: operatorOf },
    insurer: { label: "Insurer", plural: "Insurers", icon: InsurerIcon, of: insurerOf },
    route: { label: "Route", plural: "Routes", icon: RouteIcon, of: routeOf },
};
const premiumOf = (t: any) => Number(t.insuranceAmount) || 0;

export default function PremiumReport({
    tickets,
    groups,
    period: controlledPeriod,
    onPeriodChange,
}: {
    tickets: any[];
    groups: Group[];
    /** Optional: let the page share the period with its own sections. */
    period?: Period;
    onPeriodChange?: (p: Period) => void;
}) {
    const [ownPeriod, setOwnPeriod] = useState<Period>("today");
    const period = controlledPeriod ?? ownPeriod;
    const setPeriod = (p: Period) => (onPeriodChange ? onPeriodChange(p) : setOwnPeriod(p));
    const [group, setGroup] = useState<Group>(groups[0]);

    const report = useMemo(() => {
        const inPeriod = ticketsInPeriod(tickets, period);
        const chart = buckets(period);
        const byBucket = new Map(chart.list.map((b) => [b.key, b]));

        const rows = new Map<string, { name: string; tickets: number; passengers: number; premium: number }>();
        const payment = new Map<string, { status: string; tickets: number; premium: number }>();
        let premium = 0;
        let passengers = 0;

        for (const t of inPeriod) {
            const amount = premiumOf(t);
            const count = t.passengers?.length || 0;
            premium += amount;
            passengers += count;

            const b = byBucket.get(chart.keyOf(ticketTime(t)));
            if (b) b.premium += amount;

            const name = groupInfo[group].of(t);
            const row = rows.get(name) ?? { name, tickets: 0, passengers: 0, premium: 0 };
            row.tickets += 1;
            row.passengers += count;
            row.premium += amount;
            rows.set(name, row);

            const status = (t.paymentStatus || "unknown").toUpperCase();
            const p = payment.get(status) ?? { status, tickets: 0, premium: 0 };
            p.tickets += 1;
            p.premium += amount;
            payment.set(status, p);
        }

        return {
            count: inPeriod.length,
            premium,
            passengers,
            chart: chart.list,
            rows: [...rows.values()].sort((a, b) => b.premium - a.premium),
            payment: [...payment.values()].sort((a, b) => b.premium - a.premium),
            parties: rows.size,
        };
    }, [tickets, period, group]);

    const groupLabel = groupInfo[group].label;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600">
                    Showing tickets issued <span className="font-medium text-[#00171F]">{periods[period].phrase}</span>.
                </p>
                <Segmented
                    label="Period"
                    value={period}
                    onChange={setPeriod}
                    options={(Object.keys(periods) as Period[]).map((p) => ({ value: p, label: periods[p].label }))}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Premium" value={formatTZS(report.premium)} icon={WalletIcon} />
                <StatCard label="Tickets" value={report.count.toLocaleString()} icon={TicketIcon} />
                <StatCard label="Passengers covered" value={report.passengers.toLocaleString()} icon={UsersIcon} />
                <StatCard label={groupInfo[group].plural} value={report.parties.toLocaleString()} icon={groupInfo[group].icon} />
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
                <Panel title={periods[period].chart} className="xl:col-span-2">
                    <BarChartCard
                        data={report.chart}
                        xKey="label"
                        yKey="premium"
                        valueLabel="Premium"
                        formatValue={formatTZS}
                        emptyText={`No tickets issued ${periods[period].phrase}.`}
                    />
                </Panel>

                <Panel title="Payment status" bodyClassName="p-0">
                    {report.payment.length > 0 ? (
                        <ul className="divide-y divide-slate-100">
                            {report.payment.map((p) => {
                                const { tone, label } = statusTone(p.status);
                                const share = report.premium > 0 ? (p.premium / report.premium) * 100 : 0;
                                return (
                                    <li key={p.status} className="px-5 py-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <StatusBadge tone={tone}>{label}</StatusBadge>
                                            <span className="text-sm tabular-nums text-slate-600">{p.tickets.toLocaleString()} {p.tickets === 1 ? "ticket" : "tickets"}</span>
                                        </div>
                                        <p className="mt-2 text-sm font-medium tabular-nums text-[#00171F]">{formatTZS(p.premium)}</p>
                                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                            <div className="h-full rounded-full bg-[#003459]" style={{ width: `${share}%` }} />
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <EmptyState icon={WalletIcon} title="No payments yet" />
                    )}
                </Panel>
            </div>

            <Panel
                title={`By ${groupLabel.toLowerCase()}`}
                bodyClassName="p-0"
                actions={
                    groups.length > 1 ? (
                        <Segmented
                            label="Group by"
                            value={group}
                            onChange={setGroup}
                            options={groups.map((g) => ({ value: g, label: groupInfo[g].label }))}
                        />
                    ) : undefined
                }
            >
                {report.rows.length > 0 ? (
                    <div className={table.wrapper}>
                        <table className={table.table}>
                            <thead className={table.head}>
                                <tr>
                                    <th className={table.th}>{groupLabel}</th>
                                    <th className={`${table.th} text-right`}>Tickets</th>
                                    <th className={`${table.th} text-right`}>Passengers</th>
                                    <th className={`${table.th} text-right`}>Premium</th>
                                    <th className={`${table.th} w-40 text-right`}>Share</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report.rows.map((r) => {
                                    const share = report.premium > 0 ? (r.premium / report.premium) * 100 : 0;
                                    return (
                                        <tr key={r.name} className={table.row}>
                                            <td className={`${table.td} font-medium text-[#00171F]`}>{r.name}</td>
                                            <td className={`${table.td} text-right tabular-nums`}>{r.tickets.toLocaleString()}</td>
                                            <td className={`${table.td} text-right tabular-nums`}>{r.passengers.toLocaleString()}</td>
                                            <td className={`${table.td} text-right tabular-nums`}>{formatTZS(r.premium)}</td>
                                            <td className={table.td}>
                                                <div className="flex items-center justify-end gap-2">
                                                    <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 sm:block">
                                                        <div className="h-full rounded-full bg-[#007EA7]" style={{ width: `${share}%` }} />
                                                    </div>
                                                    <span className="w-10 text-right tabular-nums">{share.toFixed(0)}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState
                        icon={groupInfo[group].icon}
                        title={`No ${groupLabel.toLowerCase()}s in this period`}
                        description="Rows appear here once tickets are issued."
                    />
                )}
            </Panel>
        </div>
    );
}

function Segmented<T extends string | number>({
    label,
    value,
    onChange,
    options,
}: {
    label: string;
    value: T;
    onChange: (v: T) => void;
    options: { value: T; label: string }[];
}) {
    return (
        <div role="group" aria-label={label} className="inline-flex rounded-md border border-slate-200 bg-white p-0.5">
            {options.map((o) => (
                <button
                    key={String(o.value)}
                    type="button"
                    onClick={() => onChange(o.value)}
                    aria-pressed={value === o.value}
                    className={cn(
                        "rounded px-3 py-1.5 text-sm font-medium transition-colors",
                        value === o.value ? "bg-[#003459] text-white" : "text-slate-600 hover:bg-slate-50 hover:text-[#00171F]"
                    )}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}
