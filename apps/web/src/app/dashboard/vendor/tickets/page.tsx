"use client";

import TicketsTable from "@/components/dashboard/TicketsTable";
import { PageHeader, PageSkeleton, UnavailableNotice } from "@/components/dashboard/ui";
import { FormAlert } from "@/components/auth/fields";
import { useRoleList } from "@/components/dashboard/useRoleList";

export default function VendorTicketsPage() {
    const { items: tickets, loading, error, unavailable } = useRoleList("/api/vendor/tickets", "VENDOR");

    if (loading) return <PageSkeleton stats={0} rows={8} />;

    return (
        <div className="space-y-6">
            <PageHeader title="Tickets" description="Tickets your booking system has insured, with their cover notes." />
            {error && <FormAlert tone="error">{error}</FormAlert>}
            {unavailable && <UnavailableNotice what="Tickets" />}
            <TicketsTable role="VENDOR"
                tickets={tickets}
                columns={["insurer", "status"]}
                emptyDescription="Tickets appear here as soon as your booking system requests cover through the API."
            />
        </div>
    );
}
