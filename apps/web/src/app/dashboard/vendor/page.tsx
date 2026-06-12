"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
    Ticket,
    CreditCard,
    Shield,
    Activity,
    Plus,
    ChevronRight,
    TrendingUp,
    Clock,
    FileText,
    Bus,
    Key
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function VendorDashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [stats, setStats] = useState({
        totalTickets: 0,
        totalPremium: 0,
        totalVehicles: 0,
        recentTickets: [] as any[],
        chartData: [] as any[],
        clientId: "",
        clientSecret: ""
    });
    const [loading, setLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (session && session.user?.role === "VENDOR") {
            fetchStats();
        }
    }, [session]);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/vendor/stats");
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (error) {
            console.error("Failed to fetch vendor stats:", error);
        } finally {
            setLoading(false);
        }
    };

    if (status === "loading" || loading) {
        return (
            <div className="flex items-center justify-center min-h-[80vh] bg-transparent">
                <div className="text-center">
                    <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="absolute inset-0 border-3 border-[#003459]/10 rounded-full"></div>
                        <div className="absolute inset-0 border-3 border-[#007EA7] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-xs text-slate-500 font-black uppercase tracking-widest">Loading Vendor Console...</p>
                </div>
            </div>
        );
    }

    const statCards = [
        {
            title: "Tickets Issued",
            value: stats.totalTickets,
            icon: Ticket,
            bgColor: "from-[#007EA7]/5 to-[#007EA7]/10",
            iconColor: "text-[#007EA7]",
            iconBg: "bg-[#007EA7]/10 border border-[#007EA7]/20",
            borderColor: "border-[#003459]/10",
            trend: "Programmatic tickets",
            sparklineColor: "#007EA7",
            points: "0,15 15,10 30,22 45,5 60,18 75,3 90,12"
        },
        {
            title: "Total Premium Paid",
            value: `TZS ${(stats.totalPremium || 0).toLocaleString()}`,
            icon: CreditCard,
            bgColor: "from-[#003459]/5 to-[#003459]/10",
            iconColor: "text-[#003459]",
            iconBg: "bg-[#003459]/10 border border-[#003459]/20",
            borderColor: "border-[#003459]/10",
            trend: "100% synchronized",
            sparklineColor: "#003459",
            points: "0,20 15,14 30,10 45,22 60,8 75,5 90,2"
        },
        {
            title: "Insured Fleet",
            value: stats.totalVehicles,
            icon: Bus,
            bgColor: "from-[#007EA7]/5 to-[#007EA7]/10",
            iconColor: "text-[#007EA7]",
            iconBg: "bg-[#007EA7]/10 border border-[#007EA7]/20",
            borderColor: "border-[#003459]/10",
            trend: "Registered vehicles",
            sparklineColor: "#007EA7",
            points: "0,10 15,12 30,8 45,15 60,12 75,18 90,14"
        }
    ];

    return (
        <div className="space-y-8 pb-12 font-sans bg-transparent">
            {/* Greeting block */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-[#00171F] tracking-tight">
                        Vendor Dashboard, <span className="text-[#007EA7]">{session?.user?.name}</span> 👋
                    </h1>
                    <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#007EA7] animate-pulse" />
                        Passenger ticket insurance portal & active API logs.
                    </p>
                </div>
                <div className="flex items-center gap-2.5">
                    <Link
                        href="/dashboard/vendor/vehicles"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-[#003459]/10 text-[#003459] text-xs font-black uppercase tracking-wider rounded-xl hover:bg-slate-50 transition-all shadow-sm active:scale-98 cursor-pointer"
                    >
                        <Bus className="w-4 h-4" />
                        Manage Fleet
                    </Link>
                    <Link
                        href="/dashboard/vendor/credentials"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#003459] to-[#007EA7] hover:from-[#003459]/90 hover:to-[#007EA7]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md shadow-[#007EA7]/10 active:scale-98 cursor-pointer"
                    >
                        <Key className="w-4 h-4" />
                        API Credentials
                    </Link>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={index}
                            className={cn(
                                "bg-white border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 relative group overflow-hidden flex flex-col justify-between min-h-[140px]",
                                card.borderColor
                            )}
                        >
                            <div className={cn("absolute inset-0 bg-gradient-to-br opacity-20 pointer-events-none", card.bgColor)} />

                            <div className="flex items-start justify-between relative z-10">
                                <div className={cn("rounded-xl p-2.5 transition-transform group-hover:scale-110", card.iconBg)}>
                                    <Icon className={cn("w-5 h-5", card.iconColor)} />
                                </div>
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                                    {card.trend}
                                </span>
                            </div>

                            <div className="mt-4 flex items-end justify-between relative z-10">
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                                        {card.title}
                                    </p>
                                    <p className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                                        {card.value}
                                    </p>
                                </div>

                                <div className="w-24 h-10 opacity-70 group-hover:opacity-100 transition-opacity">
                                    <svg className="w-full h-full" viewBox="0 0 90 30">
                                        <path
                                            d={card.points}
                                            fill="none"
                                            stroke={card.sparklineColor}
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Chart and Activity Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                {/* Chart */}
                <div className="lg:col-span-2 bg-white border border-[#003459]/10 rounded-2xl shadow-[0_8px_30px_rgba(0,23,31,0.015)] p-6 flex flex-col justify-between min-h-[360px]">
                    <div>
                        <h2 className="text-base font-black text-[#00171F] tracking-tight">Insurance Premium Overview</h2>
                        <p className="text-[11px] text-[#003459]/60 font-semibold mt-0.5">Passenger cover notes generated over the last 6 months</p>
                    </div>

                    <div className="h-[250px] w-full mt-6 flex items-center justify-center">
                        {isMounted && stats.chartData?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats.chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorPremium" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#007EA7" stopOpacity={0.25} />
                                            <stop offset="95%" stopColor="#007EA7" stopOpacity={0.0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#003459" strokeOpacity={0.05} />
                                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#003459', fillOpacity: 0.5, fontSize: 10, fontWeight: 700 }} />
                                    <YAxis tickLine={false} axisLine={false} tick={{ fill: '#003459', fillOpacity: 0.5, fontSize: 10, fontWeight: 700 }} />
                                    <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid rgba(0, 52, 89, 0.1)', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }} />
                                    <Area type="monotone" dataKey="premium" name="Premium (TZS)" stroke="#007EA7" strokeWidth={3} fillOpacity={1} fill="url(#colorPremium)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full w-full bg-[#007EA7]/5 rounded-xl flex flex-col items-center justify-center text-[#003459]/40">
                                <Activity className="w-8 h-8 mb-2 animate-pulse text-[#007EA7]" />
                                <p className="text-xs font-bold uppercase tracking-wider">Awaiting Ticket Sales Data</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Info Panel & Developer quickstart */}
                <div className="bg-white border border-[#003459]/10 rounded-2xl shadow-[0_8px_30px_rgba(0,23,31,0.015)] p-6 flex flex-col justify-between">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-[#003459]/5 rounded-xl flex items-center justify-center border border-[#003459]/10">
                                <Key className="w-5 h-5 text-[#003459]" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-[#00171F] tracking-tight">API Access Details</h3>
                                <p className="text-[10px] text-[#003459]/50 font-bold uppercase tracking-tight">integration keys</p>
                            </div>
                        </div>

                        <p className="text-xs text-[#003459]/75 leading-relaxed font-semibold">
                            Use these credentials to connect your booking system directly to the NPIP Passenger Insurance API. Keep your client secret private.
                        </p>

                        <div className="space-y-3 pt-2">
                            <div className="bg-[#007EA7]/5 border border-[#007EA7]/10 p-3.5 rounded-xl space-y-1">
                                <span className="text-[9px] font-bold uppercase text-[#003459]/60 tracking-wider">Client ID</span>
                                <code className="block text-xs font-mono font-bold text-[#00171F] break-all select-all">{stats.clientId || "Pending..."}</code>
                            </div>
                            <div className="bg-[#007EA7]/5 border border-[#007EA7]/10 p-3.5 rounded-xl space-y-1">
                                <span className="text-[9px] font-bold uppercase text-[#003459]/60 tracking-wider">API Endpoint</span>
                                <code className="block text-xs font-mono font-bold text-[#00171F] break-all">http://localhost:3002/api/v1</code>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#007EA7]/5 border border-[#007EA7]/10 rounded-xl p-4 mt-6">
                        <h4 className="text-xs font-bold text-[#00171F] flex items-center gap-1.5">
                            <Shield className="w-4 h-4 text-[#007EA7]" />
                            Active Coverage
                        </h4>
                        <p className="text-[10px] text-[#003459]/80 font-semibold leading-relaxed mt-1.5">
                            All issued tickets automatically receive instant passenger insurance cover notes with TIRA confirmation.
                        </p>
                    </div>
                </div>
            </div>

            {/* Recent Tickets Activity Log */}
            <div className="bg-white border border-[#003459]/10 rounded-2xl shadow-[0_8px_30px_rgba(0,23,31,0.015)] overflow-hidden">
                <div className="p-5 border-b border-[#003459]/10 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-black text-[#00171F] tracking-tight">Recent Issued Tickets</h3>
                        <p className="text-[10px] text-[#003459]/60 font-bold mt-0.5 uppercase">Audit Trail</p>
                    </div>
                    <Link
                        href="/dashboard/vendor/tickets"
                        className="text-xs font-bold text-[#007EA7] hover:text-[#003459] flex items-center gap-1 transition-colors group cursor-pointer"
                    >
                        View All Tickets
                        <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                </div>

                {stats.recentTickets?.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#003459]/5 border-b border-[#003459]/10 text-[10px] font-bold uppercase text-[#003459]/75 tracking-wider">
                                    <th className="px-6 py-3.5">TIRA Number</th>
                                    <th className="px-6 py-3.5">Booking Ref</th>
                                    <th className="px-6 py-3.5">Issued Date</th>
                                    <th className="px-6 py-3.5">Passengers</th>
                                    <th className="px-6 py-3.5">Premium</th>
                                    <th className="px-6 py-3.5 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#003459]/5">
                                {stats.recentTickets.map((t: any) => (
                                    <tr key={t.id} className="hover:bg-[#007EA7]/5 transition-colors text-xs font-semibold text-[#003459]">
                                        <td className="px-6 py-4 font-mono font-bold text-[#00171F]">{t.tiraNumber}</td>
                                        <td className="px-6 py-4">{t.bookingRefId}</td>
                                        <td className="px-6 py-4 text-[#003459]/70">
                                            {new Date(t.createdAt).toLocaleDateString("en-GB", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric"
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-[#003459]/70">{t.passengersCount}</td>
                                        <td className="px-6 py-4 text-[#007EA7] font-bold">TZS {t.insuranceAmount?.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="inline-flex px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-[#007EA7]/10 text-[#007EA7] border border-[#007EA7]/20">
                                                {t.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="py-12 text-center">
                        <div className="w-14 h-14 bg-[#007EA7]/5 border border-[#003459]/10 rounded-full flex items-center justify-center mx-auto mb-3 text-[#003459]/40">
                            <Ticket className="w-6 h-6 opacity-40 text-[#007EA7]" />
                        </div>
                        <h3 className="text-xs font-black text-[#00171F] uppercase tracking-widest mb-1">No ticket covers issued</h3>
                        <p className="text-[11px] text-[#003459]/60 font-semibold max-w-sm mx-auto">
                            Integrate your system using the API Credentials to start selling passenger insurance tickets.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
