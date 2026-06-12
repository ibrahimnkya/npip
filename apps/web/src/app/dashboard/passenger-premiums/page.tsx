"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
    Ticket,
    Search,
    Loader2,
    Calendar,
    ChevronRight,
    Users,
    MapPin,
    ArrowRight,
    X,
    Eye,
    CreditCard,
    Shield
} from "lucide-react";
import { toast } from "sonner";

export default function InsurerPassengerPremiumsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTicket, setSelectedTicket] = useState<any | null>(null);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (session && session.user?.role === "INSURER") {
            fetchPremiums();
        }
    }, [session]);

    const fetchPremiums = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/insurer/passenger-premiums");
            if (res.ok) {
                const data = await res.json();
                setTickets(data);
            }
        } catch (error) {
            console.error("Failed to fetch insurer premiums:", error);
            toast.error("Failed to load passenger premiums");
        } finally {
            setLoading(false);
        }
    };

    const totalPremium = useMemo(() => {
        return tickets.reduce((sum, t) => sum + (t.insuranceAmount || 0), 0);
    }, [tickets]);

    const filteredTickets = tickets.filter(t =>
        t.tiraNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.bookingRefId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.vendor?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (status === "loading" || loading) {
        return (
            <div className="flex items-center justify-center min-h-[80vh] bg-transparent">
                <div className="text-center">
                    <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="absolute inset-0 border-3 border-[#003459]/10 rounded-full"></div>
                        <div className="absolute inset-0 border-3 border-[#007EA7] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-xs text-[#003459]/60 font-bold uppercase tracking-widest">Accessing Premium Ledgers...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-12 font-sans bg-transparent">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#003459]/10 pb-5">
                <div>
                    <h1 className="text-lg font-bold text-[#00171F] tracking-tight flex items-center gap-2">
                        <Shield className="w-5 h-5 text-[#007EA7]" />
                        Passenger Insurance Premiums
                    </h1>
                    <p className="text-xs font-semibold text-[#003459]/70 mt-1">
                        Track premium payments and cover notes generated for tickets underwritten by your company.
                    </p>
                </div>

                <div className="bg-[#007EA7]/5 border border-[#007EA7]/10 rounded-xl px-4 py-2 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#007EA7]/10 flex items-center justify-center text-[#007EA7]">
                        <CreditCard className="w-4.5 h-4.5" />
                    </div>
                    <div>
                        <span className="block text-[8px] font-bold uppercase text-[#003459] tracking-wider">Total Premium Collected</span>
                        <span className="text-xs font-extrabold text-[#00171F]">TZS {totalPremium.toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Filter bar */}
            <div className="flex items-center bg-white border border-[#003459]/15 rounded-2xl p-3 shadow-[0_8px_30px_rgba(0,23,31,0.015)] max-w-md focus-within:border-[#007EA7] transition-all">
                <Search className="w-4 h-4 text-[#003459]/40 mr-2 flex-shrink-0" />
                <input
                    type="text"
                    placeholder="Search by TIRA number, booking ref, or transport vendor..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs font-semibold text-[#00171F] placeholder-[#003459]/40"
                />
            </div>

            {/* Grid/Table */}
            <div className="bg-white border border-[#003459]/10 rounded-2xl shadow-[0_8px_30px_rgba(0,23,31,0.015)] overflow-hidden">
                {filteredTickets.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#003459]/5 border-b border-[#003459]/10 text-[10px] font-bold uppercase text-[#003459]/70 tracking-wider">
                                    <th className="px-6 py-3.5">TIRA Number</th>
                                    <th className="px-6 py-3.5">Booking Ref</th>
                                    <th className="px-6 py-3.5">Date</th>
                                    <th className="px-6 py-3.5">Transport Operator</th>
                                    <th className="px-6 py-3.5">Passengers</th>
                                    <th className="px-6 py-3.5">Premium</th>
                                    <th className="px-6 py-3.5 text-right">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#003459]/5">
                                {filteredTickets.map((t: any) => (
                                    <tr key={t.id} className="hover:bg-[#007EA7]/5 transition-colors text-xs font-semibold text-[#003459]">
                                        <td className="px-6 py-4 font-mono font-bold text-[#00171F]">{t.tiraNumber}</td>
                                        <td className="px-6 py-4">{t.bookingRefId}</td>
                                        <td className="px-6 py-4 text-[#003459]/75">
                                            {new Date(t.createdAt).toLocaleDateString("en-GB", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric"
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-[#00171F]">{t.companyName || t.vendor?.name}</td>
                                        <td className="px-6 py-4 text-[#003459]/70">
                                            <span className="inline-flex items-center gap-1">
                                                <Users className="w-3.5 h-3.5 text-[#003459]/40" />
                                                {t.passengers.length} pax
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-[#007EA7] font-bold">TZS {t.insuranceAmount?.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => setSelectedTicket(t)}
                                                className="w-8 h-8 rounded-lg border border-[#003459]/15 hover:bg-[#007EA7]/5 flex items-center justify-center text-[#003459] cursor-pointer shadow-sm active:scale-95 transition-all mx-auto"
                                            >
                                                <Eye className="w-4 h-4 text-[#003459]/80" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="py-16 text-center">
                        <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-450">
                            <Ticket className="w-6 h-6 opacity-40" />
                        </div>
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">No premiums active</h3>
                        <p className="text-[11px] text-slate-500 font-semibold max-w-sm mx-auto">
                            No passenger insurance tickets have been issued under your underwriting company.
                        </p>
                    </div>
                )}
            </div>

            {/* Ticket Details Dialog */}
            {selectedTicket && (
                <div className="fixed inset-0 bg-[#00171F]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-[#003459]/10 shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
                        {/* Title */}
                        <div className="px-6 py-4 border-b border-[#003459]/10 flex items-center justify-between bg-[#007EA7]/5 flex-shrink-0">
                            <div>
                                <h3 className="text-sm font-bold text-[#00171F]">
                                    Passenger Policy Cover: <span className="font-mono text-[#007EA7] font-black">{selectedTicket.tiraNumber}</span>
                                </h3>
                                <p className="text-[10px] font-bold text-[#003459]/60 uppercase mt-0.5">Booking Ref: {selectedTicket.bookingRefId}</p>
                            </div>
                            <button
                                onClick={() => setSelectedTicket(null)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#003459]/50 hover:bg-[#003459]/10 hover:text-[#00171F] transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-6 overflow-y-auto flex-1">
                            {/* Metadata */}
                            <div className="grid grid-cols-3 gap-4 bg-[#007EA7]/5 border border-[#007EA7]/10 p-4 rounded-2xl">
                                <div>
                                    <span className="block text-[9px] font-bold uppercase text-[#003459]/60">Total Price</span>
                                    <span className="text-xs font-bold text-[#00171F]">TZS {selectedTicket.ticketPrice?.toLocaleString()}</span>
                                </div>
                                <div>
                                    <span className="block text-[9px] font-bold uppercase text-[#003459]/60">Premium Revenue</span>
                                    <span className="text-xs font-black text-[#007EA7]">TZS {selectedTicket.insuranceAmount?.toLocaleString()}</span>
                                </div>
                                <div>
                                    <span className="block text-[9px] font-bold uppercase text-[#003459]/60">Transport Operator</span>
                                    <span className="text-xs font-bold text-[#00171F] uppercase">{selectedTicket.companyName}</span>
                                </div>
                            </div>

                            {/* Journey Legs */}
                            <div className="space-y-3">
                                <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#003459]/60 flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-[#007EA7]" />
                                    Transit Journey legs
                                </h4>
                                <div className="space-y-2">
                                    {selectedTicket.journeys.map((j: any) => (
                                        <div key={j.id} className="border border-[#003459]/10 p-4 rounded-2xl bg-white space-y-2">
                                            <div className="flex items-center justify-between text-xs font-bold">
                                                <span className="text-[#00171F]">{j.scheduleName || "General Route"}</span>
                                                <span className="text-[#003459]/70 font-mono text-[11px]">Bus Plate: {j.busPlateNumber}</span>
                                            </div>
                                            <div className="flex items-center justify-between text-[11px] text-[#003459]/80 bg-[#007EA7]/5 p-2.5 rounded-xl">
                                                <div className="space-y-0.5">
                                                    <span className="block font-bold text-[#00171F]">{j.origin}</span>
                                                    <span className="text-[10px] text-[#003459]/65">
                                                        {new Date(j.departureTime).toLocaleDateString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                                                    </span>
                                                </div>
                                                <ArrowRight className="w-4 h-4 text-[#003459]/40" />
                                                <div className="space-y-0.5 text-right">
                                                    <span className="block font-bold text-[#00171F]">{j.destination}</span>
                                                    <span className="text-[10px] text-[#003459]/65">
                                                        {new Date(j.arrivalTime).toLocaleDateString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Passenger Roster */}
                            <div className="space-y-3">
                                <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#003459]/60 flex items-center gap-1.5">
                                    <Users className="w-4 h-4 text-[#007EA7]" />
                                    Insured Passenger Roster
                                </h4>
                                <div className="border border-[#003459]/10 rounded-2xl overflow-hidden">
                                    <table className="w-full text-left border-collapse text-[11px] font-semibold text-[#003459]">
                                        <thead>
                                            <tr className="bg-[#007EA7]/5 border-b border-[#003459]/10 text-[9px] font-bold uppercase text-[#003459]/70 tracking-wider">
                                                <th className="px-4 py-2.5">Name</th>
                                                <th className="px-4 py-2.5">Seat</th>
                                                <th className="px-4 py-2.5">ID Info</th>
                                                <th className="px-4 py-2.5">Phone</th>
                                                <th className="px-4 py-2.5 text-right">Emergency Contact</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#003459]/5">
                                            {selectedTicket.passengers.map((p: any) => (
                                                <tr key={p.id}>
                                                    <td className="px-4 py-3 font-bold text-[#00171F]">
                                                        {p.fullName}
                                                        <span className="block text-[9px] font-bold uppercase text-[#003459]/55 mt-0.5">{p.ageGroup} / {p.gender}</span>
                                                    </td>
                                                    <td className="px-4 py-3 font-mono">{p.seatNumber}</td>
                                                    <td className="px-4 py-3">
                                                        <span className="block text-[#00171F]">{p.idNumber || "N/A"}</span>
                                                        <span className="block text-[9px] text-[#003459]/50 uppercase font-bold">{p.idType}</span>
                                                    </td>
                                                    <td className="px-4 py-3 text-[#003459]/75">{p.mobilePhone}</td>
                                                    <td className="px-4 py-3 text-right text-[#003459]/75">{p.emergencyContact}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
