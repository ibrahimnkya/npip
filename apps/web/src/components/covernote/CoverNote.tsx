"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { cn } from "@/lib/utils";
import { features } from "@/lib/site";

/*
 * Passenger travel cover note, laid out like a printed insurer cover note:
 * letterhead, title bar, boxed references, bordered detail tables, schedule of
 * benefits and, while ticket verification is on, a QR code linking to it.
 * Used for the homepage sample and for real results on /check-ticket.
 */

export type CoverNoteData = {
    coverNoteNo: string;
    bookingRef: string;
    issuedAt?: string;
    status: "Valid" | "Expired" | "Cancelled";
    operator: string;
    insurer: string;
    premium?: number;
    paymentStatus?: string;
    journeys: { origin: string; destination: string; departure?: string; vehicle?: string; classOfService?: string }[];
    passengers: { name: string; seat?: string; nationality?: string; gender?: string }[];
};

const benefits = ["Accidental death and permanent disablement", "Medical expenses", "Passenger liability"];

const fmtDate = (v?: string) => (v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
const fmtDateTime = (v?: string) =>
    v ? new Date(v).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
const titleCase = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "");

export default function CoverNote({
    data,
    sample = false,
    size = "compact",
    className,
}: {
    data: CoverNoteData;
    sample?: boolean;
    size?: "compact" | "full";
    className?: string;
}) {
    const full = size === "full";
    const [qrSvg, setQrSvg] = useState("");

    useEffect(() => {
        if (!features.ticketVerification) return;
        const target = sample
            ? `${window.location.origin}/check-ticket`
            : `${window.location.origin}/check-ticket?query=${encodeURIComponent(data.coverNoteNo)}`;
        QRCode.toString(target, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#00171F", light: "#ffffff" } })
            .then(setQrSvg)
            .catch(() => setQrSvg(""));
    }, [sample, data.coverNoteNo]);

    // Size-dependent classes
    const label = full ? "text-[10px] sm:text-[11px]" : "text-[9px]";
    const cell = cn("border border-slate-300 align-top", full ? "px-2 py-1.5 sm:px-2.5" : "px-1.5 py-1");
    const head = cn("bg-slate-100 text-left font-bold uppercase", label);
    const statusColor = data.status === "Valid" ? "text-emerald-700" : "text-red-700";

    return (
        <div
            className={cn(
                "relative overflow-hidden rounded-sm border border-slate-300 bg-white leading-snug text-[#00171F]",
                full ? "text-xs sm:text-[13px]" : "text-[11px]",
                "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,23,31,0.18)] print:shadow-none",
                className
            )}
        >
            {sample && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 -rotate-[28deg] select-none whitespace-nowrap text-6xl font-bold tracking-[0.2em] text-slate-400/20 sm:text-7xl"
                >
                    SAMPLE
                </span>
            )}

            <div className={full ? "p-4 sm:p-7" : "p-3 sm:p-4"}>
                {/* Letterhead */}
                <div className={cn("flex items-center justify-between gap-3 border-b border-slate-300", full ? "pb-4" : "pb-3")}>
                    <div className="flex min-w-0 items-center gap-2.5">
                        <img src="/logo.svg" alt="" className={cn("shrink-0 object-contain", full ? "h-10 w-10" : "h-7 w-7")} />
                        <div className="min-w-0 leading-tight">
                            <p className={cn("font-bold", full ? "text-base" : "text-sm")}>NPIP</p>
                            <p className={cn("truncate text-slate-500", full ? "text-xs" : "text-[10px]")}>National Passenger Insurance Portal</p>
                        </div>
                    </div>
                    <img src="/tira_logo.png" alt="TIRA" className={cn("shrink-0 object-contain", full ? "h-11 w-11" : "h-8 w-8")} />
                </div>

                {/* Title bar */}
                <div
                    className={cn(
                        "border border-slate-400 bg-slate-100 text-center font-bold uppercase tracking-wide",
                        full ? "mt-4 py-2 text-sm" : "mt-3 py-1.5 text-xs"
                    )}
                >
                    Passenger travel cover note
                </div>

                {/* Reference boxes */}
                <div className={cn("grid grid-cols-2", full ? "mt-3 gap-3" : "mt-2 gap-2")}>
                    {[
                        { label: "Cover note no.", value: data.coverNoteNo },
                        { label: "Ticket no.", value: data.bookingRef },
                    ].map((ref) => (
                        <div key={ref.label} className="min-w-0">
                            <p className={cn("font-bold uppercase", full ? "text-[11px]" : "text-[10px]")}>{ref.label}</p>
                            <p className={cn("mt-0.5 truncate border border-slate-400 text-center font-mono font-semibold", full ? "px-2 py-1.5 text-[13px] sm:text-sm" : "px-1.5 py-1 text-[11px]")}>
                                {ref.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Parties and journey */}
                <table className={cn("w-full table-fixed border-collapse", full ? "mt-3" : "mt-2")}>
                    <tbody>
                        <tr>
                            <td className={cell}>
                                <span className={cn("block font-bold uppercase text-slate-500", label)}>Transport operator</span>
                                <span className="font-medium">{data.operator}</span>
                            </td>
                            <td className={cell}>
                                <span className={cn("block font-bold uppercase text-slate-500", label)}>Insurer</span>
                                <span className="font-medium">{data.insurer}</span>
                            </td>
                        </tr>
                        {data.journeys.map((j, i) => (
                            <JourneyRows key={i} j={j} cell={cell} label={label} numbered={data.journeys.length > 1 ? i + 1 : undefined} />
                        ))}
                    </tbody>
                </table>

                {/* Insured passengers */}
                <p className={cn("text-center font-bold uppercase tracking-wide", full ? "mt-4 text-[11px]" : "mt-3 text-[10px]")}>
                    Insured {data.passengers.length === 1 ? "passenger" : `passengers (${data.passengers.length})`}
                </p>
                <table className="mt-1 w-full border-collapse">
                    <thead>
                        <tr className={head}>
                            <th className={cn(cell, "w-8 text-center")}>No.</th>
                            <th className={cell}>Name</th>
                            <th className={cn(cell, full ? "w-16 text-center" : "w-12 text-center")}>Seat</th>
                            {full && <th className={cn(cell, "hidden sm:table-cell")}>Nationality</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {data.passengers.map((p, i) => (
                            <tr key={i}>
                                <td className={cn(cell, "text-center")}>{i + 1}</td>
                                <td className={cell}>
                                    <span className="font-medium">{p.name}</span>
                                    {full && p.gender && <span className="text-slate-500"> · {titleCase(p.gender)}</span>}
                                    {full && p.nationality && <span className="block text-slate-500 sm:hidden">{p.nationality}</span>}
                                </td>
                                <td className={cn(cell, "text-center font-mono")}>{p.seat || "—"}</td>
                                {full && <td className={cn(cell, "hidden sm:table-cell")}>{p.nationality || "—"}</td>}
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Schedule of benefits */}
                <p className={cn("text-center font-bold uppercase tracking-wide", full ? "mt-4 text-[11px]" : "mt-3 text-[10px]")}>
                    Schedule of benefits
                </p>
                <table className="mt-1 w-full border-collapse">
                    <thead>
                        <tr className={head}>
                            <th className={cn(cell, "w-8 text-center")}>No.</th>
                            <th className={cell}>Benefit</th>
                            <th className={cn(cell, full ? "w-24 text-center" : "w-16 text-center")}>Cover</th>
                        </tr>
                    </thead>
                    <tbody>
                        {benefits.map((benefit, i) => (
                            <tr key={benefit}>
                                <td className={cn(cell, "text-center")}>{i + 1}</td>
                                <td className={cell}>{benefit}</td>
                                <td className={cn(cell, "text-center", statusColor)}>{data.status === "Valid" ? "Covered" : "—"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Validation footer */}
                <div className={cn("flex items-stretch border-t border-slate-300", full ? "mt-4 gap-4 pt-4" : "mt-3 gap-3 pt-3")}>
                    {features.ticketVerification && (
                    <div className="flex shrink-0 flex-col items-center gap-1">
                            <div
                                className={cn("border border-slate-300 p-1 [&>svg]:h-full [&>svg]:w-full", full ? "h-24 w-24" : "h-14 w-14")}
                                aria-label="QR code linking to this cover note's verification page"
                                role="img"
                                dangerouslySetInnerHTML={{ __html: qrSvg }}
                            />
                            <span className={cn("font-bold uppercase", label)}>Scan to verify</span>
                        </div>
                    )}
                    <dl className={cn("flex min-w-0 flex-1 flex-col", full ? "gap-1.5" : "justify-between")}>
                        <FooterRow label="Date of issue" labelClass={label}>{fmtDate(data.issuedAt)}</FooterRow>
                        {full && data.premium !== undefined && (
                            <FooterRow label="Premium" labelClass={label}>TZS {Math.round(data.premium).toLocaleString("en-US")}</FooterRow>
                        )}
                        {full && data.paymentStatus && (
                            <FooterRow label="Payment" labelClass={label}>{titleCase(data.paymentStatus)}</FooterRow>
                        )}
                        <FooterRow label="Status" labelClass={label}>
                            <span className={cn("font-semibold", statusColor)}>{data.status}</span>
                        </FooterRow>
                        <p className={cn("italic text-slate-500", label, full && "mt-auto")}>Computer-generated document. No signature required.</p>
                    </dl>
                </div>
            </div>
        </div>
    );
}

function JourneyRows({
    j,
    cell,
    label,
    numbered,
}: {
    j: CoverNoteData["journeys"][number];
    cell: string;
    label: string;
    numbered?: number;
}) {
    const L = ({ children }: { children: React.ReactNode }) => (
        <span className={cn("block font-bold uppercase text-slate-500", label)}>{children}</span>
    );
    return (
        <>
            <tr>
                <td className={cell}>
                    <L>Route{numbered ? ` ${numbered}` : ""}</L>
                    <span className="font-medium">
                        {j.origin} → {j.destination}
                    </span>
                </td>
                <td className={cell}>
                    <L>Departure</L>
                    <span className="font-medium">{fmtDateTime(j.departure)}</span>
                </td>
            </tr>
            <tr>
                <td className={cell}>
                    <L>Vehicle reg.</L>
                    <span className="font-mono font-medium">{j.vehicle || "—"}</span>
                </td>
                <td className={cell}>
                    <L>Class of service</L>
                    <span className="font-medium">{titleCase(j.classOfService) || "—"}</span>
                </td>
            </tr>
        </>
    );
}

function FooterRow({ label, labelClass, children }: { label: string; labelClass: string; children: React.ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-2">
            <dt className={cn("font-bold uppercase text-slate-500", labelClass)}>{label}</dt>
            <dd className="text-right font-medium">{children}</dd>
        </div>
    );
}
