"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PremiumReport, { periods, ticketTime, ticketsInPeriod, type Period } from "@/components/dashboard/PremiumReport";
import { FormAlert } from "@/components/auth/fields";
import { BusIcon, SearchIcon, TicketIcon, UsersIcon, WalletIcon } from "@/components/dashboard/icons";
import { EmptyState, PageHeader, PageSkeleton, Panel, StatCard, UnavailableNotice, button, formatDate, formatTZS, input, table } from "@/components/dashboard/ui";
import { useRoleList } from "@/components/dashboard/useRoleList";
import { vehicleActivity } from "@/components/dashboard/vehicleActivity";

/** Tickets in the period as CSV, one row per ticket. */
function downloadCsv(tickets: any[], period: Period) {
    const header = ["Cover note no.", "Ticket no.", "Issued", "Route", "Vehicle", "Passengers", "Ticket price (TZS)", "Premium (TZS)", "Payment", "Insurer"];
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = tickets.map((t) => {
        const j = t.journeys?.[0];
        return [
            t.tiraNumber,
            t.bookingRefId,
            Number.isNaN(ticketTime(t).getTime()) ? "" : ticketTime(t).toISOString().slice(0, 16).replace("T", " "),
            j ? `${j.origin ?? ""} to ${j.destination ?? ""}` : "",
            j?.busPlateNumber,
            t.passengers?.length ?? 0,
            t.ticketPrice ?? "",
            t.insuranceAmount ?? 0,
            t.paymentStatus,
            t.insurer?.companyName || t.insurer?.fullName || "",
        ].map(cell);
    });
    const csv = [header.map(cell), ...rows].map((r) => r.join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `npip-tickets-${periods[period].file}.csv` });
    a.click();
    URL.revokeObjectURL(url);
}

export default function VendorReportsPage() {
    const ticketList = useRoleList("/api/vendor/tickets", "VENDOR");
    const vehicleList = useRoleList("/api/vendor/vehicles", "VENDOR");
    const [period, setPeriod] = useState<Period>("today");
    const [query, setQuery] = useState("");

    const inPeriod = useMemo(() => ticketsInPeriod(ticketList.items, period), [ticketList.items, period]);

    const fleet = useMemo(() => {
        const rows = vehicleActivity(vehicleList.items, inPeriod);
        const active = rows.filter((r) => r.tickets > 0).length;
        const premium = inPeriod.reduce((s: number, t: any) => s + (Number(t.insuranceAmount) || 0), 0);
        const passengers = inPeriod.reduce((s: number, t: any) => s + (t.passengers?.length || 0), 0);
        return {
            rows,
            active,
            avgPremium: inPeriod.length ? premium / inPeriod.length : 0,
            avgPassengers: inPeriod.length ? passengers / inPeriod.length : 0,
        };
    }, [vehicleList.items, inPeriod]);

    const filteredRows = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return fleet.rows;
        return fleet.rows.filter((r) => [r.plate, r.makeModel, r.insurer].some((x) => x.toLowerCase().includes(q)));
    }, [fleet.rows, query]);

    if (ticketList.loading || vehicleList.loading) return <PageSkeleton stats={4} rows={6} />;

    const error = ticketList.error || vehicleList.error;

    return (
        <div className="space-y-8">
            <PageHeader
                title="Reports"
                description="Premiums, passengers and vehicle activity for the tickets your company has sold."
                actions={
                    <button onClick={() => downloadCsv(inPeriod, period)} disabled={inPeriod.length === 0} className={button.secondary}>
                        Download CSV
                    </button>
                }
            />
            {error && <FormAlert tone="error">{error}</FormAlert>}

            {ticketList.unavailable ? (
                <UnavailableNotice what="Ticket reports" />
            ) : (
                <PremiumReport tickets={ticketList.items} groups={["insurer", "route"]} period={period} onPeriodChange={setPeriod} />
            )}

            <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-[#00171F]">Fleet</h2>
                    <p className="mt-1 text-sm text-slate-600">How each registered vehicle was used {periods[period].phrase}.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard label="Registered vehicles" value={vehicleList.items.length.toLocaleString()} icon={BusIcon} />
                    <StatCard
                        label="Vehicles with insured trips"
                        value={fleet.active.toLocaleString()}
                        hint={vehicleList.items.length ? `${Math.round((fleet.active / vehicleList.items.length) * 100)}% of your fleet` : undefined}
                        icon={TicketIcon}
                    />
                    <StatCard label="Average premium per ticket" value={formatTZS(fleet.avgPremium)} icon={WalletIcon} />
                    <StatCard label="Average passengers per ticket" value={fleet.avgPassengers.toLocaleString("en-GB", { maximumFractionDigits: 1 })} icon={UsersIcon} />
                </div>

                <Panel
                    title={`All vehicles (${fleet.rows.length.toLocaleString()})`}
                    bodyClassName="p-0"
                    actions={
                        <label className="relative block w-full sm:w-72">
                            <span className="sr-only">Search vehicles</span>
                            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search by plate, make or insurer"
                                className={`${input} pl-9`}
                            />
                        </label>
                    }
                >
                    {filteredRows.length > 0 ? (
                        <div className={table.wrapper}>
                            <table className={table.table}>
                                <thead className={table.head}>
                                    <tr>
                                        <th className={table.th}>Vehicle</th>
                                        <th className={table.th}>Insurer</th>
                                        <th className={`${table.th} text-right`}>Tickets</th>
                                        <th className={`${table.th} text-right`}>Passengers</th>
                                        <th className={`${table.th} text-right`}>Premium</th>
                                        <th className={table.th}>Last trip</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRows.map((r) => (
                                        <tr key={r.id} className={table.row}>
                                            <td className={table.td}>
                                                <Link href={`/dashboard/vendor/vehicles/${encodeURIComponent(r.id)}`} className="block font-mono text-xs font-medium text-[#007EA7] hover:underline">
                                                    {r.plate}
                                                </Link>
                                                <span className="block text-slate-500">{r.makeModel}</span>
                                            </td>
                                            <td className={table.td}>
                                                <span className="block">{r.insurer}</span>
                                                {r.insurerTin && <span className="block font-mono text-xs text-slate-500">TIN {r.insurerTin}</span>}
                                            </td>
                                            <td className={`${table.td} text-right tabular-nums`}>{r.tickets.toLocaleString()}</td>
                                            <td className={`${table.td} text-right tabular-nums`}>{r.passengers.toLocaleString()}</td>
                                            <td className={`${table.td} text-right tabular-nums`}>{formatTZS(r.premium)}</td>
                                            <td className={`${table.td} whitespace-nowrap`}>
                                                {r.lastTrip ? formatDate(r.lastTrip) : <span className="text-slate-400">No trips in this period</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <EmptyState
                            icon={BusIcon}
                            title={query ? "No vehicles match your search" : "No vehicles registered yet"}
                            description={query ? undefined : "Register your vehicles so tickets sold on them are insured."}
                            action={
                                query ? undefined : (
                                    <Link href="/dashboard/vendor/vehicles?new=1" className="text-sm font-medium text-[#007EA7] hover:text-[#003459]">
                                        Register a vehicle
                                    </Link>
                                )
                            }
                        />
                    )}
                </Panel>
            </section>
        </div>
    );
}
