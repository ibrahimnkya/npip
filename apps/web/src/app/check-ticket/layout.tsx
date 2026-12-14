import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { features } from "@/lib/site";

export const metadata: Metadata = {
    title: "Verify a ticket",
    description: "Check whether a passenger ticket has valid insurance cover.",
};

export default function CheckTicketLayout({ children }: { children: React.ReactNode }) {
    if (!features.ticketVerification) notFound();
    return children;
}
