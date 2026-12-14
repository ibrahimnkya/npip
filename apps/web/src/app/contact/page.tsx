"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import Link from "@/components/landing/Link";
import { features, siteContact } from "@/lib/site";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

const topics = [
    "Checking a ticket's cover",
    "Operator registration",
    "API integration",
    "Premium payments",
    "Claims",
    "Other",
];

// Opened from "Register as an operator" links (/contact?topic=operator): the
// message is pre-filled with the details NPIP needs to register an operator.
const operatorTemplate = `We would like to register our company as a transport operator on NPIP.

Company name:
TIN:
BRELA registration number:
LATRA licence number:
Head office address:
Contact person and role:
Phone number:
Service type (bus, safari coach, ferry):
Number of vehicles:
Insurer (company name and TIN):
Booking or ticketing system we use:`;

const inputClass =
    "mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#00171F] placeholder:text-slate-400 focus:border-[#007EA7] focus:outline-none focus:ring-2 focus:ring-[#007EA7]/20";

export default function ContactPage() {
    const [form, setForm] = useState({ name: "", email: "", topic: topics[0], message: "" });
    const [operatorRequest, setOperatorRequest] = useState(false);

    useEffect(() => {
        if (new URLSearchParams(window.location.search).get("topic") !== "operator") return;
        setOperatorRequest(true);
        setForm((prev) => ({ ...prev, topic: "Operator registration", message: operatorTemplate }));
        document.getElementById("contact-form")?.scrollIntoView({ block: "start" });
    }, []);

    const update = (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
            setForm((prev) => ({ ...prev, [field]: e.target.value }));

    // No contact endpoint exists yet, so the form opens the visitor's email app with the message filled in.
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const subject = `${form.topic}: ${form.name}`;
        const body = `${form.message}\n\n${form.name}\n${form.email}`;
        window.location.href = `mailto:${siteContact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    const details = [
        { icon: Phone, label: "Phone", value: siteContact.phone, href: siteContact.phoneHref },
        { icon: Mail, label: "Email", value: siteContact.email, href: `mailto:${siteContact.email}` },
        { icon: Clock, label: "Support hours", value: siteContact.hours },
        { icon: MapPin, label: "Office", value: siteContact.address.join(", ") },
    ];

    return (
        <div className="min-h-screen bg-white text-[#00171F]">
            <Navbar />

            <main>
                <section className="border-b border-slate-200">
                    <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
                        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Contact us</h1>
                        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
                            Questions about a ticket&apos;s cover, registering as an operator or connecting your
                            ticketing system? Get in touch with the NPIP support team.
                        </p>
                    </div>
                </section>

                <section>
                    <div className="mx-auto grid max-w-6xl gap-16 px-6 py-16 lg:grid-cols-[1fr_1.4fr] lg:py-20">
                        <div>
                            <h2 className="text-xl font-semibold">Support details</h2>
                            <dl className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                                {details.map(({ icon: Icon, label, value, href }) => (
                                    <div key={label} className="flex gap-4 py-5">
                                        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                                        <div className="min-w-0">
                                            <dt className="text-sm text-slate-500">{label}</dt>
                                            <dd className="mt-1 break-words font-medium">
                                                {href ? (
                                                    <a href={href} className="hover:text-[#007EA7]">{value}</a>
                                                ) : (
                                                    value
                                                )}
                                            </dd>
                                        </div>
                                    </div>
                                ))}
                            </dl>

                            {features.ticketVerification && (
                            <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed text-slate-600">
                                    <p className="font-medium text-[#00171F]">Checking your cover?</p>
                                    <p className="mt-1">
                                        You can verify a ticket yourself using the ticket or cover note number.{" "}
                                        <Link href="/check-ticket" prefetch={false} className="font-medium text-[#007EA7] hover:text-[#003459]">
                                            Verify a ticket
                                        </Link>
                                    </p>
                                </div>
                            )}
                        </div>

                        <div>
                            <h2 id="contact-form" className="scroll-mt-24 text-xl font-semibold">
                                {operatorRequest ? "Register as a transport operator" : "Send a message"}
                            </h2>
                            <p className="mt-2 text-sm text-slate-600">
                                This opens your email app with your message ready to send to {siteContact.email}.
                            </p>
                            {operatorRequest && (
                                <div className="mt-4 rounded-md border border-[#007EA7]/30 bg-[#007EA7]/5 p-4 text-sm leading-relaxed text-slate-700">
                                    Operators are registered by NPIP. Fill in your details after each heading in the message below and send it. We
                                    will confirm your registration and send API credentials for your booking system.
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="name" className="text-sm font-medium">Full name</label>
                                        <input id="name" required autoComplete="name" value={form.name} onChange={update("name")} className={inputClass} />
                                    </div>
                                    <div>
                                        <label htmlFor="email" className="text-sm font-medium">Email address</label>
                                        <input id="email" type="email" required autoComplete="email" value={form.email} onChange={update("email")} className={inputClass} />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="topic" className="text-sm font-medium">Topic</label>
                                    <select id="topic" value={form.topic} onChange={update("topic")} className={inputClass}>
                                        {topics.map((topic) => (
                                            <option key={topic}>{topic}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="message" className="text-sm font-medium">Message</label>
                                    <textarea
                                        id="message"
                                        required
                                        rows={operatorRequest ? 14 : 6}
                                        value={form.message}
                                        onChange={update("message")}
                                        placeholder="Include your ticket or cover note number if your question is about a specific journey."
                                        className={`${inputClass} resize-y`}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="rounded-md bg-[#003459] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#00284a]"
                                >
                                    Send message
                                </button>
                            </form>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
