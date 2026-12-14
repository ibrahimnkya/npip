"use client";

import PremiumReport from "@/components/dashboard/PremiumReport";
import { FormAlert } from "@/components/auth/fields";
import { PageHeader, PageSkeleton, UnavailableNotice } from "@/components/dashboard/ui";
import { useRoleList } from "@/components/dashboard/useRoleList";

export default function InsurerReportsPage() {
    const { items: tickets, loading, error, unavailable } = useRoleList("/api/insurer/passenger-premiums", "INSURER");

    if (loading) return <PageSkeleton stats={4} rows={5} />;

    return (
        <div className="space-y-6">
            <PageHeader title="Reports" description="Premiums and tickets underwritten by your company." />
            {error && <FormAlert tone="error">{error}</FormAlert>}
            {unavailable ? <UnavailableNotice what="Premium reports" /> : <PremiumReport tickets={tickets} groups={["operator"]} />}
        </div>
    );
}
