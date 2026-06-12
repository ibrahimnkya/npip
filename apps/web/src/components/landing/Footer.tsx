"use client";

import Link from "./Link";
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone } from "lucide-react";

export default function Footer() {
    const quickLinks = [
        { label: "How it Works", href: "/#steps" },
        { label: "Verify Ticket", href: "/check-ticket" },
        { label: "FAQ", href: "/#faq" },
        { label: "About Us", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" }
    ];

    const socialLinks = [
        { icon: Facebook, href: "https://facebook.com", label: "Facebook" },
        { icon: Instagram, href: "https://instagram.com", label: "Instagram" },
        { icon: Twitter, href: "https://twitter.com", label: "Twitter" },
        { icon: Youtube, href: "https://youtube.com", label: "YouTube" }
    ];

    return (
        <footer className="bg-slate-50 relative overflow-hidden border-t border-[#003459]/10 font-sans text-[#00171F]">
            {/* Subtle Background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,126,167,0.02),transparent_70%)]" />
            
            <div className="container mx-auto px-6 lg:px-8 relative z-10">
                {/* Main Footer Content */}
                <div className="py-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-16 items-start text-left">
                        {/* Brand & Description */}
                        <div className="lg:col-span-4 space-y-6">
                            <Link href="/" className="inline-flex items-center gap-3 group">
                                <img src="/logo.svg" alt="NPIP Logo" className="w-11 h-11 object-contain transition-transform group-hover:scale-105" />
                                <span className="text-2xl font-black text-[#00171F] tracking-tight">NPIP</span>
                            </Link>
                            <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
                                National Passenger Insurance Portal (NPIP) - Tanzania's regulatory compliance platform for automated transit ticket coverage and passenger safety.
                            </p>
                            
                            {/* Contact */}
                            <div className="space-y-3">
                                <a href="tel:+25522220000" className="flex items-center gap-3 text-sm text-slate-600 hover:text-[#007EA7] transition-colors group">
                                    <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center group-hover:bg-[#007EA7] group-hover:text-white transition-colors border border-[#003459]/10">
                                        <Phone className="w-4 h-4 text-[#003459] group-hover:text-white" />
                                    </div>
                                    <span>+255 22 220 000</span>
                                </a>
                                <a href="mailto:support@npip.co.tz" className="flex items-center gap-3 text-sm text-slate-600 hover:text-[#007EA7] transition-colors group">
                                    <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center group-hover:bg-[#007EA7] group-hover:text-white transition-colors border border-[#003459]/10">
                                        <Mail className="w-4 h-4 text-[#003459] group-hover:text-white" />
                                    </div>
                                    <span>support@npip.co.tz</span>
                                </a>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div className="lg:col-span-5">
                            <h3 className="text-[#00171F] font-bold text-base mb-5">Quick Links</h3>
                            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                                {quickLinks.map((link, idx) => (
                                    <Link 
                                        key={idx}
                                        href={link.href}
                                        className="text-sm text-slate-600 hover:text-[#007EA7] transition-colors font-medium"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Regulatory & Social */}
                        <div className="lg:col-span-3 space-y-6">
                            {/* TIRA Badge */}
                            <div>
                                <h3 className="text-[#00171F] font-bold text-base mb-4">Regulated By</h3>
                                <div className="inline-flex items-center gap-3 bg-white px-5 py-4 rounded-xl border border-[#003459]/10 hover:bg-slate-100 transition-colors">
                                    <img src="/tira_logo.png" alt="TIRA" className="w-10 h-10 rounded object-contain" />
                                    <div className="text-left">
                                        <p className="text-sm font-bold text-[#00171F] leading-none">TIRA</p>
                                        <p className="text-[10px] text-slate-500 font-bold mt-1 leading-snug font-sans">Tanzania Insurance Regulatory Authority</p>
                                    </div>
                                </div>
                            </div>

                            {/* Social Links */}
                            <div>
                                <h3 className="text-[#00171F] font-bold text-base mb-4">Follow Us</h3>
                                <div className="flex gap-3">
                                    {socialLinks.map((social, idx) => {
                                        const Icon = social.icon;
                                        return (
                                            <Link
                                                key={idx}
                                                href={social.href}
                                                aria-label={social.label}
                                                className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#003459] hover:bg-[#007EA7] hover:text-white border border-[#003459]/10 hover:border-[#007EA7] transition-all hover:scale-110"
                                            >
                                                <Icon className="w-5 h-5" />
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-[#003459]/10 py-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
                        <p>
                            © {new Date().getFullYear()} Passenger Insurance Portal of Tanzania. All rights reserved.
                        </p>
                        <div className="flex items-center gap-6 font-sans">
                            <Link href="/sitemap" className="hover:text-[#007EA7] transition-colors font-medium">
                                Sitemap
                            </Link>
                            <Link href="/accessibility" className="hover:text-[#007EA7] transition-colors font-medium">
                                Accessibility
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}