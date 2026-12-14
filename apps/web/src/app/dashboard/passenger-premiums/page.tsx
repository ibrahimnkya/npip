"use client";

import { TicketIcon as Ticket, UsersIcon as Users, WalletIcon as Wallet } from "@/components/dashboard/icons";
import TicketsTable from "@/components/dashboard/TicketsTable";
import { PageHeader, PageSkeleton, StatCard, formatTZS, UnavailableNotice } from "@/components/dashboard/ui";
import { FormAlert } from "@/components/auth/fields";
import { useRoleList } from "@/components/dashboard/useRoleList";

export default function InsurerPassengerPremiumsPage() {
    const { items: tickets, loading, error, unavailable } = useRoleList("/api/insurer/passenger-premiums", "INSURER");

    if (loading) return <PageSkeleton stats={3} rows={6} />;

    const totalPremium = tickets.reduce((sum, t) => sum + (t.insuranceAmount || 0), 0);
    const totalPassengers = tickets.reduce((sum, t) => sum + (t.passengers?.length || 0), 0);

    return (
        <div className="space-y-6">
            <PageHeader title="Overview" description="Tickets underwritten by your company and the premiums collected on them." />
            {error && <FormAlert tone="error">{error}</FormAlert>}
            {unavailable && <UnavailableNotice what="Tickets" />}
            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard label="Premium collected" value={formatTZS(totalPremium)} icon={Wallet} />
                <StatCard label="Tickets underwritten" value={tickets.length.toLocaleString()} icon={Ticket} />
                <StatCard label="Passengers covered" value={totalPassengers.toLocaleString()} icon={Users} />
            </div>
            <TicketsTable role="INSURER"
                tickets={tickets}
                columns={["operator"]}
                emptyDescription="Tickets appear here once operators issue tickets under your cover."
            />
        </div>
    );
}
