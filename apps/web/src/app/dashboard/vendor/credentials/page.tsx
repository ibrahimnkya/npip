"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Check, Eye, EyeOff } from "lucide-react";
import { PUBLIC_API_BASE_URL } from "@/lib/api";
import { siteContact } from "@/lib/site";
import { FormAlert } from "@/components/auth/fields";
import { BusIcon, ClockIcon, CopyIcon, KeyIcon, TicketIcon } from "@/components/dashboard/icons";
import { EmptyState, PageHeader, PageSkeleton, Panel, StatCard, StatusBadge, formatDate, table } from "@/components/dashboard/ui";
import { useRoleList } from "@/components/dashboard/useRoleList";
import { cn } from "@/lib/utils";

type Stats = { clientId?: string; clientSecret?: string; totalTickets?: number; totalVehicles?: number; recentTickets?: { createdAt: string }[] };

const endpoints = [
    { method: "POST", path: "/auth/token", auth: "Client credentials", text: "Exchange your client ID and secret for an access token." },
    { method: "POST", path: "/vehicles", auth: "Access token", text: "Register a vehicle and the insurer that covers it." },
    { method: "POST", path: "/tickets", auth: "Access token", text: "Insure a ticket. Returns the TIRA number to print on it." },
    { method: "GET", path: "/tickets/{bookingRef}/tiramis-status", auth: "Access token", text: "Check whether TIRAMIS has issued the cover note." },
];

type Example = "token" | "ticket";

