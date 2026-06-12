import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const token = (session?.user as any)?.accessToken;

        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const remoteUrl = `https://marineinsuranceapi.akiliapp.co.tz/api/v1/invoices/${id}`;
        const res = await fetch(remoteUrl, {
            headers: {
                "Accept": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        if (!res.ok) {
            return NextResponse.json({ error: "Invoice not found" }, { status: res.status });
        }

        const json = await res.json();
        const inv = json.data || json;

        // Map remote invoice structure to local
        const mappedInvoice = {
            id: inv.id.toString(),
            orderId: (inv.order_id || 1).toString(),
            invoiceNumber: inv.invoice_number,
            amount: parseFloat(inv.amount || 0),
            status: inv.status?.toUpperCase() || "PENDING",
            createdAt: inv.created_at || new Date().toISOString(),
            order: {
                id: (inv.order_id || 1).toString(),
                status: inv.order?.status?.toUpperCase() || "PENDING",
                proposerName: inv.order?.proposer_name || "Customer",
                cargoDescription: inv.order?.description || "Cargo",
                vesselName: inv.order?.vessel_name || "",
                sumInsured: parseFloat(inv.order?.total_sum_insured || 0)
            },
            payments: inv.payments || []
        };

        return NextResponse.json(mappedInvoice);
    } catch (error: any) {
        console.error("Get invoice error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch invoice" },
            { status: 500 }
        );
    }
}
