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

        const vehicles = await prisma.vehicle.findMany({
            include: {
                vendor: {
                    select: { name: true, email: true }
                },
                insurer: {
                    select: { companyName: true, fullName: true, tinNumber: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json(vehicles);
    } catch (error: any) {
        console.error("GET admin/passenger-vehicles error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}
