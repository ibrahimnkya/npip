"use client";

import PremiumReport from "@/components/dashboard/PremiumReport";
import { FormAlert } from "@/components/auth/fields";
import { PageHeader, PageSkeleton, UnavailableNotice } from "@/components/dashboard/ui";
import { useRoleList } from "@/components/dashboard/useRoleList";

export default function AdminReportsPage() {
    const { items: tickets, loading, error, unavailable } = useRoleList("/api/admin/passenger-tickets", "ADMIN");

    if (loading) return <PageSkeleton stats={4} rows={5} />;

    return (
        <div className="space-y-6">
            <PageHeader title="Reports" description="Premiums and insured tickets across all operators and insurers." />
            {error && <FormAlert tone="error">{error}</FormAlert>}
            {unavailable ? <UnavailableNotice what="Ticket reports" /> : <PremiumReport tickets={tickets} groups={["operator", "insurer"]} />}
        </div>
    );
}
