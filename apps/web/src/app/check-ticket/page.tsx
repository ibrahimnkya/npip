"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import Link from "@/components/landing/Link";
import { CheckCircle2, HeartPulse, LifeBuoy, Loader2, Printer, ReceiptText, Search, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import CoverNote from "@/components/covernote/CoverNote";

interface VerifiedTicket {
    id: string;
    tiraNumber: string;
    bookingRefId: string;
    ticketIssuedAt: string;
    ticketPrice: number;
    insuranceAmount: number;
    paymentStatus: string;
    transporterName: string;
    insurerName: string;
    passengers: {
        fullName: string;
        seatNumber: string;
        gender: string;
        nationality: string;
    }[];
    journeys: {
        origin: string;
        destination: string;
        departureTime: string;
        arrivalTime: string;
        busPlateNumber: string;
        classOfService: string;
    }[];
}

type VerifyResult = { insured: boolean; ticket?: VerifiedTicket; error?: string };

const helpPanels = [
    {
        icon: ReceiptText,
        title: "Where to find your number",
        body: "It is printed on your ticket and included in the SMS or email booking confirmation from your transport operator.",
    },
    {
        icon: HeartPulse,
        title: "What your cover includes",
        body: "Medical expenses, accident benefits and passenger liability for the full journey, from boarding to arrival.",
    },
    {
        icon: LifeBuoy,
        title: "If no cover is found",
        body: (
            <>
                Check the number matches your ticket exactly. Newly issued tickets can take a few minutes to appear.
                If it still fails, ask your operator or{" "}
                <Link href="/contact" prefetch={false} className="font-medium text-[#007EA7] hover:text-[#003459]">
                    contact NPIP support
                </Link>
                .
            </>
        ),
    },
];

function ResultSkeleton() {
    return (
        <div aria-busy="true" aria-label="Checking the cover note register" className="overflow-hidden rounded-lg border border-slate-200">
            <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-8">
                <Skeleton className="h-5 w-5 rounded-full bg-slate-200" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-40 bg-slate-200" />
                    <Skeleton className="h-3 w-64 bg-slate-200" />
                </div>
            </div>
            {[6, 3].map((rows, section) => (
                <div key={section} className="border-b border-slate-200 px-5 py-5 last:border-0 sm:px-8">
                    <Skeleton className="h-4 w-28 bg-slate-200" />
                    <div className="mt-3 divide-y divide-slate-100">
                        {Array.from({ length: rows }).map((_, i) => (
                            <div key={i} className="grid gap-2 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                                <Skeleton className="h-4 w-28 bg-slate-100" />
                                <Skeleton className="h-4 w-48 bg-slate-200" />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
            <span className="sr-only">Checking the cover note register</span>
        </div>
    );
}

function PageSkeleton() {
    return (
        <div aria-busy="true" className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div>
                <Skeleton className="h-12 w-72 bg-slate-200" />
                <Skeleton className="mt-6 h-5 w-full max-w-xl bg-slate-100" />
                <Skeleton className="mt-2 h-5 w-4/5 max-w-lg bg-slate-100" />
                <Skeleton className="mt-10 h-4 w-48 bg-slate-200" />
                <Skeleton className="mt-2 h-11 w-full max-w-xl bg-slate-100" />
            </div>
            <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-24 w-full rounded-lg bg-slate-100" />
                ))}
            </div>
        </div>
    );
}

function CheckTicketContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlQuery = searchParams.get("query") || "";

    const [query, setQuery] = useState(urlQuery);
    const [loading, setLoading] = useState(false);
    const [checkedQuery, setCheckedQuery] = useState("");
    const [result, setResult] = useState<VerifyResult | null>(null);

    const verify = useCallback(async (value: string) => {
        setLoading(true);
        setResult(null);
        setCheckedQuery(value);
        try {
            const res = await fetch(`/api/tickets/verify?query=${encodeURIComponent(value)}`);
            if (res.ok) {
                setResult(await res.json());
            } else {
                setResult({ insured: false, error: "The verification service is unavailable. Please try again shortly." });
            }
        } catch {
            setResult({ insured: false, error: "Could not reach the verification service. Check your connection and try again." });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (urlQuery) {
            setQuery(urlQuery);
            verify(urlQuery);
        }
    }, [urlQuery, verify]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const value = query.trim();
        if (!value) return;
        if (value === urlQuery) {
            // Same URL means the effect won't re-run, so check again directly.
            verify(value);
        } else {
            router.push(`/check-ticket?query=${encodeURIComponent(value)}`);
        }
    };

    const reset = () => {
        setQuery("");
        setResult(null);
        setCheckedQuery("");
        router.push("/check-ticket");
    };

    const ticket = result?.insured ? result.ticket : undefined;

    const hasActivity = loading || result !== null;

    return (
        <>
            <section
                className={cn(
                    "relative isolate overflow-hidden border-b border-slate-200 bg-white print:hidden",
                    !hasActivity && "flex min-h-[calc(100svh-4rem)] items-center"
                )}
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(0,52,89,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,52,89,0.07)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_90%_65%_at_50%_0%,#000_35%,transparent_100%)]"
                />
                <div
                    className={cn(
                        "mx-auto grid w-full max-w-6xl gap-12 px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16",
                        hasActivity ? "items-start py-12 lg:py-16" : "items-center py-16 sm:py-20"
                    )}
                >
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Verify a ticket</h1>
                        <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                            Check whether a passenger ticket has valid insurance cover. Enter the cover note
                            number or the ticket number printed on the ticket.
                        </p>

                        <form onSubmit={handleSubmit} className="mt-8 max-w-xl">
                            <label htmlFor="ticket-query" className="block text-sm font-medium">
                                Cover note or ticket number
                            </label>
                            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        id="ticket-query"
                                        type="text"
                                        required
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="e.g. 10426-21520-08112 or 901482163570"
                                        className="h-11 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-[#007EA7] focus:outline-none focus:ring-2 focus:ring-[#007EA7]/20"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading || !query.trim()}
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#007EA7] px-5 text-sm font-medium text-white transition-colors hover:bg-[#006a8c] disabled:opacity-50"
                                >
                                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                                    {loading ? "Checking" : "Verify"}
                                </button>
                            </div>
                        </form>

                        <div className="mt-10 flex max-w-xl flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200 pt-6 text-sm text-slate-600">
                            <span className="flex items-center gap-2.5">
                                <img src="/tira_logo.png" alt="TIRA" className="h-8 w-8 object-contain" />
                                Cover registered with TIRA
                            </span>
                            <span className="hidden h-5 w-px bg-slate-200 sm:block" aria-hidden="true" />
                            <span className="flex items-center gap-2.5">
                                <img src="/regulators/latra.png" alt="LATRA" className="h-6 w-auto object-contain" />
                                For LATRA-licensed operators
                            </span>
                        </div>
                    </div>

                    <aside aria-label="Help with verifying a ticket" className={cn("space-y-4", hasActivity && "hidden lg:block")}>
                        {helpPanels.map(({ icon: Icon, title, body }) => (
                            <div key={title} className="flex gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#007EA7]/10">
                                    <Icon className="h-5 w-5 text-[#007EA7]" aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                    <h2 className="text-sm font-semibold text-[#00171F]">{title}</h2>
                                    <div className="mt-1 text-sm leading-relaxed text-slate-600">{body}</div>
                                </div>
                            </div>
                        ))}
                    </aside>
                </div>
            </section>

            {hasActivity && (
            <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-16 print:max-w-none print:p-0">
            <div aria-live="polite">
                {loading && <ResultSkeleton />}

                {!loading && ticket && (
                    <div>
                        <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-4 print:hidden">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                            <div>
                                <h2 className="font-semibold text-emerald-900">Valid insurance cover</h2>
                                <p className="mt-0.5 text-sm text-emerald-800">
                                    This ticket has a cover note registered with TIRA. The cover note is shown below.
                                </p>
                            </div>
                        </div>

                        <CoverNote
                            size="full"
                            className="mt-6 print:mt-0 print:border-0"
                            data={{
                                coverNoteNo: ticket.tiraNumber,
                                bookingRef: ticket.bookingRefId,
                                issuedAt: ticket.ticketIssuedAt,
                                status: "Valid",
                                operator: ticket.transporterName,
                                insurer: ticket.insurerName,
                                premium: ticket.insuranceAmount,
                                paymentStatus: ticket.paymentStatus,
                                journeys: ticket.journeys.map((j) => ({
                                    origin: j.origin,
                                    destination: j.destination,
                                    departure: j.departureTime,
                                    vehicle: j.busPlateNumber,
                                    classOfService: j.classOfService,
                                })),
                                passengers: ticket.passengers.map((p) => ({
                                    name: p.fullName,
                                    seat: p.seatNumber,
                                    nationality: p.nationality,
                                    gender: p.gender,
                                })),
                            }}
                        />

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row print:hidden">
                            <button
                                onClick={() => window.print()}
                                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#003459] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#00284a]"
                            >
                                <Printer className="h-4 w-4" />
                                Print or save as PDF
                            </button>
                            <button
                                onClick={reset}
                                className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#003459] hover:bg-slate-100"
                            >
                                Check another ticket
                            </button>
                        </div>
                    </div>
                )}

                {!loading && result && !ticket && (
                    <article className="overflow-hidden rounded-lg border border-slate-200">
                        <header className="flex items-start gap-3 border-b border-red-200 bg-red-50 px-5 py-4 sm:px-8">
                            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                            <div className="min-w-0">
                                <h2 className="font-semibold text-red-900">
                                    {result.error ? "Verification unavailable" : "No cover found"}
                                </h2>
                                <p className="mt-0.5 break-words text-sm text-red-800">
                                    {result.error ?? (
                                        <>No active cover is registered for <span className="font-mono">{checkedQuery}</span>.</>
                                    )}
                                </p>
                            </div>
                        </header>
                        {!result.error && (
                            <div className="px-5 py-5 text-sm leading-relaxed text-slate-600 sm:px-8">
                                <p className="font-medium text-[#00171F]">What to do next</p>
                                <ul className="mt-2 list-disc space-y-1 pl-5">
                                    <li>Check that the number matches your ticket exactly.</li>
                                    <li>Recently issued tickets can take a few minutes to appear.</li>
                                    <li>If the number is correct, ask your transport operator or contact NPIP support.</li>
                                </ul>
                                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                                    <button
                                        onClick={reset}
                                        className="rounded-md bg-[#003459] px-4 py-2 text-sm font-medium text-white hover:bg-[#00284a]"
                                    >
                                        Try another number
                                    </button>
                                    <Link
                                        href="/contact"
                                        prefetch={false}
                                        className="rounded-md border border-slate-300 px-4 py-2 text-center text-sm font-medium text-[#003459] hover:bg-slate-100"
                                    >
                                        Contact support
                                    </Link>
                                </div>
                            </div>
                        )}
                    </article>
                )}
            </div>
        </main>
            )}
        </>
    );
}

export default function CheckTicketPage() {
    return (
        <div className="min-h-screen bg-white text-[#00171F]">
            <div className="print:hidden">
                <Navbar />
            </div>
            <Suspense fallback={<PageSkeleton />}>
                <CheckTicketContent />
            </Suspense>
            <div className="print:hidden">
                <Footer />
            </div>
        </div>
    );
}
