"use client";

import { useMemo } from "react";
import { FormAlert } from "@/components/auth/fields";
import { BusIcon, ClockIcon, TicketIcon, UsersIcon, WalletIcon } from "./icons";
import { EmptyState, PageSkeleton, Panel, StatCard, formatDate, formatTZS } from "./ui";
import { useRoleList } from "./useRoleList";
import { portalRoutes, type PortalRole } from "./portalRoutes";
import TicketsTable from "./TicketsTable";
import { BackLink } from "./TicketDetailPage";
import { normalizePlate } from "./vehicleActivity";

/* A single vehicle: its registration, insurer and every ticket insured on it. */
export default function VehicleDetailPage({ id, role }: { id: string; role: Extract<PortalRole, "ADMIN" | "VENDOR"> }) {
    const routes = portalRoutes[role];
    const vehicles = useRoleList(routes.vehicles!.api, role);
    const tickets = useRoleList(routes.tickets.api, role);

    const vehicle = useMemo(() => vehicles.items.find((v: any) => String(v.id) === id), [vehicles.items, id]);

    const onVehicle = useMemo(() => {
        const plate = normalizePlate(vehicle?.vehicleRegistrationNumber || "");
        if (!plate) return [];
        return tickets.items
            // Same plate, and (where both are known) the same operator: two operators can't share a vehicle.
            .filter((t: any) => {
                const owner = vehicle?.vendorId ?? vehicle?.vendor?.id;
                const seller = t.vendorId ?? t.vendor?.id;
                if (owner && seller && owner !== seller) return false;
                return (t.journeys || []).some((j: any) => normalizePlate(j.busPlateNumber || "") === plate);
            })
            .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [vehicle, tickets.items]);

    if (vehicles.loading || tickets.loading) return <PageSkeleton stats={4} rows={6} />;

    const back = <BackLink href={routes.vehicles!.base}>Back to vehicles</BackLink>;

    if (!vehicle) {
        return (
            <div className="space-y-6">
                {back}
                {vehicles.error && <FormAlert tone="error">{vehicles.error}</FormAlert>}
                <div className="rounded-lg border border-slate-200 bg-white">
                    <EmptyState icon={BusIcon} title="Vehicle not found" description="It may have been removed, or it belongs to a different operator." />
                </div>
            </div>
        );
    }

    const premium = onVehicle.reduce((s: number, t: any) => s + (Number(t.insuranceAmount) || 0), 0);
    const passengers = onVehicle.reduce((s: number, t: any) => s + (t.passengers?.length || 0), 0);
    const lastTrip = onVehicle[0]?.createdAt;
    const insurer = vehicle.insurer?.companyName || vehicle.insurer?.fullName || "—";
    const makeModel = [vehicle.vehicleMake, vehicle.vehicleModel].filter(Boolean).join(" ") || "—";

    const details: [string, React.ReactNode][] = [
        ["Registration no.", <span key="p" className="font-mono">{vehicle.vehicleRegistrationNumber}</span>],
        ["Make and model", makeModel],
        ["Registration date", formatDate(vehicle.vehicleRegistrationDate)],
        ...(role === "ADMIN" ? ([["Operator", vehicle.vendor?.name || "—"]] as [string, React.ReactNode][]) : []),
        ["Insurer", insurer],
        ["Insurer TIN", <span key="t" className="font-mono">{vehicle.insurer?.tinNumber || "—"}</span>],
        ["Added to NPIP", formatDate(vehicle.createdAt)],
    ];

    return (
        <div className="space-y-6">
            <div className="border-b border-slate-200 pb-6">
                {back}
                <h1 className="mt-3 font-mono text-2xl font-semibold tracking-tight text-[#00171F]">{vehicle.vehicleRegistrationNumber}</h1>
                <p className="mt-1 text-sm text-slate-600">
                    {makeModel} · insured by {insurer}
                </p>
            </div>

            {tickets.error && <FormAlert tone="error">{tickets.error}</FormAlert>}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Tickets insured" value={onVehicle.length.toLocaleString()} icon={TicketIcon} />
                <StatCard label="Passengers covered" value={passengers.toLocaleString()} icon={UsersIcon} />
                <StatCard label="Premium" value={formatTZS(premium)} icon={WalletIcon} />
                <StatCard label="Last trip" value={lastTrip ? formatDate(lastTrip) : "None yet"} icon={ClockIcon} />
            </div>

            <Panel title="Vehicle details">
                <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    {details.map(([k, v]) => (
                        <div key={k}>
                            <dt className="text-slate-500">{k}</dt>
                            <dd className="mt-0.5 font-medium text-[#00171F]">{v}</dd>
                        </div>
                    ))}
                </dl>
            </Panel>

            <div>
                <div className="min-w-0">
                    <TicketsTable
                        role={role}
                        tickets={onVehicle}
                        title={`Tickets on this vehicle (${onVehicle.length.toLocaleString()})`}
                        columns={["status"]}
                        emptyTitle="No tickets on this vehicle yet"
                        emptyDescription="Tickets appear here when a journey uses this plate number."
                    />
                </div>
            </div>
        </div>
    );
}
