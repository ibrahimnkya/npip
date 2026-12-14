"use client";

import { use } from "react";
import TicketDetailPage from "@/components/dashboard/TicketDetailPage";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return <TicketDetailPage id={decodeURIComponent(id)} role="INSURER" />;
}
