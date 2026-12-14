import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { features } from "@/lib/site";

export async function GET(req: Request) {
    if (!features.ticketVerification) {
        return NextResponse.json({ error: "Ticket verification is not available" }, { status: 404 });
    }
    try {
        const { searchParams } = new URL(req.url);
        const query = searchParams.get("query");

        if (!query) {
            return NextResponse.json({ error: "Missing verification reference" }, { status: 400 });
        }

        const apiUrl = API_URL;
        const res = await fetch(`${apiUrl}/tickets/verify?query=${encodeURIComponent(query.trim())}`, {
            headers: {
                "Accept": "application/json"
            }
        });

        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            return NextResponse.json({ error: errData.error || "Verification failed" }, { status: res.status });
        }

        const json = await res.json();
        return NextResponse.json(json.data);
    } catch (error: any) {
        console.error("GET verify ticket error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
