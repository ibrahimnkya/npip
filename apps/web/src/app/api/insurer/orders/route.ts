import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { API_URL } from "@/lib/api";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "INSURER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const token = session.user.accessToken;
        const apiUrl = API_URL;

        // Fetch premiums from Express API (acting as orders/declarations in insurer dashboard)
        const res = await fetch(`${apiUrl}/insurer/premiums?per_page=100`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }
        });

        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            return NextResponse.json({ error: errData.error || "Failed to fetch insurer premiums" }, { status: res.status });
        }

        const json = await res.json();
        const rawTickets = json.data?.data || [];

        // Map tickets payload shape into the expected "cargo orders" shape for UI layout compatibility
        const mappedOrders = rawTickets.map((t: any) => ({
            id: t.id,
            orderNumber: t.tira_number || t.id.slice(-6).toUpperCase(),
            status: t.payment_status === "paid" ? "APPROVED" : "PENDING",
            cifValue: t.ticket_price || 0,
            sumInsured: 10000000, // TZS 10,000,000 Max Liability
            currency: "TZS",
            createdAt: t.created_at || new Date().toISOString(),
            policy: {
                id: "1",
                name: "Passenger Travel Cover"
            },
            user: {
                fullName: t.company_name || "Transport Operator"
            },
            invoice: {
                id: t.id,
                amount: t.insurance_amount || 0,
                status: t.payment_status === "paid" ? "PAID" : "UNPAID"
            }
        }));

        return NextResponse.json(mappedOrders);
    } catch (error: any) {
        console.error("Error fetching insurer orders:", error);
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}
