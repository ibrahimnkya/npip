"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { PageHeader, PageSkeleton, Panel } from "@/components/dashboard/ui";
import { PUBLIC_API_BASE_URL } from "@/lib/api";
import { siteContact } from "@/lib/site";
import { cn } from "@/lib/utils";

/*
 * Help for each account type, written for how NPIP works today.
 * Guides for the signed-in role come first; the others stay available below.
 */

type Guide = { id: string; title: string; steps: React.ReactNode[] };

const code = (text: string) => <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[13px] text-[#00171F]">{text}</code>;

const guides: Record<"ADMIN" | "INSURER" | "VENDOR", { label: string; items: Guide[] }> = {
    ADMIN: {
        label: "Administrators",
        items: [
            {
                id: "register-operator",
                title: "Register a transport operator",
                steps: [
                    <>Open Operators and choose Register operator.</>,
                    <>Enter the company name, contact email and phone, and optionally the booking system and its domain.</>,
                    <>Copy the client ID and client secret straight away. The secret is shown only once.</>,
                    <>Send both values to the operator&apos;s technical contact over a secure channel.</>,
                ],
            },
            {
                id: "vehicles",
                title: "Review operators' vehicles",
                steps: [
                    <>Operators add their own vehicles from the operator portal.</>,
                    <>Open Vehicles to see every registered vehicle, its operator and the insurer covering it.</>,
                ],
            },
            {
                id: "insurer-signin",
                title: "Set up an insurer's sign-in",
                steps: [
                    <>Open Insurers and look the company up by TIN.</>,
                    <>If it shows Awaiting registration, choose Set up sign-in and complete the details.</>,
                    <>Share the temporary password with the insurer securely and ask them to sign in.</>,
                ],
            },
        ],
    },
    INSURER: {
        label: "Insurers",
        items: [
            {
                id: "premiums",
                title: "Find a ticket or premium",
                steps: [
                    <>Overview lists every ticket issued under your cover, newest first.</>,
                    <>Search by cover note number, ticket number or operator, then open a row for passengers and journeys.</>,
                ],
            },
            {
                id: "reports",
                title: "Read your reports",
                steps: [
                    <>Reports totals premium, tickets and passengers for the last 3, 6 or 12 months.</>,
                    <>The operator table shows how much of your premium each operator contributes.</>,
                ],
            },
            {
                id: "insurer-registration",
                title: "Why your TIN must be known first",
                steps: [
                    <>Your company is added to NPIP when an operator registers a vehicle you insure, using your TIN.</>,
                    <>If registration says the TIN isn&apos;t found, ask the operator to register the vehicle, or contact NPIP support.</>,
                ],
            },
        ],
    },
    VENDOR: {
        label: "Transport operators",
        items: [
            {
                id: "token",
                title: "Get an access token",
                steps: [
                    <>Send your client ID and secret to {code("POST /auth/token")} with {code('"grant_type": "client_credentials"')}.</>,
                    <>Use the returned {code("access_token")} as a Bearer token on the requests below. Keep the secret on your server.</>,
                ],
            },
            {
                id: "operator-vehicles",
                title: "Register vehicles",
                steps: [
                    <>In the portal, open Vehicles and choose Register vehicle. Your client secret is needed once to submit it.</>,
                    <>Or send each vehicle from your system to {code("POST /vehicles")} with its plate, registration date, make and model.</>,
                    <>Include {code("insurance_company")} with the name and TIN of the insurer covering it.</>,
                ],
            },
            {
                id: "tickets",
                title: "Insure tickets",
                steps: [
                    <>Send every ticket you sell to {code("POST /tickets")} with its passengers and journeys.</>,
                    <>The response includes the TIRA number to print on the ticket.</>,
                    <>Check the cover note with {code("GET /tickets/{bookingRef}/tiramis-status")} until the TIRAMIS reference is set.</>,
                ],
            },
        ],
    },
};

export default function HelpPage() {
    const { data: session, status } = useSession();
    if (status === "loading") return <PageSkeleton stats={0} rows={4} />;

    const role = session?.user?.role as keyof typeof guides | undefined;
    const order = (role && guides[role] ? [role] : []).concat((Object.keys(guides) as (keyof typeof guides)[]).filter((r) => r !== role));

    return (
        <div className="space-y-6">
            <PageHeader title="Help and support" description="Short guides for using NPIP, and how to reach the support team." />

            <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
                <div className="space-y-6">
                    {order.map((r, i) => (
                        <Panel key={r} title={i === 0 && r === role ? `For ${guides[r].label.toLowerCase()}` : guides[r].label}>
                            <div className="divide-y divide-slate-100">
                                {guides[r].items.map((g) => (
                                    <section key={g.id} id={g.id} className="scroll-mt-24 py-5 first:pt-0 last:pb-0">
                                        <h3 className="text-sm font-semibold text-[#00171F]">{g.title}</h3>
                                        <ol className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
                                            {g.steps.map((step, n) => (
                                                <li key={n} className="flex gap-3">
                                                    <span className="w-4 shrink-0 text-right tabular-nums text-slate-400">{n + 1}.</span>
                                                    <span>{step}</span>
                                                </li>
                                            ))}
                                        </ol>
                                    </section>
                                ))}
                            </div>
                        </Panel>
                    ))}
                </div>

                <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
                    <Panel title="Contact support">
                        <dl className="space-y-4 text-sm">
                            {[
                                ["Email", <a key="e" href={`mailto:${siteContact.email}`} className="font-medium text-[#007EA7] hover:text-[#003459]">{siteContact.email}</a>],
                                ["Phone", <a key="p" href={siteContact.phoneHref} className="font-medium text-[#007EA7] hover:text-[#003459]">{siteContact.phone}</a>],
                                ["Hours", siteContact.hours],
                            ].map(([label, value]) => (
                                <div key={label as string}>
                                    <dt className="text-slate-500">{label}</dt>
                                    <dd className="mt-0.5 text-[#00171F]">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    </Panel>
                    <Panel title="API reference">
                        <p className="text-sm text-slate-600">Base URL</p>
                        <code className={cn("mt-1 block break-all rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[13px] text-[#00171F]")}>
                            {PUBLIC_API_BASE_URL}
                        </code>
                        <p className="mt-3 text-sm text-slate-600">
                            Requests and responses use JSON. Send {code("Accept: application/json")} with every request.{" "}
                            <Link href="/terms" className="font-medium text-[#007EA7] hover:text-[#003459]">
                                Terms of use
                            </Link>{" "}
                            apply to all integrations.
                        </p>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
