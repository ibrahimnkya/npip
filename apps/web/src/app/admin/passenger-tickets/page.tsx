"use client";

import { useState, useEffect } from "react";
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
    Shield,
    CreditCard
} from "lucide-react";
import { toast } from "sonner";

export default function AdminPassengerTicketsPage() {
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
        if (session && session.user?.role === "ADMIN") {
            fetchTickets();
        }
    }, [session]);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/admin/passenger-tickets");
            if (res.ok) {
                const data = await res.json();
                setTickets(data);
            }
        } catch (error) {
            console.error("Failed to fetch tickets:", error);
            toast.error("Failed to load tickets ledger");
        } finally {
            setLoading(false);
        }
    };

    const filteredTickets = tickets.filter(t =>
        t.tiraNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.bookingRefId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.vendor?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.insurer?.companyName || t.insurer?.fullName || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (status === "loading" || loading) {
        return (
            <div className="flex items-center justify-center min-h-[80vh] bg-transparent">
                <div className="text-center">
                    <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="absolute inset-0 border-3 border-slate-100 rounded-full"></div>
                        <div className="absolute inset-0 border-3 border-brand-green border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Accessing Ticket Ledgers...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-12 font-sans bg-transparent">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/60 pb-5">
                <div>
                    <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <Ticket className="w-5 h-5 text-brand-green" />
                        Passenger Insurance Cover Notes
                    </h1>
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                        Audit and view all passenger insurance premium registrations across transport vendors.
                    </p>
                </div>
            </div>

            {/* Filter bar */}
            <div className="flex items-center bg-white border border-slate-200/80 rounded-2xl p-3 shadow-sm max-w-md">
                <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                <input
                    type="text"
                    placeholder="Search by TIRA, booking ref, vendor, or insurer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs font-semibold text-slate-800 placeholder-slate-400"
                />
            </div>

            {/* Tickets Table */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
                {filteredTickets.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold uppercase text-slate-450 tracking-wider">
                                    <th className="px-6 py-3.5">TIRA Number</th>
                                    <th className="px-6 py-3.5">Booking Ref</th>
                                    <th className="px-6 py-3.5">Date</th>
                                    <th className="px-6 py-3.5">Transport Operator</th>
                                    <th className="px-6 py-3.5">Insurer Company</th>
                                    <th className="px-6 py-3.5">Passengers</th>
                                    <th className="px-6 py-3.5">Premium</th>
                                    <th className="px-6 py-3.5 text-right">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredTickets.map((t: any) => (
                                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors text-xs font-semibold text-slate-700">
                                        <td className="px-6 py-4 font-mono font-bold text-slate-900">{t.tiraNumber}</td>
                                        <td className="px-6 py-4">{t.bookingRefId}</td>
                                        <td className="px-6 py-4 text-slate-550">
                                            {new Date(t.createdAt).toLocaleDateString("en-GB", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric"
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-slate-800">{t.companyName || t.vendor?.name}</td>
                                        <td className="px-6 py-4 text-slate-800">{t.insurer?.companyName || t.insurer?.fullName}</td>
                                        <td className="px-6 py-4 text-slate-550">
                                            <span className="inline-flex items-center gap-1">
                                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                                {t.passengers.length} pax
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-brand-green font-bold">TZS {t.insuranceAmount?.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => setSelectedTicket(t)}
                                                className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-550 cursor-pointer shadow-sm active:scale-95 transition-all"
                                            >
                                                <Eye className="w-4 h-4" />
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
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">No tickets issued</h3>
                        <p className="text-[11px] text-slate-500 font-semibold max-w-sm mx-auto">
                            No tickets have been submitted across the entire integration platform yet.
                        </p>
                    </div>
                )}
            </div>

            {/* Ticket Details Dialog */}
            {selectedTicket && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
                        {/* Title */}
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 flex-shrink-0">
                            <div>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Passenger Policy Cover: <span className="font-mono text-brand-green font-black">{selectedTicket.tiraNumber}</span>
                                </h3>
                                <p className="text-[10px] font-bold text-slate-450 uppercase mt-0.5">Booking Ref: {selectedTicket.bookingRefId}</p>
                            </div>
                            <button
                                onClick={() => setSelectedTicket(null)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-6 overflow-y-auto flex-1">
                            {/* Metadata */}
                            <div className="grid grid-cols-3 gap-4 bg-slate-50/65 border border-slate-200/50 p-4 rounded-2xl">
                                <div>
                                    <span className="block text-[9px] font-bold uppercase text-slate-400">Total Price</span>
                                    <span className="text-xs font-bold text-slate-800">TZS {selectedTicket.ticketPrice?.toLocaleString()}</span>
                                </div>
                                <div>
                                    <span className="block text-[9px] font-bold uppercase text-slate-400">Insurance Amount</span>
                                    <span className="text-xs font-black text-brand-green">TZS {selectedTicket.insuranceAmount?.toLocaleString()}</span>
                                </div>
                                <div>
                                    <span className="block text-[9px] font-bold uppercase text-slate-450">Underwriter</span>
                                    <span className="text-xs font-bold text-slate-800 uppercase">{selectedTicket.insurer?.companyName || selectedTicket.insurer?.fullName}</span>
                                </div>
                            </div>

                            {/* Journey Legs */}
                            <div className="space-y-3">
                                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-brand-blue" />
                                    Transit Journey legs
                                </h4>
                                <div className="space-y-2">
                                    {selectedTicket.journeys.map((j: any) => (
                                        <div key={j.id} className="border border-slate-200/60 p-4 rounded-2xl bg-white space-y-2">
                                            <div className="flex items-center justify-between text-xs font-bold">
                                                <span className="text-slate-800">{j.scheduleName || "General Route"}</span>
                                                <span className="text-slate-500 font-mono">Bus Plate: {j.busPlateNumber}</span>
                                            </div>
                                            <div className="flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                                                <div className="space-y-0.5">
                                                    <span className="block font-bold text-slate-900">{j.origin}</span>
                                                    <span className="text-[10px] text-slate-450">
                                                        {new Date(j.departureTime).toLocaleDateString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                                                    </span>
                                                </div>
                                                <ArrowRight className="w-4 h-4 text-slate-400" />
                                                <div className="space-y-0.5 text-right">
                                                    <span className="block font-bold text-slate-900">{j.destination}</span>
                                                    <span className="text-[10px] text-slate-450">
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
                                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <Users className="w-4 h-4 text-brand-green" />
                                    Insured Passenger Roster
                                </h4>
                                <div className="border border-slate-200/60 rounded-2xl overflow-hidden">
                                    <table className="w-full text-left border-collapse text-[11px] font-semibold text-slate-700">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-100 text-[9px] font-bold uppercase text-slate-400 tracking-wider">
                                                <th className="px-4 py-2.5">Name</th>
                                                <th className="px-4 py-2.5">Seat</th>
                                                <th className="px-4 py-2.5">ID Info</th>
                                                <th className="px-4 py-2.5">Phone</th>
                                                <th className="px-4 py-2.5 text-right">Emergency Contact</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {selectedTicket.passengers.map((p: any) => (
                                                <tr key={p.id}>
                                                    <td className="px-4 py-3 font-bold text-slate-900">
                                                        {p.fullName}
                                                        <span className="block text-[9px] font-bold uppercase text-slate-400 mt-0.5">{p.ageGroup} / {p.gender}</span>
                                                    </td>
                                                    <td className="px-4 py-3 font-mono">{p.seatNumber}</td>
                                                    <td className="px-4 py-3">
                                                        <span className="block">{p.idNumber || "N/A"}</span>
                                                        <span className="block text-[9px] text-slate-400 uppercase font-bold">{p.idType}</span>
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-550">{p.mobilePhone}</td>
                                                    <td className="px-4 py-3 text-right text-slate-550">{p.emergencyContact}</td>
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
