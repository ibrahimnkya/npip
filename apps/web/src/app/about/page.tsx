"use client";

import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { ShieldCheck, Heart, Sparkles, CheckCircle2, TrendingUp, HelpCircle, ArrowRight, Layers, Award } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AboutPage() {
    const stats = [
        { value: "50,000+", label: "Passengers Covered Daily" },
        { value: "1,200+", label: "Registered Fleet Vehicles" },
        { value: "99.99%", label: "API Uptime & Availability" },
        { value: "24/7", label: "Automated Ticket Cover Note Sync" }
    ];

    const sinekFramework = [
        {
            label: "The Why",
            title: "Our Purpose",
            desc: "We believe securing passenger travel insurance should be simple, transparent, and accessible to every transporter and traveler. We exist to eliminate manual bottlenecks, allowing transport operators to issue covered tickets seamlessly.",
            icon: Heart,
            color: "text-blue-600 bg-blue-50 border-blue-100"
        },
        {
            label: "The How",
            title: "Our Approach",
            desc: "By replacing legacy, paper-based processes with an automated ticketing API gateway. We unify fleet operators, booking providers, and trusted insurance underwriters on one intelligent digital platform.",
            icon: Layers,
            color: "text-indigo-650 bg-indigo-50 border-indigo-100"
        },
        {
            label: "The What",
            title: "Our Solution",
            desc: "A fully online passenger travel insurance gateway. From API integration to ticket issuance, we enable instant rate simulation, secure batch payment checkouts, and immediate delivery of TIRA passenger cover notes.",
            icon: ShieldCheck,
            color: "text-purple-650 bg-purple-50 border-purple-100"
        }
    ];

    const coreValues = [
        {
            num: "01",
            title: "The WoW Factor",
            subtitle: "Delivering with Class",
            desc: "We don't just register coverage—we deliver validated TIRA cover notes instantly at the moment of ticket purchase, turning legacy delays into milliseconds of automated digital security."
        },
        {
            num: "02",
            title: "Challenging the Status Quo",
            subtitle: "Redefining Transit Workflows",
            desc: "We push the boundaries of compliance, transit safety, and technology to transition Tanzania’s transport networks into a modern, secure, and fully automated ecosystem."
        },
        {
            num: "03",
            title: "Honesty & Transparency",
            subtitle: "No Hidden Surprises",
            desc: "We believe in complete pricing transparency. Operators can instantly simulate travel premiums, audit passenger lists, and pay exactly what they see—without hidden fees."
        },
        {
            num: "04",
            title: "Constant Evolution",
            subtitle: "Always Improving",
            desc: "As Tanzania's transit network continues to grow, we continuously learn, evolve, and upgrade our systems to build tighter, faster ticketing and regulatory integrations."
        }
    ];

    return (
        <div className="min-h-screen bg-white font-sans text-gray-950">
            <Navbar />
            
            <main>
                {/* ── 1. Hero Header ("Why We Exist") ─────────────────────────────────── */}
                <section className="relative pt-40 pb-20 lg:pt-48 lg:pb-28 overflow-hidden bg-[#FAFBFC]">
                    {/* Subtle grid background */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.25]"
                        style={{
                            backgroundImage:
                                "linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px)",
                            backgroundSize: "64px 64px",
                        }}
                    />
                    
                    {/* Ambient Glow Orbs */}
                    <div className="absolute top-[10%] left-[-10%] w-[400px] h-[400px] bg-blue-200/10 rounded-full blur-[100px] pointer-events-none" />
                    <div className="absolute bottom-[20%] right-[-10%] w-[450px] h-[450px] bg-brand-green/5 rounded-full blur-[100px] pointer-events-none" />
                    
                    <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                        <div className="max-w-4xl mx-auto text-center space-y-6">
                            
                            {/* Rebranding Badge */}
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-50 rounded-full border border-blue-100/60">
                                <Sparkles className="w-3.5 h-3.5 text-brand-green animate-pulse" />
                                <span className="text-[10px] font-extrabold text-brand-green tracking-wider uppercase">About NIIS-T</span>
                            </div>

                            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-gray-900 tracking-tight leading-[1.06]">
                                Why NIIS-T Exists
                            </h1>

                            <p className="text-xl sm:text-2xl font-black bg-gradient-to-r from-blue-900 to-brand-green bg-clip-text text-transparent tracking-tight max-w-3xl mx-auto">
                                Modernizing passenger transit insurance to keep Tanzania’s transport operators and travelers moving with absolute safety, clarity, and trust.
                            </p>

                            <p className="text-base sm:text-lg text-gray-500 font-medium leading-relaxed max-w-2xl mx-auto pt-2">
                                NIIS-T is Tanzania's digital gateway for passenger travel insurance, connecting transporter ticketing systems, operators, and underwriters through a single trusted platform.
                            </p>
                        </div>
                    </div>
                </section>

                {/* ── 2. Simon Sinek "Start With Why" Grid ─────────────────────────────── */}
                <section className="py-24 bg-white border-b border-gray-100">
                    <div className="max-w-7xl mx-auto px-6 lg:px-8">
                        <div className="grid md:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
                            {sinekFramework.map((card, idx) => {
                                const Icon = card.icon;
                                return (
                                    <div 
                                        key={idx} 
                                        className="bg-[#FAFBFC] border border-gray-250/70 rounded-3xl p-8 flex flex-col justify-between hover:border-blue-500/15 hover:shadow-lg hover:scale-[1.01] transition-all duration-300 group"
                                    >
                                        <div className="space-y-5">
                                            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border shrink-0", card.color)}>
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <div className="space-y-2">
                                                <span className="text-[10px] font-black text-gray-400 tracking-widest uppercase block">
                                                    {card.label}
                                                </span>
                                                <h3 className="text-lg font-black text-gray-900 tracking-tight">
                                                    {card.title}
                                                </h3>
                                            </div>
                                            <p className="text-xs text-gray-500 leading-relaxed font-semibold">
                                                {card.desc}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* ── 3. Core Values Grid (iPF Style Culture Cards) ──────────────────── */}
                <section className="py-28 bg-[#FAFBFC] border-b border-gray-100 relative">
                    <div className="max-w-7xl mx-auto px-6 lg:px-8">
                        <div className="max-w-3xl mx-auto text-center mb-20 space-y-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full border border-blue-100/60">
                                <Award className="w-3.5 h-3.5 text-brand-blue" />
                                <span className="text-[10px] font-extrabold text-brand-blue tracking-wider uppercase">Our Shared Values</span>
                            </div>
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight">
                                Built on Shared Principles
                            </h2>
                            <p className="text-sm text-gray-500 font-semibold leading-relaxed max-w-lg mx-auto">
                                Every feature is developed, and every partnership is nurtured, under a set of guiding ethics focused on digital excellence.
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
                            {coreValues.map((val, idx) => (
                                <div 
                                    key={idx}
                                    className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200/80 hover:border-blue-500/25 hover:shadow-lg hover:scale-[1.01] transition-all duration-300 relative overflow-hidden group"
                                >
                                    {/* Giant ghost numbering */}
                                    <span className="absolute right-6 top-4 text-[72px] font-black text-gray-50 group-hover:text-blue-50/70 select-none pointer-events-none transition-colors duration-300">
                                        {val.num}
                                    </span>
                                    
                                    <div className="space-y-4 relative z-10">
                                        <div>
                                            <span className="text-[9px] font-black text-brand-green bg-blue-50 border border-blue-100 px-2 py-0.5 rounded uppercase tracking-wider">
                                                {val.subtitle}
                                            </span>
                                            <h3 className="text-xl font-black text-gray-900 tracking-tight mt-3">
                                                {val.title}
                                            </h3>
                                        </div>
                                        <p className="text-xs text-gray-500 leading-relaxed font-semibold max-w-prose">
                                            {val.desc}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── 4. Stats Metrics Grid ─────────────────────────────────────────── */}
                <section className="py-20 bg-white border-b border-gray-100">
                    <div className="max-w-7xl mx-auto px-6 lg:px-8">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                            {stats.map((stat, idx) => (
                                <div 
                                    key={idx} 
                                    className="bg-[#FAFBFC] rounded-2xl p-6 shadow-sm border border-gray-250/70 hover:border-blue-500/20 hover:shadow-md transition-all duration-300 text-center"
                                >
                                    <div className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-blue-900 to-brand-green bg-clip-text text-transparent mb-2">
                                        {stat.value}
                                    </div>
                                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-tight">
                                        {stat.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── 5. B2B Let's Build Something Great CTA ──────────────────────────── */}
                <section className="py-24 bg-[#FAFBFC]">
                    <div className="max-w-7xl mx-auto px-6 lg:px-8">
                        <div className="max-w-4xl mx-auto bg-gradient-to-br from-brand-green to-blue-900 rounded-[40px] p-8 sm:p-16 lg:p-20 text-center text-white relative overflow-hidden shadow-xl shadow-brand-green/10">
                            {/* Ambient details */}
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.06),transparent_50%)] pointer-events-none" />
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
                            
                            <div className="relative z-10 space-y-8">
                                <span className="text-[10px] font-black tracking-[0.25em] uppercase text-blue-150">
                                    Travel Confidently
                                </span>
                                
                                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.08] max-w-2xl mx-auto">
                                    Ready to Secure Your Passenger Fleet?
                                </h2>
                                
                                <p className="text-base sm:text-lg text-blue-50 max-w-xl mx-auto leading-relaxed font-semibold">
                                    Join transport operators who use NIIS-T to secure traveler insurance quickly, manage coverage digitally, and keep their passengers moving with peace of mind.
                                </p>
                                
                                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 max-w-xs mx-auto sm:max-w-none">
                                    <a 
                                        href="/login" 
                                        className="inline-flex items-center justify-center px-8 py-4 bg-white text-brand-green font-black text-sm rounded-2xl hover:bg-gray-50 hover:scale-105 active:scale-95 transition-all shadow-md"
                                    >
                                        Enter Portal
                                    </a>
                                    <a 
                                        href="/contact" 
                                        className="inline-flex items-center justify-center px-8 py-4 bg-transparent text-white font-black text-sm rounded-2xl border-2 border-white hover:bg-white/10 transition-all"
                                    >
                                        Contact Us
                                    </a>
                                </div>
                                
                                {/* Bullet Checks */}
                                <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 pt-8 text-[10px] text-blue-50 font-black tracking-widest uppercase">
                                    {[
                                        "Instant Passenger Cover Notes",
                                        "Licensed Insurance Providers",
                                        "Secure Online Platform",
                                        "Automated Ticketing API Sync"
                                    ].map((check, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <CheckCircle2 className="w-4 h-4 text-white" />
                                            <span>{check}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}