import { ArrowRight, Building2, Bus, UserRound } from "lucide-react";
import Link from "./Link";
import { features } from "@/lib/site";

const audiences = [
    {
        icon: UserRound,
        title: "Passengers",
        description:
            "Your cover is included in the ticket price. The cover note number is printed on your ticket.",
        points: [
            "Medical expenses after an incident",
            "Accident benefits",
            "Passenger liability cover",
        ],
        link: features.ticketVerification
            ? { href: "/check-ticket", label: "Verify a ticket" }
            : { href: "/#faq", label: "Read common questions" },
    },
    {
        icon: Bus,
        title: "Transport operators",
        description:
            "NPIP registers your company and issues API credentials. Your booking system then insures every ticket automatically.",
        points: [
            "Fleet and vehicle registration",
            "REST API for ticketing systems",
            "Premium payment by mobile money",
        ],
        link: { href: "/contact?topic=operator", label: "Register as an operator" },
    },
    {
        icon: Building2,
        title: "Insurers",
        description:
            "Underwrite passenger policies issued through the portal and keep track of premiums and claims.",
        points: [
            "Policies issued under your underwriting",
            "Premium and settlement reporting",
            "Claims linked to ticket and cover note",
        ],
        link: { href: "/register", label: "Register as an insurer" },
    },
];

export default function Features() {
    return (
        <section id="services" className="border-b border-slate-200 bg-white">
            <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
                <div className="max-w-2xl">
                    <h2 className="text-3xl font-bold tracking-tight text-[#00171F]">
                        One platform for passengers, operators and insurers
                    </h2>
                    <p className="mt-4 text-lg leading-relaxed text-slate-600">
                        Cover notes are issued and registered when a ticket is sold, so all three
                        parties work from the same record.
                    </p>
                </div>

                <div className="mt-14 grid gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 md:grid-cols-3">
                    {audiences.map(({ icon: Icon, title, description, points, link }) => (
                        <div key={title} className="flex flex-col bg-white p-8">
                            <Icon className="h-6 w-6 text-[#007EA7]" aria-hidden="true" />
                            <h3 className="mt-5 text-lg font-semibold text-[#00171F]">{title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
                            <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                                {points.map((point) => (
                                    <li key={point} className="flex gap-2.5">
                                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                                        {point}
                                    </li>
                                ))}
                            </ul>
                            <Link
                                href={link.href}
                                prefetch={false}
                                className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-medium text-[#007EA7] hover:text-[#003459]"
                            >
                                {link.label}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
