"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ticketHref, type PortalRole } from "./portalRoutes";
import { SearchIcon as Search, TicketIcon as Ticket } from "./icons";
import { EmptyState, Panel, StatusBadge, formatTZS, input, statusTone, table } from "./ui";

/*
 * Shared list of insured passenger tickets. Each row opens the ticket page.
 * Used by the admin, insurer and operator ticket pages; `columns` picks which
 * party columns are relevant for the viewer.
 */

type Column = "operator" | "insurer" | "status";

export const operatorName = (t: any) => t.companyName || t.vendor?.name || "—";
export const insurerName = (t: any) => t.insurer?.companyName || t.insurer?.fullName || "—";

const PAGE_SIZES = [10, 25, 50] as const;

/** When the ticket was issued, falling back to when NPIP received it. */
const issuedAt = (t: any) => t.ticketIssuedAt || t.issuedAt || t.createdAt;

const dateTime = (v?: string) =>
    v ? new Date(v).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export default function TicketsTable({
    tickets,
    role,
    columns,
    title,
    emptyTitle = "No tickets yet",
    emptyDescription,
}: {
    tickets: any[];
    role: PortalRole;
    columns: Column[];
    title?: string;
    emptyTitle?: string;
    emptyDescription?: string;
}) {
    const [query, setQuery] = useState("");
    const [from, setFrom] = useState(""); // datetime-local values, local time
    const [to, setTo] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[0]);
    const router = useRouter();

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        const start = from ? new Date(from).getTime() : -Infinity;
        // "To" includes the whole selected minute.
        const end = to ? new Date(to).getTime() + 59_999 : Infinity;
        return tickets
            .filter((t) => {
                const at = new Date(issuedAt(t)).getTime();
                if (from || to) {
                    if (Number.isNaN(at) || at < start || at > end) return false;
                }
                if (!q) return true;
                return [t.tiraNumber, t.bookingRefId, operatorName(t), insurerName(t)].some((v) => (v || "").toLowerCase().includes(q));
            })
            .sort((a, b) => new Date(issuedAt(b)).getTime() - new Date(issuedAt(a)).getTime());
    }, [tickets, query, from, to]);

    // Back to the first page whenever the filters change.
    useEffect(() => setPage(1), [query, from, to, pageSize]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const current = Math.min(page, pageCount);
    const pageRows = filtered.slice((current - 1) * pageSize, current * pageSize);
    const filtering = Boolean(query || from || to);
    const rangeInvalid = Boolean(from && to && new Date(from) > new Date(to));

    const placeholder = [
        "cover note no.",
        "ticket no.",
        columns.includes("operator") && "operator",
        columns.includes("insurer") && "insurer",
    ]
        .filter(Boolean)
        .join(", ");

    return (
        <>
            <Panel
                title={title ?? `${filtered.length.toLocaleString()} ${filtered.length === 1 ? "ticket" : "tickets"}`}
                bodyClassName="p-0"
                actions={
                    <>
                    <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1.5 text-sm text-slate-600">
                            <span>From</span>
                            <input
                                type="datetime-local"
                                aria-label="Issued from"
                                value={from}
                                max={to || undefined}
                                onChange={(e) => setFrom(e.target.value)}
                                className={cn(input, "w-auto", rangeInvalid && "border-red-400")}
                            />
                        </label>
                        <label className="flex items-center gap-1.5 text-sm text-slate-600">
                            <span>To</span>
                            <input
                                type="datetime-local"
                                aria-label="Issued to"
                                value={to}
                                min={from || undefined}
                                onChange={(e) => setTo(e.target.value)}
                                className={cn(input, "w-auto", rangeInvalid && "border-red-400")}
                                title={rangeInvalid ? "The end must be after the start" : undefined}
                            />
                        </label>
                        {(from || to) && (
                            <button
                                type="button"
                                onClick={() => {
                                    setFrom("");
                                    setTo("");
                                }}
                                className="text-sm font-medium text-[#007EA7] hover:text-[#003459]"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                    <label className="relative block w-full sm:w-64">
                        <span className="sr-only">Search tickets</span>
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={`Search by ${placeholder}`}
                            className={`${input} pl-9`}
                        />
                    </label>
                    </>
                }
            >
                {filtered.length > 0 ? (
                    <>
                    <div className={table.wrapper}>
                        <table className={table.table}>
                            <thead className={table.head}>
                                <tr>
                                    <th className={`${table.th} whitespace-nowrap`}>Cover note no.</th>
                                    <th className={table.th}>Ticket no.</th>
                                    <th className={table.th}>Issued</th>
                                    {columns.includes("operator") && <th className={table.th}>Operator</th>}
                                    {columns.includes("insurer") && <th className={table.th}>Insurer</th>}
                                    <th className={`${table.th} text-right`}>Passengers</th>
                                    <th className={`${table.th} text-right`}>Premium</th>
                                    {columns.includes("status") && <th className={table.th}>Status</th>}
                                    <th className={table.th}>
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {pageRows.map((t) => {
                                    const s = statusTone(t.bookingStatus ?? t.status ?? t.paymentStatus);
                                    return (
                                        <tr key={t.id} onClick={() => router.push(ticketHref(role, t))} className={`${table.row} cursor-pointer`}>
                                            <td className={`${table.td} whitespace-nowrap font-mono text-xs text-[#00171F]`}>{t.tiraNumber || "Pending"}</td>
                                            <td className={table.td}>{t.bookingRefId}</td>
                                            <td className={`${table.td} whitespace-nowrap`}>{dateTime(issuedAt(t))}</td>
                                            {columns.includes("operator") && <td className={table.td}>{operatorName(t)}</td>}
                                            {columns.includes("insurer") && <td className={table.td}>{insurerName(t)}</td>}
                                            <td className={`${table.td} text-right tabular-nums`}>{t.passengers?.length ?? t.passengersCount ?? 0}</td>
                                            <td className={`${table.td} whitespace-nowrap text-right tabular-nums`}>{formatTZS(t.insuranceAmount)}</td>
                                            {columns.includes("status") && (
                                                <td className={table.td}>
                                                    <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                                                </td>
                                            )}
                                            <td className={`${table.td} text-right`}>
                                                <Link
                                                    href={ticketHref(role, t)}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="text-sm font-medium text-[#007EA7] hover:underline"
                                                >
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                        <p className="tabular-nums">
                            Showing {((current - 1) * pageSize + 1).toLocaleString()}–{Math.min(current * pageSize, filtered.length).toLocaleString()} of{" "}
                            {filtered.length.toLocaleString()}
                        </p>
                        <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2">
                                <span>Rows</span>
                                <select
                                    value={pageSize}
                                    onChange={(e) => setPageSize(Number(e.target.value))}
                                    className="h-8 rounded-md border border-slate-300 bg-white px-2 text-sm text-[#00171F]"
                                >
                                    {PAGE_SIZES.map((n) => (
                                        <option key={n} value={n}>
                                            {n}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <span className="tabular-nums">
                                Page {current} of {pageCount}
                            </span>
                            <div className="flex gap-1">
                                <button
                                    type="button"
                                    onClick={() => setPage(current - 1)}
                                    disabled={current <= 1}
                                    className="h-8 rounded-md border border-slate-300 bg-white px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                                >
                                    Previous
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPage(current + 1)}
                                    disabled={current >= pageCount}
                                    className="h-8 rounded-md border border-slate-300 bg-white px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                    </>
                ) : (
                    <EmptyState
                        icon={Ticket}
                        title={filtering ? "No tickets match these filters" : emptyTitle}
                        description={filtering ? "Change the search or the date range and try again." : emptyDescription}
                    />
                )}
            </Panel>

        </>
    );
}

