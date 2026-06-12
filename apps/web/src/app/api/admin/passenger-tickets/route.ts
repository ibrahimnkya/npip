import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@tiips/db";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const tickets = await prisma.ticket.findMany({
            include: {
                passengers: true,
                journeys: true,
                vendor: {
                    select: { name: true }
                },
                insurer: {
                    select: { companyName: true, fullName: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json(tickets);
    } catch (error: any) {
        console.error("GET admin/passenger-tickets error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}
