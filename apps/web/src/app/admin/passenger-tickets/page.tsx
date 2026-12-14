"use client";

import TicketsTable from "@/components/dashboard/TicketsTable";
import { PageHeader, PageSkeleton, UnavailableNotice } from "@/components/dashboard/ui";
import { FormAlert } from "@/components/auth/fields";
import { useRoleList } from "@/components/dashboard/useRoleList";

export default function AdminPassengerTicketsPage() {
    const { items: tickets, loading, error, unavailable } = useRoleList("/api/admin/passenger-tickets", "ADMIN");

    if (loading) return <PageSkeleton stats={0} rows={8} />;

    return (
        <div className="space-y-6">
            <PageHeader title="Tickets" description="Every insured passenger ticket submitted by transport operators." />
            {error && <FormAlert tone="error">{error}</FormAlert>}
            {unavailable && <UnavailableNotice what="Tickets" />}
            <TicketsTable role="ADMIN"
                tickets={tickets}
                columns={["operator", "insurer"]}
                emptyDescription="Tickets appear here once operators start requesting cover through the API."
            />
        </div>
    );
}
