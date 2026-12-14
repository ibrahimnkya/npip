"use client";

import { useState } from "react";
import Link from "./Link";
import { siteContact } from "@/lib/site";
import { Mail, Phone, Plus, Minus } from "lucide-react";

const faqs = [
    {
        question: "What is NPIP?",
        answer: "NPIP is the National Passenger Insurance Portal. Commercial passenger transport operators in Tanzania are required to provide insurance cover for every passenger. NPIP issues and registers that cover automatically for each ticket sold.",
    },
    {
        question: "How quickly is a cover note issued?",
        answer: "The cover note is issued when the ticket is sold. Its number is included in the booking confirmation or printed ticket.",
    },
    {
        question: "How do operators pay premiums?",
        answer: "Premiums are paid by mobile money: M-Pesa, Mixx by Yas, Airtel Money, HaloPesa or AzamPesa.",
    },
    {
        question: "Which kinds of transport can be registered?",
        answer: "All commercial passenger carriers, including intercity buses, regional shuttles, safari operators and ferry services.",
    },
    {
        question: "How are claims made after an incident?",
        answer: "The operator or passenger starts a claim through the portal using the ticket number and cover note number. The claim is sent to the insurer that underwrote the policy.",
    },
];

export default function Faq() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <>
            <section id="faq" className="border-b border-slate-200 bg-white">
                <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1fr_2fr] lg:py-24">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-[#00171F]">
                            Frequently asked questions
                        </h2>
                        <p className="mt-4 text-slate-600">Can&apos;t find what you need? Contact our support team.</p>
                        <ul className="mt-6 space-y-3 text-sm">
                            <li>
                                <a href={siteContact.phoneHref} className="inline-flex items-center gap-2.5 text-slate-700 hover:text-[#007EA7]">
                                    <Phone className="h-4 w-4 text-slate-400" />
                                    {siteContact.phone}
                                </a>
                            </li>
                            <li>
                                <a href={`mailto:${siteContact.email}`} className="inline-flex items-center gap-2.5 text-slate-700 hover:text-[#007EA7]">
                                    <Mail className="h-4 w-4 text-slate-400" />
                                    {siteContact.email}
                                </a>
                            </li>
                        </ul>
                        <p className="mt-3 text-sm text-slate-500">{siteContact.hours}</p>
                    </div>

                    <div className="divide-y divide-slate-200 border-y border-slate-200">
                        {faqs.map((faq, idx) => {
                            const isOpen = openIndex === idx;
                            return (
                                <div key={faq.question}>
                                    <h3>
                                        <button
                                            onClick={() => setOpenIndex(isOpen ? null : idx)}
                                            aria-expanded={isOpen}
                                            aria-controls={`faq-panel-${idx}`}
                                            className="flex w-full items-center justify-between gap-6 py-5 text-left text-base font-medium text-[#00171F] hover:text-[#007EA7]"
                                        >
                                            {faq.question}
                                            {isOpen ? (
                                                <Minus className="h-4 w-4 shrink-0 text-slate-500" />
                                            ) : (
                                                <Plus className="h-4 w-4 shrink-0 text-slate-500" />
                                            )}
                                        </button>
                                    </h3>
                                    {isOpen && (
                                        <p id={`faq-panel-${idx}`} className="pb-5 pr-10 text-sm leading-relaxed text-slate-600">
                                            {faq.answer}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="bg-[#003459]">
                <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-14 md:flex-row md:items-center">
                    <div>
                        <h2 className="text-2xl font-semibold text-white">Connecting a booking system?</h2>
                        <p className="mt-2 max-w-xl text-slate-300">
                            Our integration team can help your developers connect to the NPIP API.
                        </p>
                    </div>
                    <Link
                        href="/contact"
                        prefetch={false}
                        className="shrink-0 rounded-md bg-white px-5 py-2.5 text-sm font-medium text-[#003459] transition-colors hover:bg-slate-100"
                    >
                        Contact the integration team
                    </Link>
                </div>
            </section>
        </>
    );
}