export default function VendorCredentialsPage() {
    const { data: session, status } = useSession();
    const vehicles = useRoleList("/api/vendor/vehicles", "VENDOR");
    const [stats, setStats] = useState<Stats | null>(null);
    const [statsError, setStatsError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [showSecret, setShowSecret] = useState(false);
    const [copied, setCopied] = useState<string | null>(null);
    const [example, setExample] = useState<Example>("token");

    useEffect(() => {
        if (session?.user?.role !== "VENDOR") return;
        (async () => {
            try {
                const res = await fetch("/api/vendor/stats");
                const data = await res.json().catch(() => ({}));
                if (res.ok) setStats(data);
                else setStatsError(data.error || "Your API details could not be loaded.");
            } catch {
                setStatsError("Your API details could not be loaded. Check your connection and try again.");
            } finally {
                setLoading(false);
            }
        })();
    }, [session]);

    const copy = async (text: string, key: string) => {
        await navigator.clipboard.writeText(text);
        setCopied(key);
        setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000);
    };

    if (status === "loading" || loading || vehicles.loading) return <PageSkeleton stats={4} rows={5} />;

    const clientId = stats?.clientId || "";
    const clientSecret = stats?.clientSecret || "";
    const lastTicket = stats?.recentTickets?.[0]?.createdAt;
    const samplePlate = vehicles.items[0]?.vehicleRegistrationNumber?.replace(/\s+/g, "") || "T123ABC";

    const snippets: Record<Example, string> = {
        token: `curl -X POST ${PUBLIC_API_BASE_URL}/auth/token \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{
    "grant_type": "client_credentials",
    "client_id": "${clientId || "YOUR_CLIENT_ID"}",
    "client_secret": "YOUR_CLIENT_SECRET"
  }'`,
        ticket: `curl -X POST ${PUBLIC_API_BASE_URL}/tickets \\
  -H "Authorization: Bearer ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{
    "bookingRefId": "BOOK-0001",
    "ticketIssuedAt": "2026-12-14 08:10:00",
    "passengers": [{ "fullName": "Passenger name", "seatNumber": "A1" }],
    "journeys": [{
      "origin": "Dar es Salaam",
      "destination": "Arusha",
      "departureTime": "2026-12-15 06:30:00",
      "busPlateNumber": "${samplePlate}"
    }],
    "ticketPrice": 45000,
    "insurance_amount": 1500,
    "paymentStatus": "paid"
  }'`,
    };

    const CopyButton = ({ text, id, label }: { text: string; id: string; label: string }) => (
        <button
            type="button"
            onClick={() => copy(text, id)}
            disabled={!text}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            aria-label={label}
        >
            {copied === id ? <Check className="h-4 w-4 text-emerald-600" /> : <CopyIcon className="h-4 w-4" />}
            {copied === id ? "Copied" : "Copy"}
        </button>
    );

    const valueBox = "flex h-9 min-w-0 flex-1 items-center overflow-x-auto whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-3 font-mono text-[13px] text-[#00171F]";

    return (
        <div className="space-y-6">
            <PageHeader title="API credentials" description="Connect your booking system so every ticket it sells is insured automatically." />
            {statsError && <FormAlert tone="error">{statsError}</FormAlert>}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Credentials"
                    value={clientId ? <StatusBadge tone="success">Issued</StatusBadge> : <StatusBadge tone="warning">Not issued</StatusBadge>}
                    hint={clientId ? "Ready for your booking system" : "Contact NPIP to have them issued"}
                    icon={KeyIcon}
                />
                <StatCard label="Vehicles registered" value={vehicles.items.length.toLocaleString()} hint="Plates your system can submit" icon={BusIcon} />
                <StatCard label="Tickets received" value={(stats?.totalTickets ?? 0).toLocaleString()} hint="Insured through the API" icon={TicketIcon} />
                <StatCard
                    label="Last ticket received"
                    value={lastTicket ? formatDate(lastTicket) : "None yet"}
                    hint={lastTicket ? "Most recent submission" : "Waiting for your first ticket"}
                    icon={ClockIcon}
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
                <div className="space-y-6">
                    <Panel title="Client credentials" description="Keep the secret on your server. Never put it in an app, website code or a shared document.">
                        {clientId ? (
                            <dl className="space-y-5">
                                <div>
                                    <dt className="text-sm font-medium text-[#00171F]">Client ID</dt>
                                    <dd className="mt-1.5 flex gap-2">
                                        <code className={valueBox}>{clientId}</code>
                                        <CopyButton text={clientId} id="client" label="Copy client ID" />
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-[#00171F]">Client secret</dt>
                                    <dd className="mt-1.5">
                                        {clientSecret ? (
                                            <div className="flex gap-2">
                                                <code className={valueBox}>{showSecret ? clientSecret : "•".repeat(Math.min(clientSecret.length, 32))}</code>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowSecret((s) => !s)}
                                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                                                    aria-label={showSecret ? "Hide client secret" : "Show client secret"}
                                                >
                                                    {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                                <CopyButton text={clientSecret} id="secret" label="Copy client secret" />
                                            </div>
                                        ) : (
                                            <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
                                                Shown once when NPIP registered your company. If it has been lost, email{" "}
                                                <a href={`mailto:${siteContact.email}?subject=${encodeURIComponent("Reset API client secret")}`} className="font-medium text-[#007EA7] hover:text-[#003459]">
                                                    {siteContact.email}
                                                </a>{" "}
                                                to have a new one issued.
                                            </p>
                                        )}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-[#00171F]">Base URL</dt>
                                    <dd className="mt-1.5 flex gap-2">
                                        <code className={valueBox}>{PUBLIC_API_BASE_URL}</code>
                                        <CopyButton text={PUBLIC_API_BASE_URL} id="base" label="Copy base URL" />
                                    </dd>
                                </div>
                            </dl>
                        ) : (
                            <EmptyState icon={KeyIcon} title="No credentials yet" description="NPIP issues a client ID and secret when your company is registered." />
                        )}
                    </Panel>

                    <Panel title="Endpoints" description="Send Accept: application/json with every request." bodyClassName="p-0">
                        <ul className="divide-y divide-slate-100">
                            {endpoints.map((e) => (
                                <li key={e.path} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:gap-4">
                                    <span
                                        className={cn(
                                            "inline-flex w-14 shrink-0 justify-center rounded px-1.5 py-0.5 font-mono text-xs font-semibold",
                                            e.method === "GET" ? "bg-sky-50 text-sky-800" : "bg-emerald-50 text-emerald-800"
                                        )}
                                    >
                                        {e.method}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <code className="break-all font-mono text-[13px] text-[#00171F]">{e.path}</code>
                                        <p className="mt-0.5 text-sm text-slate-600">{e.text}</p>
                                    </div>
                                    <span className="shrink-0 text-xs text-slate-500">{e.auth}</span>
                                </li>
                            ))}
                        </ul>
                    </Panel>

                    <Panel
                        title="Quick start"
                        bodyClassName="p-0"
                        actions={
                            <div role="group" aria-label="Example" className="inline-flex rounded-md border border-slate-200 bg-white p-0.5">
                                {(["token", "ticket"] as Example[]).map((k) => (
                                    <button
                                        key={k}
                                        type="button"
                                        onClick={() => setExample(k)}
                                        aria-pressed={example === k}
                                        className={cn(
                                            "rounded px-3 py-1.5 text-sm font-medium",
                                            example === k ? "bg-[#003459] text-white" : "text-slate-600 hover:bg-slate-50"
                                        )}
                                    >
                                        {k === "token" ? "1. Get a token" : "2. Insure a ticket"}
                                    </button>
                                ))}
                            </div>
                        }
                    >
                        <div className="relative">
                            <pre className="overflow-x-auto rounded-b-lg bg-[#00171F] p-5 font-mono text-[13px] leading-relaxed text-slate-100">{snippets[example]}</pre>
                            <button
                                type="button"
                                onClick={() => copy(snippets[example], "snippet")}
                                className="absolute right-3 top-3 inline-flex h-8 items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/20"
                            >
                                {copied === "snippet" ? <Check className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
                                {copied === "snippet" ? "Copied" : "Copy"}
                            </button>
                        </div>
                    </Panel>
                </div>

                <Panel
                    title={`Vehicles (${vehicles.items.length})`}
                    description="Use these plates in journeys[].busPlateNumber. Tickets on other plates are rejected."
                    bodyClassName="p-0"
                    className="xl:self-start"
                    actions={
                        <Link href="/dashboard/vendor/vehicles?new=1" className="text-sm font-medium text-[#007EA7] hover:text-[#003459]">
                            Add
                        </Link>
                    }
                >
                    {vehicles.items.length > 0 ? (
                        <div className={table.wrapper}>
                            <table className={table.table}>
                                <thead className={table.head}>
                                    <tr>
                                        <th className={table.th}>Plate</th>
                                        <th className={table.th}>Insurer</th>
                                        <th className={table.th}>
                                            <span className="sr-only">Copy</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {vehicles.items.map((v: any) => {
                                        const plate = String(v.vehicleRegistrationNumber || "").replace(/\s+/g, "");
                                        return (
                                            <tr key={v.id} className={table.row}>
                                                <td className={`${table.td} font-mono text-xs font-medium`}>
                                                    <Link href={`/dashboard/vendor/vehicles/${encodeURIComponent(v.id)}`} className="text-[#007EA7] hover:underline">
                                                        {plate}
                                                    </Link>
                                                </td>
                                                <td className={`${table.td} text-slate-600`}>{v.insurer?.companyName || v.insurer?.fullName || "—"}</td>
                                                <td className={`${table.td} text-right`}>
                                                    <button
                                                        type="button"
                                                        onClick={() => copy(plate, `plate-${v.id}`)}
                                                        className="text-slate-400 hover:text-[#003459]"
                                                        aria-label={`Copy plate ${plate}`}
                                                    >
                                                        {copied === `plate-${v.id}` ? <Check className="h-4 w-4 text-emerald-600" /> : <CopyIcon className="h-4 w-4" />}
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <EmptyState icon={BusIcon} title="No vehicles yet" description="Register a vehicle before submitting tickets for it." />
                    )}
                </Panel>
            </div>
        </div>
    );
}
