"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
    Search,
    ShieldAlert,
    ShieldCheck,
    ArrowLeft,
    Loader2,
    Bus,
    MapPin,
    Calendar,
    Check,
    Receipt,
    Building2,
    Download,
    User,
    Globe,
    Compass,
    ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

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

function CheckTicketContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlQuery = searchParams.get("query") || "";

    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [result, setResult] = useState<{ insured: boolean; ticket?: VerifiedTicket; error?: string } | null>(null);

    useEffect(() => {
        if (urlQuery) {
            setQuery(urlQuery);
            triggerVerification(urlQuery);
        }
    }, [urlQuery]);

    const triggerVerification = async (searchVal: string) => {
        setLoading(true);
        setSearched(true);
        setResult(null);

        try {
            const res = await fetch(`/api/tickets/verify?query=${encodeURIComponent(searchVal.trim())}`);
            if (res.ok) {
                const data = await res.json();
                setResult(data);
                if (data.insured) {
                    toast.success("Ticket Verification Succeeded!", {
                        description: "This ticket has active passenger travel insurance cover.",
                        duration: 4000
                    });
                } else {
                    toast.error("Uninsured Reference", {
                        description: "No active coverage found for the provided reference.",
                        duration: 4000
                    });
                }
            } else {
                setResult({ insured: false, error: "Verification system is currently undergoing maintenance. Please try again." });
            }
        } catch (error) {
            setResult({ insured: false, error: "Failed to connect to verification server." });
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;
        router.push(`/check-ticket?query=${encodeURIComponent(query.trim())}`);
    };

    const handlePrint = () => {
        if (typeof window !== "undefined") {
            window.print();
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#007EA7]/2 to-white font-sans pb-16 relative overflow-hidden text-[#00171F]">
            {/* Mesh backdrop and glowing ambient overlays */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#003459_1px,transparent_1px),linear-gradient(to_bottom,#003459_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.02] pointer-events-none" />
            <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-[#007EA7]/4 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[20%] right-[-5%] w-[550px] h-[550px] bg-[#003459]/4 rounded-full blur-[130px] pointer-events-none" />

            {/* Header / Navbar */}
            <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-[#003459]/10 py-4 shadow-sm print:hidden">
                <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => router.push("/")}
                            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-slate-50 border border-[#003459]/10 bg-white cursor-pointer transition-all active:scale-95 text-[#003459]"
                        >
                            <ArrowLeft className="w-4.5 h-4.5" />
                        </button>
                        <div className="flex flex-col">
                            <span className="text-lg font-black tracking-tight text-[#00171F] leading-none">NPIP</span>
                            <span className="text-[8px] font-black text-[#007EA7] tracking-wider uppercase mt-0.5 leading-none">National Passenger Insurance Portal</span>
                        </div>
                    </div>
                    <Link
                        href="/login"
                        className="px-4 py-2 border border-[#003459]/20 hover:bg-[#003459]/5 text-[#003459] rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                        Sign In
                    </Link>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-6 mt-12 relative z-10">
                {/* Intro titles */}
                <div className="text-center mb-8 print:hidden">
                    <h1 className="text-3xl sm:text-4xl font-black text-[#00171F] tracking-tight leading-tight">
                        Verify Ticket Insurance Cover
                    </h1>
                    <p className="text-sm font-semibold text-[#003459]/70 max-w-lg mx-auto mt-2.5">
                        Enter your TIRA Cover Note number or Travel Ticket Booking Reference to check if your trip is fully secured and insured.
                    </p>
                </div>

                {/* Verification Search Card */}
                <div className="bg-white border border-[#003459]/10 rounded-3xl shadow-[0_8px_30px_rgba(0,23,31,0.015)] p-6 sm:p-8 mb-8 print:hidden">
                    <form onSubmit={handleVerify} className="space-y-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#003459]/40" />
                            <input
                                type="text"
                                required
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="e.g. TIRA-1002003004 or HT-2026-MOCK"
                                className="w-full pl-12 pr-32 py-4 bg-white border border-[#003459]/15 rounded-2xl text-sm font-semibold text-[#00171F] placeholder:text-[#003459]/40 focus:outline-none focus:ring-2 focus:ring-[#007EA7]/20 focus:border-[#007EA7] transition-all shadow-sm"
                            />
                            <button
                                type="submit"
                                disabled={loading || !query.trim()}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-6 py-2.5 bg-gradient-to-r from-[#003459] to-[#007EA7] hover:opacity-95 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow disabled:opacity-50 flex items-center gap-1.5 cursor-pointer active:scale-95"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Checking...
                                    </>
                                ) : (
                                    <>
                                        Verify Cover
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Loading scanning animation screen */}
                {loading && (
                    <div className="bg-white border border-[#003459]/10 rounded-3xl p-12 text-center shadow-[0_8px_30px_rgba(0,23,31,0.015)] relative overflow-hidden print:hidden">
                        {/* Scanning line animation */}
                        <div className="absolute inset-x-0 h-0.5 bg-[#007EA7]/30 top-0 animate-[scanLine_2s_ease-in-out_infinite]" />
                        <Loader2 className="w-10 h-10 text-[#007EA7] animate-spin mx-auto mb-4" />
                        <h3 className="text-sm font-black text-[#00171F] uppercase tracking-widest">Querying TIRA Database</h3>
                        <p className="text-xs text-[#003459]/75 font-semibold mt-1">Checking underwriting status and regulatory registries...</p>
                        <style dangerouslySetInnerHTML={{__html: `
                            @keyframes scanLine {
                                0% { top: 0%; opacity: 0; }
                                10% { opacity: 1; }
                                90% { opacity: 1; }
                                100% { top: 100%; opacity: 0; }
                            }
                        `}} />
                    </div>
                )}

                {/* Results Screen */}
                {searched && !loading && result && (
                    <div className="space-y-6">
                        {result.insured && result.ticket ? (
                            /* SUCCESS CARD */
                            <div className="bg-white border border-[#003459]/10 rounded-[32px] shadow-[0_8px_30px_rgba(0,23,31,0.015)] overflow-hidden hover:shadow-2xl transition-all duration-300">
                                {/* Seal Header */}
                                <div className="bg-slate-50 px-6 py-4 flex items-center justify-between text-[#00171F] border-b border-[#003459]/10">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                                        <div className="text-[10px] font-black tracking-widest uppercase text-[#003459]/80">
                                            NPIP Insurance Verification
                                        </div>
                                    </div>
                                    <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-250 text-emerald-700 rounded-lg text-[9px] font-black uppercase tracking-wider">
                                        Active Coverage
                                    </span>
                                </div>

                                <div className="p-6 sm:p-8 space-y-6">
                                    {/* Verification Status Title */}
                                    <div className="text-center pb-4 border-b border-[#003459]/10">
                                        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3 border border-emerald-200">
                                            <Check className="w-6 h-6 stroke-[3]" />
                                        </div>
                                        <h2 className="text-lg font-black text-[#00171F] uppercase tracking-wide">
                                            Insurance Cover Note Verified
                                        </h2>
                                        <p className="text-xs text-[#003459]/70 font-medium mt-0.5">
                                            This ticket has been officially registered and verified by the Tanzania Insurance Regulatory Authority (TIRA)
                                        </p>
                                    </div>

                                    {/* Meta grid */}
                                    <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-[#003459]">
                                        <div className="bg-[#007EA7]/2 border border-[#003459]/10 p-3.5 rounded-2xl">
                                            <span className="text-[9px] font-black text-[#003459]/60 uppercase block">TIRA Reference Number</span>
                                            <span className="font-mono font-bold text-[#00171F] mt-1 block select-all">{result.ticket.tiraNumber}</span>
                                        </div>
                                        <div className="bg-[#007EA7]/2 border border-[#003459]/10 p-3.5 rounded-2xl">
                                            <span className="text-[9px] font-black text-[#003459]/60 uppercase block">Booking Reference ID</span>
                                            <span className="font-mono font-bold text-[#00171F] mt-1 block select-all">{result.ticket.bookingRefId}</span>
                                        </div>
                                    </div>

                                    {/* Journey details */}
                                    <div className="border border-[#003459]/10 rounded-2xl p-5 space-y-4">
                                        <h3 className="text-xs font-extrabold text-[#00171F] uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#003459]/10">
                                            <Globe className="w-4 h-4 text-[#007EA7]" />
                                            Journey Details
                                        </h3>
                                        
                                        {result.ticket.journeys.map((j, idx) => (
                                            <div key={idx} className="space-y-4">
                                                {/* Origin -> Destination Route map */}
                                                <div className="flex items-center justify-between bg-[#007EA7]/2 border border-[#003459]/10 rounded-xl p-3.5">
                                                    <div className="min-w-0">
                                                        <span className="text-[8px] font-black text-[#003459]/60 uppercase">From</span>
                                                        <p className="text-xs font-bold text-[#00171F] truncate">{j.origin}</p>
                                                    </div>
                                                    <div className="flex-1 flex items-center justify-center px-4">
                                                        <div className="w-full flex items-center justify-between relative">
                                                            <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#003459]/20 -translate-y-1/2" />
                                                            <MapPin className="w-3.5 h-3.5 text-[#003459]/50 relative z-10 bg-white px-0.5 rounded-full" />
                                                            <ArrowRight className="w-3 h-3 text-[#007EA7] relative z-10 bg-white px-0.5 rounded-full" />
                                                            <MapPin className="w-3.5 h-3.5 text-[#003459]/50 relative z-10 bg-white px-0.5 rounded-full" />
                                                        </div>
                                                    </div>
                                                    <div className="min-w-0 text-right">
                                                        <span className="text-[8px] font-black text-[#003459]/60 uppercase">To</span>
                                                        <p className="text-xs font-bold text-[#00171F] truncate">{j.destination}</p>
                                                    </div>
                                                </div>

                                                {/* Vehicle & Date */}
                                                <div className="grid grid-cols-2 gap-4 text-xs">
                                                    <div className="flex items-start gap-2.5">
                                                        <Bus className="w-4.5 h-4.5 text-[#003459]/50 flex-shrink-0" />
                                                        <div>
                                                            <span className="text-[9px] font-black text-[#003459]/60 uppercase">Vehicle (Plate No)</span>
                                                            <p className="font-extrabold text-[#00171F] mt-0.5">{j.busPlateNumber}</p>
                                                            <p className="text-[10px] text-[#003459]/80 font-bold mt-0.5">{j.classOfService}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-start gap-2.5">
                                                        <Calendar className="w-4.5 h-4.5 text-[#003459]/50 flex-shrink-0" />
                                                        <div>
                                                            <span className="text-[9px] font-black text-[#003459]/60 uppercase">Departure Time</span>
                                                            <p className="font-extrabold text-[#00171F] mt-0.5">
                                                                {new Date(j.departureTime).toLocaleDateString("en-GB", {
                                                                    day: "numeric", month: "short", year: "numeric"
                                                                })}
                                                            </p>
                                                            <p className="text-[10px] text-[#003459]/80 font-bold mt-0.5">
                                                                {new Date(j.departureTime).toLocaleTimeString("en-GB", {
                                                                    hour: "2-digit", minute: "2-digit"
                                                                })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Passengers detail list */}
                                    <div className="border border-[#003459]/10 rounded-2xl p-5 space-y-4">
                                        <h3 className="text-xs font-extrabold text-[#00171F] uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#003459]/10">
                                            <User className="w-4 h-4 text-[#007EA7]" />
                                            Covered Passengers
                                        </h3>
                                        
                                        <div className="divide-y divide-[#003459]/10">
                                            {result.ticket.passengers.map((p, idx) => (
                                                <div key={idx} className="flex justify-between items-center py-2.5 text-xs">
                                                    <div>
                                                        <span className="font-extrabold text-[#00171F] block">{p.fullName}</span>
                                                        <span className="text-[10px] text-[#003459]/80 font-bold">Nationality: {p.nationality} &bull; Gender: {p.gender}</span>
                                                    </div>
                                                    <span className="px-2.5 py-0.5 bg-[#007EA7]/15 text-[#003459] font-bold rounded text-[10px] border border-[#007EA7]/20">
                                                        Seat {p.seatNumber}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Insurance & Financial Stamp details */}
                                    <div className="border border-[#003459]/10 rounded-2xl p-5 space-y-4">
                                        <h3 className="text-xs font-extrabold text-[#00171F] uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#003459]/10">
                                            <Building2 className="w-4 h-4 text-[#007EA7]" />
                                            Underwriting Summary
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                            <div className="space-y-3">
                                                <div>
                                                    <span className="text-[9px] font-black text-[#003459]/60 uppercase block">Licensed Carrier</span>
                                                    <span className="font-extrabold text-[#00171F] block mt-0.5">{result.ticket.transporterName}</span>
                                                </div>
                                                <div>
                                                    <span className="text-[9px] font-black text-[#003459]/60 uppercase block">Cover Underwriter</span>
                                                    <span className="font-extrabold text-[#00171F] block mt-0.5">{result.ticket.insurerName}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-3 md:text-right">
                                                <div>
                                                    <span className="text-[9px] font-black text-[#003459]/60 uppercase block">Active Benefit Coverage</span>
                                                    <span className="text-sm font-black text-[#007EA7] block mt-0.5">TZS 10,000,000 Max Liability</span>
                                                </div>
                                                <div>
                                                    <span className="text-[9px] font-black text-[#003459]/60 uppercase block">Insurance Premium Status</span>
                                                    <span className="inline-flex px-2 py-0.5 bg-emerald-50 border border-emerald-250 text-emerald-700 font-bold rounded-md uppercase tracking-wider mt-0.5 text-[9px]">
                                                        {result.ticket.paymentStatus || "PAID"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Download Verification Document Actions */}
                                    <div className="pt-4 flex gap-3 print:hidden">
                                        <button
                                            onClick={handlePrint}
                                            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-[#003459] to-[#007EA7] hover:opacity-95 text-white text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-sm hover:shadow-md active:scale-95"
                                        >
                                            <Download className="w-4 h-4" />
                                            Print Verification
                                        </button>
                                        <button
                                            onClick={() => {
                                                setQuery("");
                                                setSearched(false);
                                                setResult(null);
                                            }}
                                            className="px-5 py-3 bg-white hover:bg-slate-50 text-[#003459] text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all cursor-pointer border border-[#003459]/20"
                                        >
                                            Verify Another
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* ERROR / NOT INSURED CARD */
                            <div className="bg-white border border-rose-500/20 rounded-[32px] shadow-[0_8px_30px_rgba(0,23,31,0.015)] p-8 text-center space-y-6 print:hidden">
                                <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
                                    <ShieldAlert className="w-8 h-8" />
                                </div>
                                <div className="max-w-md mx-auto">
                                    <h2 className="text-lg font-black text-[#00171F] uppercase tracking-wide">
                                        Ticket Coverage Not Found
                                    </h2>
                                    <p className="text-xs text-[#003459]/75 font-semibold mt-2.5 leading-relaxed">
                                        The ticket reference <code className="px-1.5 py-0.5 bg-[#00171F]/5 text-[#00171F] rounded font-mono font-bold text-xs border border-[#003459]/10">{query}</code> does not have an active passenger travel insurance cover registered under NPIP.
                                    </p>
                                    <div className="bg-rose-50/50 border border-rose-200/50 text-rose-900 rounded-2xl p-4.5 text-xs text-left leading-relaxed mt-6 space-y-2">
                                        <p className="font-bold text-rose-900">Important Notice:</p>
                                        <p className="text-[#003459]/80 font-medium">• Under Section 136 of the Insurance Act, all public service transporters must bind ticket insurance for passenger safety.</p>
                                        <p className="text-[#003459]/80 font-medium">• Please double check the reference code entered.</p>
                                        <p className="text-[#003459]/80 font-medium">• If the reference is correct and this persists, contact your transport operator office immediately.</p>
                                    </div>
                                </div>
                                
                                <div className="flex gap-3 justify-center pt-2">
                                    <button
                                        onClick={() => {
                                            setQuery("");
                                            setSearched(false);
                                            setResult(null);
                                        }}
                                        className="px-6 py-3 bg-gradient-to-r from-[#003459] to-[#007EA7] hover:opacity-95 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                                    >
                                        Try Again
                                    </button>
                                    <Link
                                        href="/contact"
                                        className="px-6 py-3 bg-white hover:bg-slate-50 text-[#003459] text-xs font-bold uppercase tracking-wider rounded-xl border border-[#003459]/20 transition-all"
                                    >
                                        Report Transporter
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}

export default function CheckTicketPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-white flex items-center justify-center font-sans font-black text-[#007EA7]">
                Loading NPIP Verification...
            </div>
        }>
            <CheckTicketContent />
        </Suspense>
    );
}
