import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { API_URL } from "@/lib/api";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "INSURER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const token = session.user.accessToken;
        const apiUrl = API_URL;

        // Fetch insurer statistics from Express API
        const res = await fetch(`${apiUrl}/insurer/stats`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }
        });

        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            return NextResponse.json({ error: errData.error || "Failed to fetch stats" }, { status: res.status });
        }

        const json = await res.json();
        return NextResponse.json(json.data);

    } catch (error: any) {
        console.error("Error fetching insurer stats:", error);
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}
