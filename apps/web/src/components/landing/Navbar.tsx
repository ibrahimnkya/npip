"use client";

import { useEffect, useState } from "react";
import { features } from "@/lib/site";
import Link from "./Link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { href: "/about", label: "About" },
    { href: "/#how-it-works", label: "How it works" },
    { href: "/#faq", label: "FAQ" },
    { href: "/contact", label: "Contact" },
];

export default function Navbar() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 16);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        // The header keeps a fixed 64px slot in the layout; only the inner bar moves,
        // so switching to the floating style never shifts the page content.
        <header className="sticky top-0 z-50 h-16 w-full">
            <div
                className={cn(
                    "mx-auto transition-[max-width,transform,border-radius,box-shadow,background-color] duration-300 ease-out",
                    scrolled
                        ? "max-w-[calc(72rem+2rem)] translate-y-3 px-4"
                        : "max-w-[100vw] translate-y-0 px-0"
                )}
            >
            <div
                className={cn(
                    "border backdrop-blur transition-[border-radius,box-shadow,background-color,border-color] duration-300 ease-out",
                    scrolled
                        ? "rounded-2xl border-slate-200 bg-white/90 shadow-lg shadow-slate-900/5"
                        : "rounded-none border-x-transparent border-t-transparent border-b-slate-200 bg-white"
                )}
            >
            <div className={cn("mx-auto flex h-16 max-w-6xl items-center justify-between", scrolled ? "px-4 sm:px-5" : "px-6")}>
                <Link href="/" className="flex items-center gap-3" prefetch={false}>
                    <img src="/logo.svg" alt="" className="h-8 w-8 object-contain" />
                    <span className="flex flex-col leading-tight">
                        <span className="text-base font-bold text-[#00171F]">NPIP</span>
                        <span className="hidden text-xs text-slate-500 sm:block">
                            National Passenger Insurance Portal
                        </span>
                    </span>
                </Link>

                <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
                    {navItems.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            prefetch={false}
                            className={cn(
                                "text-sm font-medium transition-colors hover:text-[#007EA7]",
                                pathname === item.href ? "text-[#007EA7]" : "text-slate-600"
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    <Link
                        href={features.ticketVerification ? "/check-ticket" : "/register"}
                        prefetch={false}
                        className="rounded-md px-4 py-2 text-sm font-medium text-[#003459] transition-colors hover:bg-slate-100"
                    >
                        {features.ticketVerification ? "Verify a ticket" : "Register as an insurer"}
                    </Link>
                    <Link
                        href="/login"
                        prefetch={false}
                        className="rounded-md bg-[#003459] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#00284a]"
                    >
                        Sign in
                    </Link>
                </div>

                <button
                    onClick={() => setMobileMenuOpen((open) => !open)}
                    className="rounded-md p-2 text-slate-700 hover:bg-slate-100 md:hidden"
                    aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={mobileMenuOpen}
                >
                    {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            {mobileMenuOpen && (
                <div className="border-t border-slate-200 md:hidden">
                    <nav className="mx-auto flex max-w-6xl flex-col px-6 py-4" aria-label="Mobile">
                        {navItems.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                prefetch={false}
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-2.5 text-sm font-medium text-slate-700 hover:text-[#007EA7]"
                            >
                                {item.label}
                            </Link>
                        ))}
                        <div className="mt-3 flex gap-3 border-t border-slate-200 pt-4">
                            <Link
                                href={features.ticketVerification ? "/check-ticket" : "/register"}
                                prefetch={false}
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex-1 rounded-md border border-slate-300 py-2 text-center text-sm font-medium text-[#003459]"
                            >
                                {features.ticketVerification ? "Verify a ticket" : "Register as an insurer"}
                            </Link>
                            <Link
                                href="/login"
                                prefetch={false}
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex-1 rounded-md bg-[#003459] py-2 text-center text-sm font-medium text-white"
                            >
                                Sign in
                            </Link>
                        </div>
                    </nav>
                </div>
            )}
            </div>
            </div>
        </header>
    );
}
