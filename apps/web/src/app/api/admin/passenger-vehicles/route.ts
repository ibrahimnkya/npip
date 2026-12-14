import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { callLocalApi } from "@/lib/api";

// All registered vehicles. Served by the local portal API: production has no endpoint for it yet.
export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const res = await callLocalApi("/admin/passenger-vehicles", session.user);
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status === 404 ? 502 : res.status });
    return NextResponse.json(res.data);
}
