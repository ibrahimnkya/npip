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

        const totalTickets = await prisma.ticket.count({
            where: { vendorId: vendor.id }
        });

        const totalPremiumResult = await prisma.ticket.aggregate({
            where: { vendorId: vendor.id },
            _sum: { insuranceAmount: true }
        });
        const totalPremium = totalPremiumResult._sum.insuranceAmount || 0;

        const totalVehicles = await prisma.vehicle.count({
            where: { vendorId: vendor.id }
        });

        // Fetch recent tickets
        const recentTickets = await prisma.ticket.findMany({
            where: { vendorId: vendor.id },
            take: 5,
            include: {
                passengers: true,
                journeys: true
            },
            orderBy: { createdAt: "desc" }
        });

        // Aggregate monthly premium trends for chart (last 6 months)
        const tickets = await prisma.ticket.findMany({
            where: {
                vendorId: vendor.id,
                createdAt: {
                    gte: new Date(new Date().setMonth(new Date().getMonth() - 5))
                }
            },
            select: {
                createdAt: true,
                insuranceAmount: true
            }
        });

        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyDataMap: { [key: string]: { name: string, premium: number, tickets: number } } = {};

        // Prepopulate past 6 months
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const mName = months[d.getMonth()];
            monthlyDataMap[mName] = { name: mName, premium: 0, tickets: 0 };
        }

        tickets.forEach((t) => {
            const mName = months[new Date(t.createdAt).getMonth()];
            if (monthlyDataMap[mName]) {
                monthlyDataMap[mName].premium += t.insuranceAmount;
                monthlyDataMap[mName].tickets += 1;
            }
        });

        const chartData = Object.values(monthlyDataMap);

        return NextResponse.json({
            clientId: vendor.clientId,
            clientSecret: vendor.clientSecret,
            totalTickets,
            totalPremium,
            totalVehicles,
            recentTickets: recentTickets.map((t) => ({
                id: t.id,
                tiraNumber: t.tiraNumber,
                bookingRefId: t.bookingRefId,
                passengersCount: t.passengers.length,
                insuranceAmount: t.insuranceAmount,
                createdAt: t.createdAt,
                status: t.bookingStatus
            })),
            chartData
        });
    } catch (error: any) {
        console.error("GET vendor/stats error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}
