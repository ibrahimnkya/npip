import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@tiips/db";
import bcrypt from "bcryptjs";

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

        const vehicles = await prisma.vehicle.findMany({
            where: { vendorId: vendor.id },
            include: {
                insurer: {
                    select: { companyName: true, fullName: true, tinNumber: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json(vehicles);
    } catch (error: any) {
        console.error("GET vendor/vehicles error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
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

        const body = await req.json();
        const { vehicleRegistrationNumber, vehicleRegistrationDate, vehicleMake, vehicleModel, insurerTin, insurerName } = body;

        if (!vehicleRegistrationNumber || !vehicleRegistrationDate || !insurerTin) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Find or create insurer stub
        let insurer = await prisma.user.findFirst({
            where: { tinNumber: insurerTin, role: "INSURER" }
        });

        if (!insurer) {
            insurer = await prisma.user.create({
                data: {
                    fullName: insurerName || "Insurer Stub",
                    companyName: insurerName || "Insurer Stub",
                    email: `stub-${insurerTin}-${Math.random().toString(36).substring(2, 6)}@example.com`,
                    password: bcrypt.hashSync("password", 10),
                    phone: "+255000000000",
                    role: "INSURER",
                    tinNumber: insurerTin,
                    status: "PENDING"
                }
            });
        }

        // Create vehicle
        const vehicle = await prisma.vehicle.upsert({
            where: { vehicleRegistrationNumber },
            update: {
                vehicleRegistrationDate: new Date(vehicleRegistrationDate),
                vehicleMake,
                vehicleModel,
                insurerId: insurer.id,
                vendorId: vendor.id
            },
            create: {
                vehicleRegistrationNumber,
                vehicleRegistrationDate: new Date(vehicleRegistrationDate),
                vehicleMake,
                vehicleModel,
                insurerId: insurer.id,
                vendorId: vendor.id
            }
        });

        return NextResponse.json(vehicle, { status: 201 });
    } catch (error: any) {
        console.error("POST vendor/vehicles error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}
