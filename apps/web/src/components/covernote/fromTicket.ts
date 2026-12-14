import type { CoverNoteData } from "./CoverNote";

/** Maps a ticket from any portal list (admin, insurer or operator) to cover note data. */
export function coverNoteFromTicket(t: any): CoverNoteData {
    const booking = String(t.bookingStatus || "").toLowerCase();
    return {
        coverNoteNo: t.tiraNumber || "Pending",
        bookingRef: t.bookingRefId || "—",
        issuedAt: t.ticketIssuedAt || t.issuedAt || t.createdAt,
        status: booking === "cancelled" ? "Cancelled" : "Valid",
        operator: t.companyName || t.vendor?.name || "—",
        insurer: t.insurer?.companyName || t.insurer?.fullName || t.insurerName || "—",
        premium: Number(t.insuranceAmount) || 0,
        paymentStatus: t.paymentStatus,
        journeys: (t.journeys || []).map((j: any) => ({
            origin: j.origin,
            destination: j.destination,
            departure: j.departureTime,
            vehicle: j.busPlateNumber,
            classOfService: j.classOfService,
        })),
        passengers: (t.passengers || []).map((p: any) => ({
            name: p.fullName,
            seat: p.seatNumber,
            nationality: p.nationality,
            gender: p.gender,
        })),
    };
}
