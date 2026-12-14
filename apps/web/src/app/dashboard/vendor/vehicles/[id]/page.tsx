"use client";

import { use } from "react";
import VehicleDetailPage from "@/components/dashboard/VehicleDetailPage";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return <VehicleDetailPage id={decodeURIComponent(id)} role="VENDOR" />;
}
