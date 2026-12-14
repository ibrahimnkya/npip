"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Printer } from "lucide-react";
import { toast } from "sonner";
import CoverNote from "@/components/covernote/CoverNote";
import { coverNoteFromTicket } from "@/components/covernote/fromTicket";
import { downloadCoverNotePdf } from "@/components/covernote/downloadPdf";
import { FormAlert } from "@/components/auth/fields";
import { ArrowRightIcon, TicketIcon } from "./icons";
import { EmptyState, PageSkeleton, Panel, StatusBadge, button, formatTZS, statusTone, table } from "./ui";
import { useRoleList } from "./useRoleList";
import { portalRoutes, vehicleHref, type PortalRole } from "./portalRoutes";
import { insurerName, operatorName } from "./TicketsTable";
import { normalizePlate } from "./vehicleActivity";

/* A single insured ticket: its details, journey, passengers and printable cover note. */

const titleCase = (s?: string | null) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase().replace(/_/g, " ") : "—");
const dateTime = (v?: string | null) =>
    v ? new Date(v).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#003459]">
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            {children}
        </Link>
    );
}

export default function TicketDetailPage({ id, role }: { id: string; role: PortalRole }) {
    const routes = portalRoutes[role];
    const tickets = useRoleList(routes.tickets.api, role);
    const vehicles = useRoleList(routes.vehicles?.api ?? "", role);
    const noteRef = useRef<HTMLDivElement>(null);
    const [saving, setSaving] = useState(false);

    const ticket = useMemo(
        () => tickets.items.find((t: any) => String(t.id) === id || t.tiraNumber === id || t.bookingRefId === id),
        [tickets.items, id]
    );

    if (tickets.loading || vehicles.loading) return <PageSkeleton stats={0} rows={8} />;

    const back = <BackLink href={routes.tickets.base}>Back to tickets</BackLink>;

    if (!ticket) {
        return (
            <div className="space-y-6">
                {back}
                {tickets.error && <FormAlert tone="error">{tickets.error}</FormAlert>}
                <div className="rounded-lg border border-slate-200 bg-white">
                    <EmptyState icon={TicketIcon} title="Ticket not found" description="It may have been removed, or it belongs to a different account." />
                </div>
            </div>
        );
    }

    const data = coverNoteFromTicket(ticket);
    const status = statusTone(ticket.bookingStatus ?? ticket.status);
    const payment = statusTone(ticket.paymentStatus);
    const vehicleFor = (plate?: string) => {
        const p = normalizePlate(plate || "");
        const v = p && vehicles.items.find((x: any) => normalizePlate(x.vehicleRegistrationNumber || "") === p);
        return v ? vehicleHref(role, v) : null;
    };

    const savePdf = async () => {
        if (!noteRef.current) return;
        setSaving(true);
        try {
            await downloadCoverNotePdf(noteRef.current, `cover-note-${data.coverNoteNo}.pdf`);
        } catch (e) {
            console.error(e);
            toast.error("The PDF could not be created. Use Print and choose Save as PDF instead.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between print:hidden">
                <div>
                    {back}
                    <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#00171F]">
                        Ticket <span className="font-mono text-xl">{ticket.bookingRefId}</span>
                    </h1>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                        Cover note <span className="font-mono">{data.coverNoteNo}</span>
                        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => window.print()} className={button.secondary}>
                        <Printer className="h-4 w-4" />
                        Print cover note
                    </button>
                    <button onClick={savePdf} disabled={saving} className={button.primary}>
                        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                        Download PDF
                    </button>
                </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[22rem_1fr]">
                <div className="space-y-6 print:hidden">
                    <Panel title="Summary">
                        <dl className="space-y-3 text-sm">
                            {[
                                ["Operator", operatorName(ticket)],
                                ["Insurer", insurerName(ticket)],
                                ["Issued", dateTime(ticket.ticketIssuedAt || ticket.issuedAt || ticket.createdAt)],
                                ["Ticket type", titleCase(ticket.ticketType)],
                                ["Ticket price", formatTZS(ticket.ticketPrice)],
                                ["Premium", formatTZS(ticket.insuranceAmount)],
                            ].map(([k, v]) => (
                                <div key={k} className="flex justify-between gap-4">
                                    <dt className="text-slate-500">{k}</dt>
                                    <dd className="text-right font-medium text-[#00171F]">{v}</dd>
                                </div>
                            ))}
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Payment</dt>
                                <dd>
                                    <StatusBadge tone={payment.tone}>{payment.label}</StatusBadge>
                                    {ticket.paymentMethod && <span className="ml-2 text-slate-500">{titleCase(ticket.paymentMethod)}</span>}
                                </dd>
                            </div>
                        </dl>
                    </Panel>

                    {ticket.journeys?.length > 0 && (
                        <Panel title={ticket.journeys.length === 1 ? "Journey" : `Journeys (${ticket.journeys.length})`} bodyClassName="p-0">
                            <ul className="divide-y divide-slate-100">
                                {ticket.journeys.map((j: any, i: number) => {
                                    const href = vehicleFor(j.busPlateNumber);
                                    return (
                                        <li key={j.id ?? i} className="space-y-1 px-5 py-4 text-sm">
                                            <p className="flex flex-wrap items-center gap-x-2 font-medium text-[#00171F]">
                                                {j.origin} <ArrowRightIcon className="h-3.5 w-3.5 text-slate-400" /> {j.destination}
                                            </p>
                                            <p className="text-slate-500">Departs {dateTime(j.departureTime)}</p>
                                            {j.arrivalTime && <p className="text-slate-500">Arrives {dateTime(j.arrivalTime)}</p>}
                                            <p className="text-slate-500">
                                                Vehicle{" "}
                                                {href ? (
                                                    <Link href={href} className="font-mono font-medium text-[#007EA7] hover:underline">
                                                        {j.busPlateNumber}
                                                    </Link>
                                                ) : (
                                                    <span className="font-mono text-[#00171F]">{j.busPlateNumber || "—"}</span>
                                                )}
                                                {j.classOfService ? ` · ${titleCase(j.classOfService)}` : ""}
                                            </p>
                                        </li>
                                    );
                                })}
                            </ul>
                        </Panel>
                    )}
                </div>

                <div className="min-w-0 space-y-6">
                    {ticket.passengers?.length > 0 && (
                        <Panel title={`Passengers (${ticket.passengers.length})`} bodyClassName="p-0" className="print:hidden">
                            <div className={table.wrapper}>
                                <table className={table.table}>
                                    <thead className={table.head}>
                                        <tr>
                                            <th className={table.th}>Name</th>
                                            <th className={table.th}>Seat</th>
                                            <th className={table.th}>ID</th>
                                            <th className={table.th}>Phone</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ticket.passengers.map((p: any, i: number) => (
                                            <tr key={p.id ?? i} className={table.row}>
                                                <td className={table.td}>
                                                    <span className="block font-medium text-[#00171F]">{p.fullName}</span>
                                                    <span className="block text-xs text-slate-500">
                                                        {[titleCase(p.gender), p.nationality].filter((x) => x && x !== "—").join(" · ")}
                                                    </span>
                                                </td>
                                                <td className={`${table.td} font-mono text-xs`}>{p.seatNumber || "—"}</td>
                                                <td className={table.td}>
                                                    <span className="block">{p.idNumber || "—"}</span>
                                                    {p.idType && <span className="block text-xs text-slate-500">{titleCase(p.idType)}</span>}
                                                </td>
                                                <td className={table.td}>
                                                    <span className="block">{p.mobilePhone || "—"}</span>
                                                    {p.emergencyContact && <span className="block text-xs text-slate-500">Emergency: {p.emergencyContact}</span>}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Panel>
                    )}

                    <section>
                        <h2 className="mb-3 text-sm font-semibold text-[#00171F] print:hidden">Cover note</h2>
                        <div ref={noteRef} className="bg-white p-1">
                            <CoverNote data={data} size="full" className="print:border-0" />
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
