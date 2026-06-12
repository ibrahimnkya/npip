"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "./Link";
import {
    Shield,
    Landmark,
    Building2,
    Compass,
    Search,
    ShieldCheck,
    MapPin,
    Clock,
    CheckCircle2,
    AlertTriangle,
    HeartPulse,
    Banknote,
    Users,
    Key,
    UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Hero() {
    const router = useRouter();
    const [isVisible, setIsVisible] = useState(false);
    const [ticketQuery, setTicketQuery] = useState("");

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!ticketQuery.trim()) return;
        router.push(`/check-ticket?query=${encodeURIComponent(ticketQuery.trim())}`);
    };

    const coverageStats = [
        { label: "Registered Insurers", value: "12+", icon: Building2 },
        { label: "Tickets Covered Daily", value: "48K+", icon: Users },
        { label: "Claims Settled", value: "99.4%", icon: CheckCircle2 },
    ];

    return (
        <section className="relative pt-36 pb-24 lg:pt-44 lg:pb-36 overflow-hidden bg-gradient-to-b from-white via-[#007EA7]/5 to-white font-sans text-[#00171F]">
            {/* Grid Mesh Backdrop */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#003459_1px,transparent_1px),linear-gradient(to_bottom,#003459_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.05] pointer-events-none" />

            {/* Ambient Glows */}
            <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] bg-[#007EA7]/5 rounded-full blur-[130px] pointer-events-none" />
            <div className="absolute bottom-[10%] right-[-5%] w-[650px] h-[650px] bg-[#003459]/5 rounded-full blur-[140px] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">

                    {/* ── Left Column: Headline & Content ─────────────────────────────── */}
                    <div className="lg:col-span-7 space-y-8 text-left">

                        {/* Trust Badge */}
                        <div
                            className={cn(
                                "inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#003459]/5 border border-[#003459]/10 rounded-full shadow-sm transition-all duration-1000 transform",
                                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                            )}
                            style={{ transitionDelay: "100ms" }}
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#007EA7] opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#007EA7]" />
                            </span>
                            <span className="text-[10px] font-extrabold text-[#007EA7] tracking-wider uppercase">
                                TIRA-Regulated · Jubilee · Strategis · Alliance
                            </span>
                        </div>

                        {/* Headline */}
                        <div className="space-y-4">
                            <h1
                                className={cn(
                                    "text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black text-[#00171F] tracking-tight leading-[1.08] transition-all duration-1000 transform",
                                    isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                                )}
                                style={{ transitionDelay: "250ms" }}
                            >
                                Every ticket.
                                <br />
                                <span className="bg-gradient-to-r from-[#00171F] via-[#003459] to-[#007EA7] bg-clip-text text-transparent">
                                    Every passenger.
                                </span>
                                <br />
                                Covered.
                            </h1>
                            <p
                                className={cn(
                                    "text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed transition-all duration-1000 transform",
                                    isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                                )}
                                style={{ transitionDelay: "400ms" }}
                            >
                                NPIP is Tanzania's unified passenger insurance infrastructure. Every bus ticket sold through a registered vendor automatically carries TIRA-approved cover — no separate purchase, no paperwork.
                            </p>
                        </div>

                        {/* Ticket Verify CTA */}
                        <div
                            className={cn(
                                "bg-white border border-[#003459]/10 p-5 rounded-2xl max-w-xl transition-all duration-1000 transform shadow-[0_8px_30px_rgba(0,23,31,0.03)]",
                                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                            )}
                            style={{ transitionDelay: "480ms" }}
                        >
                            <h3 className="text-xs font-extrabold text-[#007EA7] uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4" /> Verify Ticket Insurance Cover
                            </h3>
                            <form onSubmit={handleSearch} className="flex gap-2">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="text"
                                        required
                                        value={ticketQuery}
                                        onChange={(e) => setTicketQuery(e.target.value)}
                                        placeholder="e.g. TIRA-1002003004"
                                        className="w-full pl-9 pr-4 py-3 bg-white border border-[#003459]/15 rounded-xl text-xs font-semibold text-[#00171F] placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#007EA7] focus:border-[#007EA7] transition-all"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="px-5 py-3 bg-[#007EA7] hover:bg-[#007EA7]/90 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 whitespace-nowrap"
                                >
                                    Verify
                                </button>
                            </form>
                            <p className="text-[10px] text-slate-500 mt-2">
                                Check any ticket issued by a registered transport vendor in real-time. Try{" "}
                                <code className="text-[#007EA7] font-bold select-all">TIRA-1002003004</code> for a quick test.
                            </p>
                        </div>

                        {/* Demo Accounts Panel */}
                        <div
                            className={cn(
                                "bg-slate-50 border border-[#003459]/10 p-5 rounded-2xl max-w-xl transition-all duration-1000 transform",
                                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                            )}
                            style={{ transitionDelay: '550ms' }}
                        >
                            <h3 className="text-xs font-extrabold text-[#003459] uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                <UserCheck className="w-4 h-4" /> Demo Portal Credentials
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-sans">
                                <Link
                                    href="/login?role=admin"
                                    className="flex flex-col p-2.5 bg-white border border-[#003459]/10 hover:border-[#007EA7] hover:bg-[#007EA7]/5 rounded-xl transition-all group"
                                >
                                    <span className="font-extrabold text-[#00171F] group-hover:text-[#007EA7]">Super Admin</span>
                                    <span className="text-slate-500 text-[9px] truncate mt-0.5">admin@npip.co.tz</span>
                                    <span className="text-slate-400 text-[8px] mt-0.5">Pass: Admin@2026</span>
                                </Link>
                                <Link
                                    href="/login?role=insurer"
                                    className="flex flex-col p-2.5 bg-white border border-[#003459]/10 hover:border-[#007EA7] hover:bg-[#007EA7]/5 rounded-xl transition-all group"
                                >
                                    <span className="font-extrabold text-[#00171F] group-hover:text-[#007EA7]">Insurer</span>
                                    <span className="text-slate-500 text-[9px] truncate mt-0.5">insurer@npip.co.tz</span>
                                    <span className="text-slate-400 text-[8px] mt-0.5">Pass: Insurer@2026</span>
                                </Link>
                                <Link
                                    href="/login?role=vendor"
                                    className="flex flex-col p-2.5 bg-white border border-[#003459]/10 hover:border-[#007EA7] hover:bg-[#007EA7]/5 rounded-xl transition-all group"
                                >
                                    <span className="font-extrabold text-[#00171F] group-hover:text-[#007EA7]">Vendor</span>
                                    <span className="text-slate-500 text-[9px] truncate mt-0.5 font-mono">vendor@npip</span>
                                    <span className="text-slate-400 text-[8px] mt-0.5">Pass: Vendor@2026</span>
                                </Link>
                            </div>
                        </div>

                        {/* Coverage stat strip */}
                        <div
                            className={cn(
                                "flex flex-wrap gap-6 pt-6 border-t border-[#003459]/10 transition-all duration-1000",
                                isVisible ? "opacity-100" : "opacity-0"
                            )}
                            style={{ transitionDelay: "600ms" }}
                        >
                            {coverageStats.map(({ label, value, icon: Icon }, i) => (
                                <div key={i} className="flex items-center gap-3 group cursor-default">
                                    <div className="w-9 h-9 rounded-xl bg-[#007EA7]/5 border border-[#007EA7]/10 flex items-center justify-center group-hover:border-[#007EA7]/40 transition-colors">
                                        <Icon className="w-4 h-4 text-[#007EA7]" />
                                    </div>
                                    <div>
                                        <div className="text-base font-black text-[#00171F] leading-none">{value}</div>
                                        <div className="text-[10px] text-slate-500 font-semibold mt-0.5">{label}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                    </div>

                    {/* ── Right Column: Coverage Story & Interactive Timeline ───────────────── */}
                    <div className="lg:col-span-5 relative mt-16 lg:mt-0 flex justify-center lg:justify-end">

                        {/* Central shield glow */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-48 h-48 bg-[#007EA7]/5 rounded-full blur-[60px]" />
                        </div>

                        {/* Main Journey Timeline Card */}
                        <div
                            className={cn(
                                "w-full max-w-[400px] bg-white border border-[#003459]/10 rounded-[28px] shadow-[0_15px_45px_-10px_rgba(0,23,31,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] relative z-20 overflow-hidden transition-all duration-700 transform hover:-translate-y-1",
                                isVisible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-10"
                            )}
                            style={{ transitionDelay: "850ms" }}
                        >
                            {/* Card header */}
                            <div className="bg-slate-50/80 px-5 py-4 border-b border-[#003459]/10 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Shield className="w-4 h-4 text-[#007EA7]" />
                                    <span className="text-[10px] font-black tracking-widest uppercase text-slate-500">
                                        How Your Cover Works
                                    </span>
                                </div>
                                <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-wider animate-pulse">
                                    Active Seal
                                </span>
                            </div>

                            {/* Journey steps */}
                            <div className="p-5 space-y-0">
                                {[
                                    {
                                        step: "01",
                                        icon: MapPin,
                                        title: "Ticket Purchased",
                                        body: "Passenger buys a seat through any registered NPIP vendor — in-person or digital.",
                                        status: "done",
                                        accent: "blue",
                                    },
                                    {
                                        step: "02",
                                        icon: ShieldCheck,
                                        title: "Cover Issued Instantly",
                                        body: "A TIRA cover note is generated and sealed to the ticket ID within milliseconds.",
                                        status: "done",
                                        accent: "blue",
                                    },
                                    {
                                        step: "03",
                                        icon: Clock,
                                        title: "Journey Active",
                                        body: "Insurance is live from boarding. Passenger is covered for the full route.",
                                        status: "active",
                                        accent: "emerald",
                                    },
                                    {
                                        step: "04",
                                        icon: HeartPulse,
                                        title: "Claim Supported",
                                        body: "Incidents trigger automatic insurer notification. Claims resolved within 72 hours.",
                                        status: "pending",
                                        accent: "slate",
                                    },
                                ].map((item, i, arr) => {
                                    const Icon = item.icon;
                                    const isLast = i === arr.length - 1;
                                    const accentMap = {
                                        blue: { dot: "bg-[#007EA7]", ring: "border-[#007EA7]/40 bg-white", text: "text-[#007EA7]", line: "bg-[#007EA7]/20" },
                                        emerald: { dot: "bg-emerald-500 animate-pulse", ring: "border-emerald-500/40 bg-white", text: "text-emerald-500", line: "bg-slate-200" },
                                        slate: { dot: "bg-slate-300", ring: "border-slate-300 bg-white", text: "text-slate-400", line: "" },
                                    };
                                    const a = accentMap[item.accent as keyof typeof accentMap];

                                    return (
                                        <div key={i} className="flex gap-4">
                                            {/* Timeline spine */}
                                            <div className="flex flex-col items-center">
                                                <div className={cn("w-8 h-8 rounded-xl border flex items-center justify-center flex-shrink-0", a.ring, item.status === "pending" ? "bg-slate-50 border-slate-200" : "bg-white border-[#003459]/10")}>
                                                    <Icon className={cn("w-3.5 h-3.5", a.text)} />
                                                </div>
                                                {!isLast && (
                                                    <div className={cn("w-px flex-1 my-1 min-h-[20px]", a.line || "bg-slate-100")} />
                                                )}
                                            </div>

                                            {/* Step content */}
                                            <div className={cn("pb-5 min-w-0", isLast && "pb-1")}>
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <span className={cn("text-[9px] font-black tracking-widest", a.text)}>{item.step}</span>
                                                    <span className={cn("text-xs font-extrabold", item.status === "pending" ? "text-slate-400" : "text-[#00171F]")}>
                                                        {item.title}
                                                    </span>
                                                </div>
                                                <p className={cn("text-[11px] leading-relaxed", item.status === "pending" ? "text-slate-400" : "text-slate-600")}>
                                                    {item.body}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Floating Card 1: What's Covered (Hidden on Mobile/Tablet to prevent layout overflow) */}
                        <div
                            className={cn(
                                "absolute -top-10 -right-4 lg:-right-8 bg-white border border-[#003459]/10 rounded-2xl shadow-md p-4 w-[200px] z-30 transition-all duration-500 transform animate-float hidden lg:block",
                                isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
                            )}
                            style={{ transitionDelay: "1050ms" }}
                        >
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2.5">Coverage includes</p>
                            <div className="space-y-2">
                                {[
                                    { icon: HeartPulse, label: "Medical expenses", color: "text-rose-500" },
                                    { icon: Banknote, label: "Accident payout", color: "text-emerald-500" },
                                    { icon: Users, label: "Passenger liability", color: "text-[#007EA7]" },
                                ].map(({ icon: Icon, label, color }, i) => (
                                    <div key={i} className="flex items-center gap-2 text-left">
                                        <Icon className={cn("w-3.5 h-3.5 flex-shrink-0", color)} />
                                        <span className="text-[11px] font-semibold text-slate-600">{label}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-3 pt-2.5 border-t border-[#003459]/10">
                                <div className="text-[9px] text-slate-400 font-bold">Max liability</div>
                                <div className="text-xs font-black text-[#00171F] mt-0.5">TZS 10,000,000</div>
                            </div>
                        </div>

                        {/* Floating Card 2: Active Route (Hidden on Mobile/Tablet to prevent layout overflow) */}
                        <div
                            className={cn(
                                "absolute -bottom-8 -left-4 lg:-left-8 bg-white border border-[#003459]/10 rounded-2xl shadow-md p-4 w-[215px] z-30 transition-all duration-500 transform animate-float-delayed hidden lg:block",
                                isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4"
                            )}
                            style={{ transitionDelay: "1200ms" }}
                        >
                            <div className="flex items-center gap-2 mb-3">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                </span>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Covered route</span>
                            </div>

                            <div className="flex items-center gap-2 text-[11px] font-bold text-[#00171F] mb-2.5 text-left font-sans">
                                <span>Dar es Salaam</span>
                                <span className="text-slate-400">→</span>
                                <span>Arusha</span>
                            </div>

                            <div className="h-1 bg-slate-100 rounded-full w-full mb-1.5">
                                <div className="h-full w-[62%] bg-[#007EA7] rounded-full relative">
                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 bg-[#007EA7] rounded-full shadow-[0_0_6px_rgba(0,126,167,0.8)]" />
                                </div>
                            </div>

                            <div className="flex justify-between text-[9px] text-slate-450 font-bold">
                                <span>62% complete</span>
                                <span className="font-mono">ETA 14:30</span>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-8px); }
                }
                @keyframes float-delayed {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-10px); }
                }
                .animate-float { animation: float 6s ease-in-out infinite; }
                .animate-float-delayed { animation: float-delayed 6s ease-in-out infinite 3s; }
            `}</style>
        </section>
    );
}