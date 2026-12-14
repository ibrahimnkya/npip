/*
 * Joins an operator's vehicles with their tickets. A ticket belongs to a
 * vehicle when one of its journeys names the vehicle's plate number.
 */

export const normalizePlate = (plate?: string | null) => (plate || "").replace(/\s+/g, "").toUpperCase();

export type VehicleActivity = {
    id: string;
    plate: string;
    makeModel: string;
    insurer: string;
    insurerTin: string;
    registeredAt: string | null;
    tickets: number;
    passengers: number;
    premium: number;
    lastTrip: Date | null;
};

export function vehicleActivity(vehicles: any[], tickets: any[]): VehicleActivity[] {
    const rows = new Map<string, VehicleActivity>();
    for (const v of vehicles) {
        const plate = normalizePlate(v.vehicleRegistrationNumber);
        rows.set(plate, {
            id: String(v.id ?? plate),
            plate: v.vehicleRegistrationNumber || plate,
            makeModel: [v.vehicleMake, v.vehicleModel].filter(Boolean).join(" ") || "—",
            insurer: v.insurer?.companyName || v.insurer?.fullName || "—",
            insurerTin: v.insurer?.tinNumber || v.insurer?.tin || "",
            registeredAt: v.vehicleRegistrationDate ?? v.createdAt ?? null,
            tickets: 0,
            passengers: 0,
            premium: 0,
            lastTrip: null,
        });
    }

    for (const t of tickets) {
        const plates = new Set<string>((t.journeys || []).map((j: any) => normalizePlate(j.busPlateNumber)).filter(Boolean));
        for (const plate of plates) {
            const row = rows.get(plate);
            if (!row) continue;
            row.tickets += 1;
            row.passengers += t.passengers?.length || 0;
            row.premium += Number(t.insuranceAmount) || 0;
            const departures = (t.journeys || [])
                .filter((j: any) => normalizePlate(j.busPlateNumber) === plate && j.departureTime)
                .map((j: any) => new Date(j.departureTime));
            const when = departures.length ? new Date(Math.max(...departures.map((d: Date) => d.getTime()))) : t.createdAt ? new Date(t.createdAt) : null;
            if (when && (!row.lastTrip || when > row.lastTrip)) row.lastTrip = when;
        }
    }

    return [...rows.values()].sort((a, b) => b.premium - a.premium || b.tickets - a.tickets || a.plate.localeCompare(b.plate));
}
