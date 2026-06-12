import { NextResponse } from "next/server";
import { prisma } from "@tiips/db";

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const query = searchParams.get("query");

        if (!query) {
            return NextResponse.json({ error: "Missing verification reference" }, { status: 400 });
        }

        const cleanQuery = query.trim();

        const ticket = await prisma.ticket.findFirst({
            where: {
                OR: [
                    { tiraNumber: cleanQuery },
                    { bookingRefId: cleanQuery }
                ]
            },
            include: {
                passengers: true,
                journeys: true,
                insurer: {
                    select: { companyName: true }
                },
                vendor: {
                    select: { name: true }
                }
            }
        });

        if (!ticket) {
            return NextResponse.json({ insured: false, error: "Ticket reference not found" }, { status: 200 });
        }

        return NextResponse.json({
            insured: true,
            ticket: {
                id: ticket.id,
                tiraNumber: ticket.tiraNumber,
                bookingRefId: ticket.bookingRefId,
                ticketIssuedAt: ticket.ticketIssuedAt,
                ticketPrice: ticket.ticketPrice,
                insuranceAmount: ticket.insuranceAmount,
                paymentStatus: ticket.paymentStatus,
                transporterName: ticket.vendor?.name || ticket.companyName,
                insurerName: ticket.insurer?.companyName || "National Passenger Insurance underwriter",
                passengers: ticket.passengers.map(p => ({
                    fullName: p.fullName,
                    seatNumber: p.seatNumber,
                    gender: p.gender,
                    nationality: p.nationality
                })),
                journeys: ticket.journeys.map(j => ({
                    origin: j.origin,
                    destination: j.destination,
                    departureTime: j.departureTime,
                    arrivalTime: j.arrivalTime,
                    busPlateNumber: j.busPlateNumber,
                    classOfService: j.classOfService
                }))
            }
        });
    } catch (error: any) {
        console.error("GET verify ticket error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
