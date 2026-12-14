import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@tiips/db";
import { authOptions } from "@/lib/auth";
import { callApi, callLocalApi } from "@/lib/api";

/*
 * Operator vehicles.
 *   GET  lists them from the local portal API (production cannot list vehicles yet).
 *   POST registers the vehicle on production with the operator's credentials,
 *        then records it locally so it appears in the list.
 */
export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "VENDOR") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const res = await callLocalApi("/vehicles", session.user);
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status === 404 ? 502 : res.status });
    return NextResponse.json(res.data);
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "VENDOR" || !session.user.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const b = await req.json().catch(() => ({}));
    const required = [b.vehicleRegistrationNumber, b.vehicleRegistrationDate, b.vehicleMake, b.vehicleModel, b.insurerName, b.insurerTin, b.clientSecret];
    if (required.some((v) => !String(v ?? "").trim())) return NextResponse.json({ error: "Fill in every field." }, { status: 400 });

    const vendor = await prisma.vendor.findUnique({ where: { email: session.user.email } });
    if (!vendor?.clientId) return NextResponse.json({ error: "Your API client ID is not set up yet. Contact NPIP support." }, { status: 400 });

    const token = await callApi<any>("/auth/token", {
        method: "POST",
        body: { grant_type: "client_credentials", client_id: vendor.clientId, client_secret: String(b.clientSecret).trim() },
    });
    if (!token.ok || !token.data?.access_token) return NextResponse.json({ error: "The client secret is not valid." }, { status: 401 });

    const vehicle = {
        vehicleRegistrationNumber: String(b.vehicleRegistrationNumber).replace(/\s+/g, "").toUpperCase(),
        vehicleRegistrationDate: `${b.vehicleRegistrationDate} 00:00:00`,
        vehicleMake: String(b.vehicleMake).trim(),
        vehicleModel: String(b.vehicleModel).trim(),
        insurance_company: { name: String(b.insurerName).trim(), tin: String(b.insurerTin).trim() },
    };

    const production = await callApi<any>("/vehicles", { method: "POST", token: token.data.access_token, body: vehicle });
    if (!production.ok) return NextResponse.json({ error: production.error }, { status: production.status });

    // Keep the portal's list in step; production already holds the vehicle.
    const local = await callLocalApi("/vehicles", session.user, { method: "POST", body: vehicle });
    if (!local.ok) console.error("Vehicle saved on production but not in the portal list:", local.error);

    return NextResponse.json({ vehicle: production.data, listed: local.ok }, { status: 201 });
}
