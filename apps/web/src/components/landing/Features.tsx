"use client";

import { useState, useEffect, useRef } from "react";
import { Sparkles, Calculator, Smartphone, CheckCircle2, Download, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Features() {
    const [isVisible, setIsVisible] = useState(false);
    const sectionRef = useRef<HTMLElement>(null);

    // Interactive Calculator Card State
    const [passengersCount, setPassengersCount] = useState(10); // Default 10 passengers
    const [classOfService, setClassOfService] = useState<"standard" | "vip" | "luxury">("vip");
    
    // Rates for travel cover
    const classRate = classOfService === "standard" ? 1000 : classOfService === "vip" ? 1500 : 2000;
    const basePremium = passengersCount * classRate;
    const tiraLevy = passengersCount * 50; // flat TIRA levy per passenger
    const stampDuty = 250; // flat stamp duty per batch/ticket order
    const totalPremium = basePremium + tiraLevy + stampDuty;

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                    }
                });
            },
            { threshold: 0.1 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }
        return () => {
            if (sectionRef.current) {
                observer.unobserve(sectionRef.current);
            }
        };
    }, []);

    return (
        <section ref={sectionRef} id="features" className="py-28 bg-slate-50/80 relative overflow-hidden font-sans border-b border-[#003459]/10 text-[#00171F] text-left">
            {/* Subtle background gradients */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(0,126,167,0.03),transparent_50%)] pointer-events-none" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#003459_1px,transparent_1px),linear-gradient(to_bottom,#003459_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.03] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                {/* Section Header */}
                <div className="max-w-3xl mx-auto text-center mb-20">
                    <div
                        className={cn(
                            "inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-[#003459]/10 mb-4 transition-all duration-700 transform",
                            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                        )}
                    >
                        <Sparkles className="w-4 h-4 text-[#007EA7] animate-pulse" />
                        <span className="text-xs font-bold text-[#007EA7] tracking-wider uppercase font-sans">Portal Capabilities</span>
                    </div>

                    <h2
                        className={cn(
                            "text-4xl sm:text-5xl font-black text-[#00171F] tracking-tight transition-all duration-700 transform leading-[1.1]",
                            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        )}
                        style={{ transitionDelay: '150ms' }}
                    >
                        Built for Fleet Operators & Underwriters
                    </h2>
                    
                    <p
                        className={cn(
                            "text-base sm:text-lg text-slate-650 mt-4 leading-relaxed transition-all duration-700 transform font-medium max-w-2xl mx-auto",
                            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        )}
                        style={{ transitionDelay: '300ms' }}
                    >
                        NPIP connects booking ticketing APIs, transport vendors, and underwriters in one platform—enabling instant travel cover note issuance and live TIRA compliance.
                    </p>
                </div>

                {/* Features Layout Grid */}
                <div className="grid lg:grid-cols-12 gap-8 items-stretch">
                    
                    {/* LEFT PANEL: Interactive Rate Simulator */}
                    <div
                        className={cn(
                            "lg:col-span-6 bg-white border border-[#003459]/10 rounded-[32px] p-8 shadow-[0_8px_30px_rgba(0,23,31,0.02)] flex flex-col justify-between transition-all duration-1000 transform hover:scale-[1.01] hover:border-[#007EA7]/40 hover:shadow-md",
                            isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"
                        )}
                        style={{ transitionDelay: '450ms' }}
                    >
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-[#007EA7]/5 rounded-xl flex items-center justify-center border border-[#007EA7]/10">
                                    <Calculator className="w-5 h-5 text-[#007EA7]" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-[#00171F] tracking-tight">Travel Premium Simulator</h3>
                                    <p className="text-xs text-slate-500 font-bold tracking-tight">Real-time passenger insurance pricing breakdowns</p>
                                </div>
                            </div>

                            <p className="text-sm text-slate-650 font-semibold leading-relaxed">
                                Get immediate premium estimates based on your fleet capacity. Adjust the passenger volume and see live pricing calculations across service classes.
                            </p>

                            {/* Passenger Count Slider Card */}
                            <div className="space-y-3.5 bg-slate-50 border border-[#003459]/10 p-6 rounded-2xl">
                                <div className="flex justify-between items-center text-xs font-black uppercase tracking-wider text-slate-500 font-sans">
                                    <span>Passenger Count</span>
                                    <span className="text-[#007EA7] bg-white border border-[#003459]/10 px-3.5 py-1 rounded-lg text-sm font-black tracking-tight">{passengersCount} Travelers</span>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="60"
                                    step="1"
                                    value={passengersCount}
                                    onChange={(e) => setPassengersCount(Number(e.target.value))}
                                    className="w-full accent-[#007EA7] h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex justify-between text-[10px] text-slate-400 font-black tracking-widest uppercase font-sans">
                                    <span>1 passenger</span>
                                    <span>30 passengers</span>
                                    <span>60 passengers</span>
                                </div>
                            </div>

                            {/* Class of Service Tabs */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Class of Service Rates</label>
                                <div className="grid grid-cols-3 gap-2.5 font-sans text-xs">
                                    {[
                                        { mode: "standard", label: "Standard Class", rate: "TZS 1,000" },
                                        { mode: "vip", label: "VIP Class", rate: "TZS 1,500" },
                                        { mode: "luxury", label: "Luxury Class", rate: "TZS 2,000" }
                                    ].map((choice) => (
                                        <button
                                            key={choice.mode}
                                            onClick={() => setClassOfService(choice.mode as any)}
                                            className={cn(
                                                "flex flex-col items-center justify-center py-3.5 px-2 rounded-2xl border transition-all duration-300 relative overflow-hidden group",
                                                classOfService === choice.mode
                                                    ? "bg-[#007EA7]/5 border-[#007EA7] text-[#007EA7] shadow-sm ring-1 ring-[#007EA7]/20"
                                                    : "bg-white border-[#003459]/10 text-slate-600 hover:bg-slate-50"
                                            )}
                                        >
                                            <span className="font-extrabold">{choice.label}</span>
                                            <span className="text-[10px] text-slate-400 mt-1 font-extrabold">{choice.rate}</span>
                                            {classOfService === choice.mode && (
                                                <div className="absolute top-0 right-0 w-2 h-2 rounded-bl-md bg-[#007EA7]" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Premium Summary Breakdown */}
                        <div className="mt-8 bg-slate-50 border border-[#003459]/10 rounded-2xl p-6 space-y-3 font-sans">
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Live Estimate Breakdown</div>
                            <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                                <span>Base Travel Premium</span>
                                <span className="text-[#00171F]">TZS {basePremium.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                                <span>TIRA Regulatory Levy</span>
                                <span className="text-[#00171F]">TZS {tiraLevy.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs font-bold text-slate-600 border-b border-[#003459]/10 pb-3">
                                <span>Revenue Stamp Duty</span>
                                <span className="text-[#00171F]">TZS {stampDuty.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-sm font-extrabold text-[#00171F]">Total Premium</span>
                                <span className="text-xl font-black text-[#007EA7]">TZS {totalPremium.toLocaleString()}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-semibold italic text-center pt-3 border-t border-[#003459]/10">
                                *Fully synchronized with TIRA Cover Note guidelines.*
                            </div>
                        </div>
                    </div>

                    {/* RIGHT PANEL: Payments & Compliance Cards */}
                    <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
                        
                        {/* Right Card 1: Local Payments */}
                        <div
                            className={cn(
                                "bg-white border border-[#003459]/10 rounded-[32px] p-8 shadow-[0_8px_30px_rgba(0,23,31,0.02)] flex flex-col sm:flex-row gap-6 items-start justify-between hover:scale-[1.01] hover:border-[#007EA7]/40 hover:shadow-md transition-all duration-1000 transform flex-1",
                                isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
                            )}
                            style={{ transitionDelay: '450ms' }}
                        >
                            <div className="space-y-4 max-w-sm flex-1">
                                <div className="w-10 h-10 bg-[#007EA7]/5 rounded-xl flex items-center justify-center border border-[#007EA7]/10">
                                    <Smartphone className="w-5 h-5 text-[#007EA7] animate-pulse" />
                                </div>
                                <h3 className="text-lg font-black text-[#00171F] tracking-tight">Flexible Operator Checkouts</h3>
                                <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                                    Settle batch premiums instantly using Tanzania's major mobile wallets or bank transfers. Integrated for convenience, speed, and real-time coverage updates.
                                </p>
                                <p className="text-[10px] text-slate-400 font-semibold italic pt-2 border-t border-[#003459]/10 font-sans">
                                    *Batch payment gateway designed for large transport networks.*
                                </p>
                            </div>

                            {/* Wallet Grid */}
                            <div className="grid grid-cols-2 gap-2.5 w-full sm:w-48 shrink-0 font-sans text-[9px]">
                                {[
                                    { wallet: "M-PESA", color: "border-red-200 text-red-600 bg-red-50/50" },
                                    { wallet: "TIGO PESA", color: "border-[#007EA7]/20 text-[#007EA7] bg-[#007EA7]/5" },
                                    { wallet: "AIRTEL MONEY", color: "border-rose-200 text-rose-600 bg-rose-50/50" },
                                    { wallet: "BANK TRANSFER", color: "border-slate-200 text-slate-650 bg-slate-50/50" }
                                ].map((item, idx) => (
                                    <div 
                                        key={idx} 
                                        className={cn(
                                            "px-3 py-3 border font-black rounded-xl text-center cursor-default tracking-wide uppercase transition-all duration-300 hover:scale-105 hover:shadow-sm", 
                                            item.color
                                        )}
                                    >
                                        {item.wallet}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Card 2: Connected Compliance Flow */}
                        <div
                            className={cn(
                                "bg-white border border-[#003459]/10 rounded-[32px] p-8 shadow-[0_8px_30px_rgba(0,23,31,0.02)] flex flex-col sm:flex-row gap-6 items-start justify-between hover:scale-[1.01] hover:border-[#007EA7]/40 hover:shadow-md transition-all duration-1000 transform flex-1",
                                isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
                            )}
                            style={{ transitionDelay: '600ms' }}
                        >
                            <div className="space-y-4 max-w-sm flex-1">
                                <div className="w-10 h-10 bg-[#007EA7]/5 rounded-xl flex items-center justify-center border border-[#007EA7]/10">
                                    <Globe className="w-5 h-5 text-[#007EA7]" />
                                </div>
                                <h3 className="text-lg font-black text-[#00171F] tracking-tight">Live TIRA Synchronizations</h3>
                                <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                                    Every passenger ticket generated via our API automatically receives a verified TIRA cover note reference, securing instant legal compliance and safety confirmation.
                                </p>
                                <p className="text-[10px] text-slate-400 font-semibold italic pt-2 border-t border-[#003459]/10 font-sans">
                                    *Fully compliant with Section 136 of the Insurance Act.*
                                </p>
                            </div>

                            {/* visual document note preview */}
                            <div className="bg-slate-50 border border-[#003459]/10 rounded-2xl p-4 w-full sm:w-48 shadow-sm group hover:scale-[1.03] transition-transform duration-500 cursor-pointer shrink-0 font-sans">
                                <div className="flex items-center justify-between mb-3 border-b border-[#003459]/10 pb-2">
                                    <span className="text-[9px] font-black text-slate-400 tracking-wider">COVERNOTE</span>
                                    <Download className="w-3.5 h-3.5 text-[#007EA7] group-hover:animate-bounce" />
                                </div>
                                <div className="space-y-1.5">
                                    <div className="h-1.5 w-2/3 bg-slate-200 rounded-full" />
                                    <div className="h-1.5 w-full bg-slate-200 rounded-full" />
                                    <div className="h-1.5 w-1/2 bg-[#007EA7]/30 rounded-full" />
                                </div>
                                <div className="mt-4 flex justify-between items-center">
                                    <span className="text-[8px] font-black text-[#007EA7] bg-[#007EA7]/5 border border-[#007EA7]/10 px-1.5 py-0.5 rounded uppercase tracking-wider">TIRA VALID</span>
                                    <span className="text-[8px] font-extrabold text-slate-400 uppercase font-sans">PDF • 140KB</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                {/* ── Why It Matters (Checklist Section) ─────────────────── */}
                <div
                    className={cn(
                        "mt-24 pt-16 border-t border-[#003459]/10 transition-all duration-1000 transform",
                        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                    )}
                    style={{ transitionDelay: '750ms' }}
                >
                    <div className="max-w-4xl mx-auto font-sans">
                        <h3 className="text-xl sm:text-2xl font-black text-[#00171F] tracking-tight text-center mb-10">
                            Why It Matters
                        </h3>
                        
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 justify-center">
                            {[
                                "Real-time passenger ticket cover notes",
                                "Seamless booking API integrations",
                                "Direct TIRA compliance registry links",
                                "Unified underwriter dashboards",
                                "Complete fleet and operator auditing"
                            ].map((item, idx) => (
                                <div 
                                    key={idx} 
                                    className="flex items-center gap-3 bg-white border border-[#003459]/10 p-4.5 rounded-2xl hover:border-[#007EA7]/40 hover:bg-[#007EA7]/5 hover:scale-[1.01] transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.01)]"
                                >
                                    <div className="w-8 h-8 bg-[#007EA7]/5 rounded-lg flex items-center justify-center shrink-0 border border-[#007EA7]/10 text-[#007EA7]">
                                        <CheckCircle2 className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-bold text-[#003459] leading-snug">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
}
