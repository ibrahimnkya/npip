import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@tiips/db";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user.email || session.user.role !== "INSURER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Find insurer user profile
        const insurer = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (!insurer) {
            return NextResponse.json({ error: "Insurer profile not found" }, { status: 404 });
        }

        const tickets = await prisma.ticket.findMany({
            where: { insurerId: insurer.id },
            include: {
                passengers: true,
                journeys: true,
                vendor: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json(tickets);
    } catch (error: any) {
        console.error("GET insurer/passenger-premiums error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}
