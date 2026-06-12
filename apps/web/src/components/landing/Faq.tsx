"use client";

import { useState, useEffect, useRef } from "react";
import Link from "./Link";
import { ChevronDown, PhoneCall, MessageCircle, Mail, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Faq() {
    const [activeFaq, setActiveFaq] = useState<number | null>(0);
    const [isVisible, setIsVisible] = useState(false);
    const sectionRef = useRef<HTMLElement>(null);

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

    const faqs = [
        {
            question: "What is NPIP and why is passenger insurance legally required?",
            answer: "NPIP is the National Passenger Insurance Portal. Under Tanzanian transport laws, commercial carriers and transport operators are required to register passenger travel insurance for every ticket issued to provide medical and accident liability coverage for travelers."
        },
        {
            question: "How long does it take to generate a passenger TIRA cover note?",
            answer: "Passenger TIRA cover notes are generated instantly via our API at the exact moment a traveler purchases their ticket. The TIRA registry number is embedded in the digital boarding pass or booking confirmation within seconds."
        },
        {
            question: "What secure payment channels are supported for operators?",
            answer: "We support major Tanzanian payment options including mobile wallets (M-Pesa, Tigo Pesa, Airtel Money, Halopesa) and direct bank transfers, allowing operators to settle premium batches automatically."
        },
        {
            question: "Can I register multiple transport vehicle types?",
            answer: "Yes. Our platform supports all commercial passenger carriers, including intercity buses, safari operators, regional shuttles, and lake or maritime ferry lines."
        },
        {
            question: "How are passenger claims processed in the event of an accident?",
            answer: "In the event of a travel incident, operators or passengers can initiate claims directly through the portal using the ticket number and TIRA cover note. Claims are instantly forwarded to the linked licensed underwriter for rapid medical or liability settlement."
        }
    ];

    const contactOptions = [
        {
            icon: PhoneCall,
            label: "Phone Support",
            description: "Mon-Sat from 8am to 6pm",
            action: "Call Toll-Free",
            href: "tel:+2552220000",
            color: "bg-[#003459]/5 border-[#003459]/10 text-[#007EA7] shadow-sm hover:border-[#007EA7]"
        },
        {
            icon: MessageCircle,
            label: "WhatsApp Chat",
            description: "Instant agents online",
            action: "Start Chat",
            href: "https://wa.me/2552220000",
            color: "bg-emerald-50 border-emerald-100 text-emerald-600 shadow-sm hover:border-emerald-500"
        },
        {
            icon: Mail,
            label: "Official Support Desk",
            description: "Responses in under 12 hours",
            action: "Send Email",
            href: "mailto:support@npip.co.tz",
            color: "bg-indigo-50 border-indigo-100 text-indigo-600 shadow-sm hover:border-indigo-500"
        }
    ];

    return (
        <section ref={sectionRef} id="faq" className="py-24 bg-white relative overflow-hidden font-sans text-[#00171F]">
            {/* Ambient Background blur */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_40%,rgba(0,126,167,0.02),transparent_50%)] pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_70%,rgba(0,52,89,0.02),transparent_50%)] pointer-events-none" />
            
            <div className="max-w-4xl mx-auto px-6 lg:px-8 relative z-10 text-left">
                
                {/* Section Header */}
                <div className="text-center mb-16">
                    <div 
                        className={cn(
                            "inline-flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-[#003459]/10 mb-4 transition-all duration-700 transform",
                            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                        )}
                        style={{ transitionDelay: '100ms' }}
                    >
                        <HelpCircle className="w-4 h-4 text-[#007EA7]" />
                        <span className="text-xs font-bold text-[#007EA7] tracking-wider uppercase font-sans">Faq & Help Center</span>
                    </div>
                    
                    <h2 
                        className={cn(
                            "text-4xl sm:text-5xl font-black text-[#00171F] tracking-tight transition-all duration-700 transform",
                            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        )}
                        style={{ transitionDelay: '250ms' }}
                    >
                        Answering Your Questions
                    </h2>
                    
                    <p 
                        className={cn(
                            "text-base sm:text-lg text-slate-600 max-w-xl mx-auto mt-4 leading-relaxed transition-all duration-700 transform",
                            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        )}
                        style={{ transitionDelay: '400ms' }}
                    >
                        Everything you need to know about Tanzanian passenger travel insurance compliance and the NPIP digital workflow.
                    </p>
                </div>

                {/* FAQ Accordions Grid */}
                <div className="space-y-4 mb-16">
                    {faqs.map((faq, idx) => {
                        const isActive = activeFaq === idx;
                        const delay = `${450 + (idx * 100)}ms`;
                        
                        return (
                            <div 
                                key={idx} 
                                className={cn(
                                    "bg-white rounded-3xl border border-[#003459]/10 transition-all duration-500 overflow-hidden transform",
                                    isActive 
                                        ? 'border-[#007EA7]/40 shadow-[0_12px_30px_rgba(0,126,167,0.04)]' 
                                        : 'border-[#003459]/10 hover:border-[#007EA7]/40 hover:shadow-md',
                                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                                )}
                                style={{ transitionDelay: delay }}
                            >
                                <button
                                    onClick={() => setActiveFaq(isActive ? null : idx)}
                                    className="w-full flex items-center justify-between gap-4 p-6 text-left group"
                                >
                                    <h3 className={cn(
                                        "text-base font-extrabold transition-colors leading-snug",
                                        isActive 
                                            ? 'text-[#007EA7]' 
                                            : 'text-[#00171F] group-hover:text-[#007EA7]'
                                    )}>
                                        {faq.question}
                                    </h3>

                                    <div className={cn(
                                        "flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300",
                                        isActive 
                                            ? 'bg-[#007EA7] text-white rotate-180 shadow-md' 
                                            : 'bg-slate-50 text-slate-400 group-hover:bg-[#007EA7]/5'
                                    )}>
                                        <ChevronDown className="w-4 h-4" />
                                    </div>
                                </button>
                                
                                <div className={cn(
                                    "transition-all duration-300 ease-in-out overflow-hidden",
                                    isActive ? 'max-h-96 opacity-100 border-t border-[#003459]/10' : 'max-h-0 opacity-0'
                                )}>
                                    <div className="p-6 bg-slate-50/70">
                                        <p className="text-xs sm:text-sm text-slate-650 leading-relaxed font-semibold">
                                            {faq.answer}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Highly-styled Floating Contact Cards */}
                <div className="grid md:grid-cols-3 gap-4 mb-16">
                    {contactOptions.map((option, idx) => {
                        const Icon = option.icon;
                        const delay = `${950 + (idx * 100)}ms`;

                        return (
                            <Link 
                                key={idx}
                                href={option.href}
                                className={cn(
                                    "group block bg-slate-50 border border-[#003459]/10 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-500 hover:shadow-lg hover:border-[#007EA7] hover:-translate-y-0.5 transform",
                                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                                )}
                                style={{ transitionDelay: delay }}
                            >
                                <div className="space-y-4">
                                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-300 shadow-sm", option.color)}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-extrabold text-sm text-[#00171F] mb-0.5">{option.label}</h3>
                                        <p className="text-[11px] text-slate-500 font-bold mb-3">{option.description}</p>
                                        <span className="inline-flex items-center text-xs font-black text-[#007EA7] tracking-wide uppercase group-hover:underline">
                                            {option.action}
                                            <ChevronDown className="w-3.5 h-3.5 ml-1 -rotate-90 group-hover:translate-x-0.5 transition-transform" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Premium Footer CTA panel */}
                <div 
                    className={cn(
                        "text-center p-8 sm:p-12 bg-gradient-to-br from-white via-slate-50 to-[#007EA7]/10 border border-[#003459]/10 rounded-3xl shadow-sm relative overflow-hidden transition-all duration-1000 transform",
                        isVisible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-12"
                    )}
                    style={{ transitionDelay: '1200ms' }}
                >
                    {/* decorative glows */}
                    <div className="absolute right-[-10%] top-[-20%] w-[250px] h-[250px] bg-[#007EA7]/5 rounded-full blur-[80px] pointer-events-none" />
                    
                    <div className="relative z-10 max-w-md mx-auto space-y-6">
                        <h3 className="text-2xl sm:text-3xl font-black text-[#00171F] leading-tight">
                            Integrating a Booking System?
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 font-semibold leading-relaxed">
                            Our developer support staff can assist your IT team in linking your online ticket booking platforms directly to our Express REST API.
                        </p>
                        <div className="pt-2">
                            <Link 
                                href="/contact" 
                                className="inline-flex items-center justify-center gap-1.5 px-6 py-3.5 bg-[#007EA7] hover:bg-[#007EA7]/90 text-white text-xs font-black tracking-wider uppercase rounded-xl transition-all duration-200 shadow-md shadow-[#007EA7]/20 hover:scale-105 active:scale-95"
                            >
                                Contact Developer Desk
                                <ChevronDown className="w-4 h-4 -rotate-90" />
                            </Link>
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
}