"use client";

import VehiclesTable from "@/components/dashboard/VehiclesTable";
import { PageHeader, PageSkeleton, UnavailableNotice } from "@/components/dashboard/ui";
import { FormAlert } from "@/components/auth/fields";
import { useRoleList } from "@/components/dashboard/useRoleList";

export default function AdminPassengerVehiclesPage() {
    const { items: vehicles, loading, error, unavailable } = useRoleList("/api/admin/passenger-vehicles", "ADMIN");

    if (loading) return <PageSkeleton stats={0} rows={8} />;

    return (
        <div className="space-y-6">
            <PageHeader title="Vehicles" description="Vehicles registered by transport operators and the insurer covering each one." />
            {error && <FormAlert tone="error">{error}</FormAlert>}
            {unavailable && <UnavailableNotice what="Vehicles" />}
            <VehiclesTable role="ADMIN"
                vehicles={vehicles}
                showOperator
                emptyDescription="Vehicles appear here once operators register them."
            />
        </div>
    );
}
