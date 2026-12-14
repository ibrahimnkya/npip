import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { callApi } from "@/lib/api";

/** Revokes the API token (POST /admin/logout or /insurer/logout) before the portal session ends. */
export async function POST() {
    const session = await getServerSession(authOptions);
    const role = session?.user.role;
    if (session?.user.accessToken && (role === "ADMIN" || role === "INSURER")) {
        await callApi(role === "ADMIN" ? "/admin/logout" : "/insurer/logout", { method: "POST", token: session.user.accessToken, timeoutMs: 5_000 });
    }
    return NextResponse.json({ ok: true });
}
