import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@tiips/db";
import bcrypt from "bcryptjs";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const vendors = await prisma.vendor.findMany({
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json(vendors);
    } catch (error: any) {
        console.error("GET admin/vendors error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { name, email, contactPhone, applicationName, domain } = body;

        if (!name || !email || !contactPhone) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Check if vendor exists
        const existingVendor = await prisma.vendor.findUnique({
            where: { email }
        });
        if (existingVendor) {
            return NextResponse.json({ error: "Vendor email is already registered" }, { status: 400 });
        }

        // Generate client credentials
        const clientId = "cli_" + Math.random().toString(36).substring(2, 12);
        const clientSecret = "sec_" + Math.random().toString(36).substring(2, 18) + Math.random().toString(36).substring(2, 10);

        // Transaction to create vendor and portal user account
        const result = await prisma.$transaction(async (tx) => {
            const vendor = await tx.vendor.create({
                data: {
                    name,
                    email,
                    contactPhone,
                    applicationName: applicationName || "",
                    domain: domain || "",
                    clientId,
                    clientSecret
                }
            });

            const hashedPassword = bcrypt.hashSync("password", 10);
            await tx.user.upsert({
                where: { email },
                update: {
                    role: "VENDOR",
                    fullName: name,
                    phone: contactPhone,
                    status: "APPROVED"
                },
                create: {
                    email,
                    fullName: name,
                    phone: contactPhone,
                    password: hashedPassword,
                    role: "VENDOR",
                    status: "APPROVED"
                }
            });

            return vendor;
        });

        return NextResponse.json(result, { status: 201 });
    } catch (error: any) {
        console.error("POST admin/vendors error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}

// Toggle vendor active state
export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { id, isActive } = body;

        if (!id || isActive === undefined) {
            return NextResponse.json({ error: "Missing vendor ID or active state" }, { status: 400 });
        }

        const vendor = await prisma.vendor.update({
            where: { id },
            data: { isActive }
        });

        return NextResponse.json(vendor);
    } catch (error: any) {
        console.error("PATCH admin/vendors error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}
