import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { callApi, callLocalApi, rowsOf } from "@/lib/api";

/*
 * The insurer's insured tickets, from both sources:
 *   production  GET /insurer/premiums (every page is read)
 *   local       the portal API's /insurer/premiums, for tickets stored in the portal database
 * Tickets in both are listed once, using production's copy.
 */
const PER_PAGE = 100;
const MAX_PAGES = 50;

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "INSURER") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const production: any[] = [];
    let productionError: { error: string | null; status: number } | null = null;
    for (let page = 1; page <= MAX_PAGES; page++) {
        const res = await callApi<any>(`/insurer/premiums?page=${page}&per_page=${PER_PAGE}`, { token: session.user.accessToken });
        if (!res.ok) {
            productionError = { error: res.error, status: res.status };
            break;
        }
        const batch = rowsOf(res.data);
        production.push(...batch);
        const lastPage = Number(res.data?.last_page ?? res.data?.meta?.last_page ?? res.data?.meta?.total_pages ?? page);
        if (batch.length === 0 || page >= lastPage) break;
    }

    const local = await callLocalApi<any>("/insurer/premiums?per_page=1000", session.user);
    if (productionError && !local.ok) {
        return NextResponse.json({ error: productionError.error }, { status: productionError.status });
    }
    if (productionError) console.error("Insurer premiums: production unavailable, showing portal tickets only:", productionError.error);

    const seen = new Set(production.map((t) => t.booking_ref_id).filter(Boolean));
    const rows = [...production, ...rowsOf(local.data).filter((t: any) => !t.booking_ref_id || !seen.has(t.booking_ref_id))];

    return NextResponse.json(
        rows.map((t) => ({
            id: t.id,
            tiraNumber: t.tira_number ?? t.tiramis_reference_number ?? null,
            bookingRefId: t.booking_ref_id,
            ticketPrice: Number(t.ticket_price) || 0,
            insuranceAmount: Number(t.insurance_amount) || 0,
            paymentStatus: t.payment_status,
            paymentMethod: t.payment_method,
            bookingStatus: t.booking_status,
            companyName: t.company_name,
            ticketType: t.ticket_type,
            issuedAt: t.ticket_issued_at ?? null,
            createdAt: t.created_at,
            passengers: t.passengers || [],
            journeys: t.journeys || [],
        }))
    );
}
