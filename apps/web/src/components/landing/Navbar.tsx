"use client";

import { useEffect, useState } from "react";
import Link from "./Link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const [activeHash, setActiveHash] = useState("");

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 20) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }

            if (pathname === "/" && window.scrollY < 300) {
                setActiveHash("");
            }
        };

        const observerOptions = {
            root: null,
            rootMargin: "-20% 0px -60% 0px",
            threshold: 0
        };

        const observerCallback = (entries: IntersectionObserverEntry[]) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("id");
                    if (id) {
                        setActiveHash(`#${id}`);
                    }
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);

        if (pathname === "/") {
            const sections = ["steps", "faq"];
            sections.forEach((id) => {
                const el = document.getElementById(id);
                if (el) observer.observe(el);
            });
        }

        const handleHashChange = () => {
            setActiveHash(window.location.hash || "");
        };

        window.addEventListener("scroll", handleScroll);
        window.addEventListener("hashchange", handleHashChange);
        
        handleHashChange();
        
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("hashchange", handleHashChange);
            observer.disconnect();
        };
    }, [pathname]);

    const isLinkActive = (href: string) => {
        if (href.startsWith("/#")) {
            const hash = href.split("#")[1];
            const active = activeHash.startsWith("#") ? activeHash.slice(1) : activeHash;
            return active === hash;
        }
        return pathname === href;
    };

    return (
        <header
            className={cn(
                "fixed left-1/2 -translate-x-1/2 z-50 transition-all duration-300 font-sans w-full max-w-7xl px-4 sm:px-6 lg:px-8",
                scrolled ? "top-3" : "top-5"
            )}
        >
            <div
                className={cn(
                    "w-full mx-auto px-6 py-3 flex items-center justify-between transition-all duration-300 rounded-2xl border",
                    scrolled
                        ? "bg-white/90 backdrop-blur-xl border-[#003459]/15 shadow-[0_10px_30px_rgba(0,23,31,0.05),inset_0_1px_1px_rgba(255,255,255,0.8)]"
                        : "bg-white/40 backdrop-blur-md border-[#003459]/10 shadow-sm"
                )}
            >
                {/* Logo & Brand name */}
                <Link href="/" className="flex items-center gap-3 group" prefetch={false}>
                    <img src="/logo.svg" alt="NPIP Logo" className="w-10 h-10 object-contain transition-transform group-hover:scale-105" />
                    <div className="flex flex-col">
                        <span className="text-xl font-black tracking-tight text-[#00171F] leading-none">
                            NPIP
                        </span>
                        <span className="text-[8px] font-bold text-[#007EA7] tracking-wider uppercase leading-none mt-1">
                            National Passenger Insurance Portal
                        </span>
                    </div>
                </Link>

                {/* Simplified & Spaced Out Navigation Links */}
                <nav className="hidden md:flex items-center gap-6">
                    {[
                        { href: "/about", label: "About" },
                        { href: "/#steps", label: "How It Works" },
                        { href: "/#faq", label: "FAQ" },
                        { href: "/contact", label: "Contact" }
                    ].map((item) => {
                        const isActive = isLinkActive(item.href);
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={cn(
                                    "relative text-xs font-bold transition-colors py-1 uppercase tracking-wider",
                                    isActive ? "text-[#007EA7]" : "text-[#003459] hover:text-[#007EA7]"
                                )}
                                prefetch={false}
                            >
                                {item.label}
                                <span className={cn(
                                    "absolute bottom-0 left-0 h-0.5 bg-[#007EA7] transition-all duration-300",
                                    isActive ? "w-full" : "w-0 group-hover:w-full"
                                )} />
                            </Link>
                        );
                    })}
                </nav>

                {/* Simplified Action Buttons */}
                <div className="hidden md:flex items-center gap-3">
                    <Link
                        href="/check-ticket"
                        className="px-4 py-2 text-xs font-bold text-[#007EA7] border border-[#007EA7]/40 hover:border-[#007EA7] hover:bg-[#007EA7]/5 rounded-xl transition-all uppercase tracking-wider"
                        prefetch={false}
                    >
                        Verify Ticket
                    </Link>
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-black text-white bg-[#007EA7] hover:bg-[#007EA7]/90 rounded-xl shadow-md shadow-[#007EA7]/15 hover:shadow-lg transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95 group uppercase tracking-wider"
                        prefetch={false}
                    >
                        Portal Login
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                </div>

                {/* Mobile Menu trigger */}
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="md:hidden p-2 text-[#003459] hover:text-[#007EA7] hover:bg-slate-100 rounded-xl transition-colors"
                    aria-label="Toggle menu"
                >
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Mobile Navigation Drawer */}
            <div
                className={cn(
                    "absolute left-4 right-4 mt-3 md:hidden bg-white/95 backdrop-blur-xl border border-[#003459]/15 rounded-2xl transition-all duration-300 overflow-hidden shadow-lg",
                    mobileMenuOpen ? "max-h-[300px] opacity-100 py-6 px-6" : "max-h-0 opacity-0 py-0 px-6 pointer-events-none"
                )}
            >
                <div className="flex flex-col gap-3">
                    {[
                        { href: "/about", label: "About" },
                        { href: "/#steps", label: "How It Works" },
                        { href: "/#faq", label: "FAQ" },
                        { href: "/contact", label: "Contact" }
                    ].map((item) => {
                        const isActive = isLinkActive(item.href);
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={cn(
                                    "text-sm font-semibold px-4 py-2 rounded-xl transition-all border border-transparent",
                                    isActive 
                                        ? "bg-[#003459]/10 text-[#007EA7] font-bold border-l-4 border-l-[#007EA7]" 
                                        : "text-[#003459] hover:text-[#007EA7] hover:bg-slate-50"
                                )}
                                prefetch={false}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                    <div className="h-px bg-[#003459]/10 my-2" />
                    <div className="flex items-center gap-3">
                        <Link
                            href="/check-ticket"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex-1 text-center py-2 text-xs font-bold text-[#007EA7] hover:bg-[#007EA7]/5 rounded-xl transition-all border border-[#007EA7]/40"
                            prefetch={false}
                        >
                            Verify Ticket
                        </Link>
                        <Link
                            href="/login"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex-1 text-center py-2 text-xs font-extrabold text-white bg-[#007EA7] hover:bg-[#007EA7]/90 rounded-xl shadow-md transition-all"
                            prefetch={false}
                        >
                            Portal Login
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}