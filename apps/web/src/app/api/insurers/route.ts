import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@tiips/db";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch insurers from local DB
        const insurers = await prisma.user.findMany({
            where: {
                role: "INSURER"
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
                status: true,
                logoUrl: true,
                physicalAddress: true,
                brelaNumber: true,
                tinNumber: true,
                natureOfBusiness: true,
                createdAt: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return NextResponse.json(insurers);
    } catch (error: any) {
        console.error("Error fetching insurers:", error);
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}
