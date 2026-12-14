"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import SampleCoverNote from "./SampleCoverNote";
import Link from "./Link";
import { features } from "@/lib/site";


export default function Hero() {
    const router = useRouter();
    const [ticketQuery, setTicketQuery] = useState("");

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const query = ticketQuery.trim();
        if (!query) return;
        router.push(`/check-ticket?query=${encodeURIComponent(query)}`);
    };

    return (
        <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden border-b border-slate-200 bg-white">
            {/* Grid mesh, faded towards the edges */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(0,52,89,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,52,89,0.07)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_90%_65%_at_50%_0%,#000_35%,transparent_100%)]"
            />
            <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-16 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
                <div>
                    <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#00171F] sm:text-5xl">
                        Insurance cover on every passenger ticket.
                    </h1>
                    <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                        NPIP links transport operators, ticketing systems and licensed insurers.
                        Each ticket sold by a registered operator is issued with a TIRA cover note,
                        with no separate purchase for the passenger.
                    </p>

                    {features.ticketVerification ? (
                    <form onSubmit={handleSearch} className="mt-10 max-w-xl">
                            <label htmlFor="ticket-query" className="block text-sm font-medium text-[#00171F]">
                                Check a ticket&apos;s cover
                            </label>
                            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        id="ticket-query"
                                        type="text"
                                        required
                                        value={ticketQuery}
                                        onChange={(e) => setTicketQuery(e.target.value)}
                                        placeholder="Ticket or cover note number"
                                        className="h-11 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#00171F] placeholder:text-slate-400 focus:border-[#007EA7] focus:outline-none focus:ring-2 focus:ring-[#007EA7]/20"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="h-11 rounded-md bg-[#007EA7] px-5 text-sm font-medium text-white transition-colors hover:bg-[#006a8c]"
                                >
                                    Verify
                                </button>
                            </div>
                            <p className="mt-2 text-sm text-slate-500">
                                The number is printed on your ticket or booking confirmation.
                            </p>
                        </form>
                    ) : (
                        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                            <Link
                                href="/#how-it-works"
                                prefetch={false}
                                className="inline-flex h-11 items-center justify-center rounded-md bg-[#003459] px-5 text-sm font-medium text-white transition-colors hover:bg-[#00284a]"
                            >
                                See how it works
                            </Link>
                            <Link
                                href="/contact?topic=operator"
                                prefetch={false}
                                className="inline-flex h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-5 text-sm font-medium text-[#003459] transition-colors hover:bg-slate-50"
                            >
                                Register as an operator
                            </Link>
                        </div>
                    )}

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

                <SampleCoverNote />
            </div>
        </section>
    );
}
