import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { prisma } from "@tiips/db";
import { authOptions } from "@/lib/auth";
import { callApi, callLocalApi, rowsOf } from "@/lib/api";

/*
 * Gives an operator that already exists in the production API a sign-in for the
 * operator portal, or resets its password. Nothing is created in production:
 * the operator is looked up there and mirrored into the portal database.
 *   POST { email, password }
 */
export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (session?.user.role !== "ADMIN" || !session.user.accessToken) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { email, password } = await req.json().catch(() => ({}));
    if (!email) return NextResponse.json({ error: "Choose an operator." }, { status: 400 });
    if (!password || String(password).length < 8) {
        return NextResponse.json({ error: "Set a password of at least 8 characters." }, { status: 400 });
    }

    // Only operators registered in production can get a portal sign-in.
    // Portal (showcase) admins work from the local operator register.
    const list =
        session.user.source === "local"
            ? await callLocalApi<any>("/admin/vendors", session.user)
            : await callApi<any>("/admin/vendors", { token: session.user.accessToken });
    if (!list.ok) return NextResponse.json({ error: list.error }, { status: list.status });
    const remote = rowsOf(list.data).find((v: any) => String(v.email ?? "").toLowerCase() === String(email).toLowerCase());
    if (!remote) return NextResponse.json({ error: "This operator is not registered in NPIP." }, { status: 404 });

    const name = remote.name ?? "";
    const contactPhone = remote.contact_phone ?? remote.contactPhone ?? "";
    const clientId = remote.client_id ?? remote.clientId ?? "";
    if (!clientId) return NextResponse.json({ error: "This operator has no client ID in NPIP yet." }, { status: 409 });

    const vendorData = {
        name,
        contactPhone,
        applicationName: remote.application_name ?? remote.applicationName ?? "",
        domain: remote.domain ?? "",
        clientId,
        isActive: true,
    };
    const hash = bcrypt.hashSync(String(password), 10);

    try {
        const existingUser = await prisma.user.findUnique({ where: { email: remote.email } });
        if (existingUser && existingUser.role !== "VENDOR") {
            return NextResponse.json({ error: "This email is already used by another portal account." }, { status: 409 });
        }
        // The client secret stays in production; the portal never stores it.
        await prisma.vendor.upsert({ where: { email: remote.email }, update: vendorData, create: { ...vendorData, email: remote.email, clientSecret: "" } });
        await prisma.user.upsert({
            where: { email: remote.email },
            update: { password: hash, status: "APPROVED", fullName: name, companyName: name, phone: contactPhone },
            create: { email: remote.email, password: hash, role: "VENDOR", status: "APPROVED", fullName: name, companyName: name, phone: contactPhone },
        });
        return NextResponse.json({ ok: true, reset: Boolean(existingUser) });
    } catch (error) {
        console.error("Operator portal access setup failed:", error);
        return NextResponse.json({ error: "The portal account could not be saved. Try again." }, { status: 500 });
    }
}
