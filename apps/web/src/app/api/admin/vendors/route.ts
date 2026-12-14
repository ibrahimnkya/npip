import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { prisma } from "@tiips/db";
import { callApi, callLocalApi, rowsOf } from "@/lib/api";
import { features } from "@/lib/site";

/*
 * Operators (vendors) in the transport insurance API.
 *   GET  /admin/vendors  list
 *   POST /admin/vendors  register; the response carries client_id and client_secret once
 *
 * Admins signed in with a portal (local) account, as on a showcase server, use the
 * local portal API's operator register instead, as the portal did before production.
 */

/** The API answers in snake_case; the portal uses camelCase. */
function toVendor(v: any) {
    return {
        id: String(v.id ?? v.client_id ?? v.email),
        name: v.name ?? "",
        email: v.email ?? "",
        contactPhone: v.contact_phone ?? v.contactPhone ?? "",
        applicationName: v.application_name ?? v.applicationName ?? "",
        domain: v.domain ?? "",
        clientId: v.client_id ?? v.clientId ?? "",
        clientSecret: v.client_secret ?? v.clientSecret,
        isActive: v.is_active ?? v.isActive ?? (v.status ? String(v.status).toLowerCase() === "active" : true),
        createdAt: v.created_at ?? v.createdAt ?? null,
    };
}

async function adminSession() {
    const session = await getServerSession(authOptions);
    return session?.user.role === "ADMIN" ? session : null;
}

async function adminToken() {
    return (await adminSession())?.user.accessToken ?? null;
}

export async function GET() {
    const session = await adminSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const local = session.user.source === "local";

    const res = local ? await callLocalApi("/admin/vendors", session.user) : await callApi("/admin/vendors", { token: session.user.accessToken });
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status });
    const vendors = rowsOf(res.data).map(toVendor);

    // Mark which operators can sign in to the operator portal.
    let withPortal = new Set<string>();
    try {
        const users = await prisma.user.findMany({
            where: { role: "VENDOR", email: { in: vendors.map((v) => v.email).filter(Boolean) } },
            select: { email: true },
        });
        withPortal = new Set(users.map((u) => u.email.toLowerCase()));
    } catch (error) {
        console.error("Could not read operator portal accounts:", error);
    }
    return NextResponse.json(vendors.map((v) => ({ ...v, portalReady: withPortal.has(v.email.toLowerCase()) })));
}

export async function POST(req: Request) {
    const session = await adminSession();
    const token = session?.user.accessToken;
    if (!session || !token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const showcase = session.user.source === "local";

    const { name, email, contactPhone, applicationName, domain, portalPassword } = await req.json();
    if (!name || !email || !contactPhone) {
        return NextResponse.json({ error: "Enter the operator's name, email address and phone number." }, { status: 400 });
    }
    if (!portalPassword || String(portalPassword).length < 8) {
        return NextResponse.json({ error: "Set a portal password of at least 8 characters." }, { status: 400 });
    }

    const body = { name, email, contact_phone: contactPhone, application_name: applicationName || undefined, domain: domain || undefined };
    const res = showcase
        ? await callLocalApi<any>("/admin/vendors", session.user, { method: "POST", body })
        : await callApi<any>("/admin/vendors", { method: "POST", token, body });
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status });
    const vendor = toVendor(res.data?.vendor ?? res.data);

    // Mirror the operator into the portal database so they can sign in to the
    // operator portal. Production keeps the client secret; it is not stored here.
    let portalReady = true;
    try {
        const local = {
            name: vendor.name || name,
            contactPhone: vendor.contactPhone || contactPhone,
            applicationName: vendor.applicationName || applicationName || "",
            domain: vendor.domain || domain || "",
            clientId: vendor.clientId,
            isActive: true,
        };
        await prisma.vendor.upsert({ where: { email }, update: local, create: { ...local, email, clientSecret: "" } });
        await prisma.user.upsert({
            where: { email },
            // Always the password the admin chose (the local API sets its own default).
            update: {
                role: "VENDOR",
                status: "APPROVED",
                fullName: local.name,
                companyName: local.name,
                phone: local.contactPhone,
                password: bcrypt.hashSync(String(portalPassword), 10),
            },
            create: {
                email,
                password: bcrypt.hashSync(String(portalPassword), 10),
                role: "VENDOR",
                status: "APPROVED",
                fullName: local.name,
                companyName: local.name,
                phone: local.contactPhone,
            },
        });
    } catch (error) {
        portalReady = false;
        console.error("Operator registered on production but not added to the portal:", error);
    }

    return NextResponse.json({ ...vendor, portalReady, showcase }, { status: 201 });
}

export async function PATCH() {
    // Turned off until the API offers PATCH /admin/vendors/{id}.
    if (!features.operatorStatusToggle) return NextResponse.json({ error: "Not available" }, { status: 404 });
    return NextResponse.json({ error: "Not implemented" }, { status: 501 });
}
