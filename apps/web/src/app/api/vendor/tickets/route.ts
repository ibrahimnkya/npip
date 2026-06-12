import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@tiips/db";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user.email || session.user.role !== "VENDOR") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const vendor = await prisma.vendor.findUnique({
            where: { email: session.user.email }
        });

        if (!vendor) {
            return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
        }

        const tickets = await prisma.ticket.findMany({
            where: { vendorId: vendor.id },
            include: {
                passengers: true,
                journeys: true,
                insurer: {
                    select: { companyName: true, fullName: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json(tickets);
    } catch (error: any) {
        console.error("GET vendor/tickets error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}
