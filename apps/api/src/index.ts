import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { prisma } from "@tiips/db";

dotenv.config({ path: "../../.env" });

const app = express();
const port = process.env.PORT || 3001;
const JWT_SECRET = process.env.NEXTAUTH_SECRET || "changeme";

app.use(cors());
app.use(express.json());

// Helper to seed a default admin user on startup if none exists
async function seedDefaultAdmin() {
    try {
        const adminExists = await prisma.user.findFirst({
            where: { role: "ADMIN" }
        });
        if (!adminExists) {
            await prisma.user.create({
                data: {
                    email: "admin@example.com",
                    fullName: "System Administrator",
                    phone: "+255000000000",
                    role: "ADMIN",
                    password: bcrypt.hashSync("changeme", 10),
                    status: "APPROVED"
                }
            });
            console.log("Default admin user seeded: admin@example.com / changeme");
        }
    } catch (e) {
        console.error("Failed to seed default admin:", e);
    }
}
seedDefaultAdmin();

// Middleware: Authenticate Admin or Insurer via JWT
const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ success: false, error: "Access token required" });
    }

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
        if (err) {
            return res.status(403).json({ success: false, error: "Invalid or expired token" });
        }
        req.user = decoded;
        next();
    });
};

// Middleware: Authenticate Vendor via JWT (signed with vendor payload)
const authenticateVendor = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ success: false, error: "Vendor access token required" });
    }

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
        if (err) {
            return res.status(403).json({ success: false, error: "Invalid or expired vendor token" });
        }
        if (decoded.role !== "VENDOR") {
            return res.status(403).json({ success: false, error: "Unauthorized role" });
        }
        req.vendor = decoded;
        next();
    });
};

// Health check
app.get("/health", (req, res) => {
    res.json({ status: "ok", service: "TIIPS Passenger Insurance API" });
});

// GET database test endpoint
app.get("/api/test-db", async (req, res) => {
    try {
        const userCount = await prisma.user.count();
        res.json({ success: true, userCount });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================================
// 1. SUPER ADMIN ENDPOINTS
// ==========================================

// Super Admin: Login
app.post("/api/v1/admin/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, error: "Email and password are required" });
        }

        const user = await prisma.user.findFirst({
            where: { email, role: "ADMIN" }
        });

        if (!user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ success: false, error: "Invalid admin credentials" });
        }

        // Generate token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, fullName: user.fullName },
            JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.json({
            success: true,
            data: {
                token,
                admin: {
                    id: user.id,
                    email: user.email,
                    fullName: user.fullName
                }
            }
        });
    } catch (error: any) {
        res.status(550).json({ success: false, error: error.message });
    }
});

// Super Admin: Register Vendor
app.post("/api/v1/admin/vendors", authenticateToken, async (req: any, res) => {
    try {
        // Only allow ADMIN to register vendor
        if (req.user.role !== "ADMIN") {
            return res.status(403).json({ success: false, error: "Requires administrator privileges" });
        }

        const { name, email, contact_phone, application_name, domain } = req.body;
        if (!name || !email || !contact_phone) {
            return res.status(400).json({ success: false, error: "Missing required fields" });
        }

        // Generate client credentials
        const clientId = "cli_" + Math.random().toString(36).substring(2, 12);
        const clientSecret = "sec_" + Math.random().toString(36).substring(2, 18) + Math.random().toString(36).substring(2, 10);

        // Check if vendor email exists
        const existingVendor = await prisma.vendor.findUnique({
            where: { email }
        });
        if (existingVendor) {
            return res.status(400).json({ success: false, error: "Vendor email is already registered" });
        }

        // Create Vendor record
        const vendor = await prisma.vendor.create({
            data: {
                name,
                email,
                contactPhone: contact_phone,
                applicationName: application_name || "",
                domain: domain || "",
                clientId,
                clientSecret
            }
        });

        // Create matching User portal login credentials
        const hashedPassword = bcrypt.hashSync("password", 10); // default portal password
        await prisma.user.upsert({
            where: { email },
            update: {
                role: "VENDOR",
                fullName: name,
                phone: contact_phone,
                status: "APPROVED"
            },
            create: {
                email,
                fullName: name,
                phone: contact_phone,
                password: hashedPassword,
                role: "VENDOR",
                status: "APPROVED"
            }
        });

        res.status(201).json({
            success: true,
            data: {
                vendor: {
                    id: vendor.id,
                    name: vendor.name,
                    email: vendor.email,
                    contact_phone: vendor.contactPhone,
                    application_name: vendor.applicationName,
                    domain: vendor.domain,
                    client_id: vendor.clientId,
                    client_secret: vendor.clientSecret
                }
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Super Admin: List Vendors
app.get("/api/v1/admin/vendors", authenticateToken, async (req: any, res) => {
    try {
        if (req.user.role !== "ADMIN") {
            return res.status(403).json({ success: false, error: "Requires administrator privileges" });
        }

        const vendors = await prisma.vendor.findMany({
            orderBy: { createdAt: "desc" }
        });

        res.json({
            success: true,
            data: vendors.map(v => ({
                id: v.id,
                name: v.name,
                email: v.email,
                contact_phone: v.contactPhone,
                application_name: v.applicationName,
                domain: v.domain,
                client_id: v.clientId,
                is_active: v.isActive
            }))
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================================
// 2. VENDOR AUTH / JWT FLOW
// ==========================================

// Vendor: Obtain JWT (client credentials grant)
app.post("/api/v1/auth/token", async (req, res) => {
    try {
        const { grant_type, client_id, client_secret } = req.body;

        if (grant_type !== "client_credentials") {
            return res.status(400).json({ success: false, error: "Unsupported grant_type" });
        }

        if (!client_id || !client_secret) {
            return res.status(400).json({ success: false, error: "client_id and client_secret are required" });
        }

        const vendor = await prisma.vendor.findUnique({
            where: { clientId: client_id }
        });

        if (!vendor || vendor.clientSecret !== client_secret) {
            return res.status(401).json({ success: false, error: "Invalid client credentials" });
        }

        if (!vendor.isActive) {
            return res.status(403).json({ success: false, error: "Vendor account is inactive" });
        }

        // Generate Vendor JWT
        const token = jwt.sign(
            { id: vendor.id, name: vendor.name, email: vendor.email, role: "VENDOR" },
            JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            success: true,
            data: {
                access_token: token,
                token_type: "Bearer",
                expires_in: 3600
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================================
// 3. VEHICLE REGISTRATION (VENDOR CALLS)
// ==========================================

// Vendor: Submit Vehicle (resolves/stubs insurer by TIN)
app.post("/api/v1/vehicles", authenticateVendor, async (req: any, res) => {
    try {
        const { vehicleRegistrationNumber, vehicleRegistrationDate, vehicleMake, vehicleModel, insurance_company } = req.body;

        if (!vehicleRegistrationNumber || !vehicleRegistrationDate || !insurance_company?.tin) {
            return res.status(400).json({ success: false, error: "Missing registration details or insurer company TIN" });
        }

        const vendorId = req.vendor.id;
        const tin = insurance_company.tin;
        const insurerName = insurance_company.name || "Stub Insurer Company";

        // Find or create stub Insurer User by TIN
        let insurer = await prisma.user.findFirst({
            where: { tinNumber: tin, role: "INSURER" }
        });

        if (!insurer) {
            insurer = await prisma.user.create({
                data: {
                    fullName: insurerName,
                    email: `stub-${tin}-${Math.random().toString(36).substring(2, 6)}@example.com`,
                    password: bcrypt.hashSync("password", 10), // default temporary password
                    phone: "+255000000000",
                    role: "INSURER",
                    tinNumber: tin,
                    status: "PENDING" // pending complete registration
                }
            });
        }

        // Upsert vehicle
        const vehicle = await prisma.vehicle.upsert({
            where: { vehicleRegistrationNumber },
            update: {
                vehicleRegistrationDate: new Date(vehicleRegistrationDate),
                vehicleMake,
                vehicleModel,
                insurerId: insurer.id,
                vendorId
            },
            create: {
                vehicleRegistrationNumber,
                vehicleRegistrationDate: new Date(vehicleRegistrationDate),
                vehicleMake,
                vehicleModel,
                insurerId: insurer.id,
                vendorId
            }
        });

        res.status(201).json({
            success: true,
            data: {
                vehicle: {
                    id: vehicle.id,
                    vehicleRegistrationNumber: vehicle.vehicleRegistrationNumber,
                    vehicleRegistrationDate: vehicle.vehicleRegistrationDate,
                    vehicleMake: vehicle.vehicleMake,
                    vehicleModel: vehicle.vehicleModel,
                    insurerId: vehicle.insurerId,
                    vendorId: vehicle.vendorId
                }
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================================
// 4. INSURER ENDPOINTS
// ==========================================

// Insurer: Lookup stub by TIN (before registration is complete)
app.get("/api/v1/insurer/lookup/:tin", async (req, res) => {
    try {
        const { tin } = req.params;

        const insurer = await prisma.user.findFirst({
            where: { tinNumber: tin, role: "INSURER" }
        });

        if (!insurer) {
            return res.status(404).json({
                success: false,
                error: "No insurer stub profile found for this TIN. Submit a vehicle under this insurer TIN first."
            });
        }

        res.json({
            success: true,
            data: {
                tin: insurer.tinNumber,
                name: insurer.companyName || insurer.fullName,
                registered: insurer.status === "APPROVED"
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Insurer: Complete Registration
app.post("/api/v1/insurer/register", async (req, res) => {
    try {
        const {
            tin,
            name,
            contact_person_name,
            company_email,
            contact_person_phone,
            registration_number,
            address,
            description,
            password,
            password_confirmation
        } = req.body;

        if (!tin || !name || !company_email || !password || !password_confirmation) {
            return res.status(400).json({ success: false, error: "Missing required registration details" });
        }

        if (password !== password_confirmation) {
            return res.status(400).json({ success: false, error: "Passwords do not match" });
        }

        // Find the insurer stub created by vehicle registration
        const stub = await prisma.user.findFirst({
            where: { tinNumber: tin, role: "INSURER" }
        });

        if (!stub) {
            return res.status(400).json({ success: false, error: "No stub insurer found for this TIN. Register vehicles first." });
        }

        // Check if company_email is taken by a different user
        const otherUser = await prisma.user.findUnique({
            where: { email: company_email }
        });
        if (otherUser && otherUser.id !== stub.id) {
            return res.status(400).json({ success: false, error: "Company email is already in use" });
        }

        // Complete registration
        const updatedInsurer = await prisma.user.update({
            where: { id: stub.id },
            data: {
                email: company_email,
                fullName: contact_person_name,
                companyName: name,
                phone: contact_person_phone || "+255000000000",
                brelaNumber: registration_number,
                physicalAddress: address,
                natureOfBusiness: description,
                password: bcrypt.hashSync(password, 10),
                status: "APPROVED" // approve profile
            }
        });

        res.status(201).json({
            success: true,
            data: {
                id: updatedInsurer.id,
                company_name: updatedInsurer.companyName,
                email: updatedInsurer.email,
                status: updatedInsurer.status
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Insurer: Login
app.post("/api/v1/insurer/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, error: "Email and password are required" });
        }

        const insurer = await prisma.user.findUnique({
            where: { email }
        });

        if (!insurer || insurer.role !== "INSURER" || !bcrypt.compareSync(password, insurer.password)) {
            return res.status(401).json({ success: false, error: "Invalid insurer credentials" });
        }

        if (insurer.status !== "APPROVED") {
            return res.status(403).json({ success: false, error: "Insurer account is pending approval or inactive" });
        }

        // Generate insurer JWT
        const token = jwt.sign(
            { id: insurer.id, email: insurer.email, role: "INSURER", companyName: insurer.companyName || insurer.fullName },
            JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.json({
            success: true,
            data: {
                token,
                insurer: {
                    id: insurer.id,
                    name: insurer.fullName,
                    companyName: insurer.companyName,
                    email: insurer.email
                }
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================================
// 5. TICKET ISSUANCE & PREMIUM LOOKUPS
// ==========================================

// Vendor: Submit Ticket (resolves vehicle and insurer, registers premium)
app.post("/api/v1/tickets", authenticateVendor, async (req: any, res) => {
    try {
        const {
            bookingRefId,
            bookingCreatedAt,
            bookingModifiedAt,
            ticketIssuedAt,
            ticketType,
            companyName,
            passengers,
            journeys,
            ticketPrice,
            insurance_amount,
            paymentStatus,
            paymentMethod,
            bookingStatus,
            traVfdRef,
            transporterTin
        } = req.body;

        if (!bookingRefId || !passengers?.length || !journeys?.length || !insurance_amount) {
            return res.status(400).json({ success: false, error: "Missing ticket, passengers, journeys or insurance_amount details" });
        }

        // 1. Resolve vehicle and insurer from first journey's busPlateNumber
        const firstJourney = journeys[0];
        const plateNumber = firstJourney.busPlateNumber;

        const vehicle = await prisma.vehicle.findUnique({
            where: { vehicleRegistrationNumber: plateNumber },
            include: { insurer: true }
        });

        if (!vehicle) {
            return res.status(400).json({
                success: false,
                error: `Bus with registration number ${plateNumber} is not registered in TIIPS system. Please submit the vehicle details first.`
            });
        }

        // 2. Generate TIRA premium registration number
        const randomDigits = Math.floor(1000000000 + Math.random() * 9000000000);
        const tiraNumber = `TIRA-${randomDigits}`;

        // 3. Save ticket and nested passengers/journeys
        const ticket = await prisma.ticket.create({
            data: {
                bookingRefId,
                bookingCreatedAt: new Date(bookingCreatedAt || new Date()),
                bookingModifiedAt: new Date(bookingModifiedAt || new Date()),
                ticketIssuedAt: new Date(ticketIssuedAt || new Date()),
                ticketType: ticketType || "standard",
                companyName: companyName || req.vendor.name,
                ticketPrice: parseFloat(ticketPrice || 0),
                insuranceAmount: parseFloat(insurance_amount),
                paymentStatus: paymentStatus || "pending",
                paymentMethod: paymentMethod || "cash",
                bookingStatus: bookingStatus || "confirmed",
                traVfdRef: traVfdRef || "",
                transporterTin: transporterTin || "",
                tiraNumber,
                insurerId: vehicle.insurerId,
                vendorId: req.vendor.id,
                passengers: {
                    create: passengers.map((p: any) => ({
                        fullName: p.fullName,
                        gender: p.gender || "male",
                        ageGroup: p.ageGroup || "adult",
                        seatNumber: p.seatNumber || "",
                        mobilePhone: p.mobilePhone || "",
                        idType: p.idType || "none",
                        idNumber: p.idNumber || "",
                        nationality: p.nationality || "TZ",
                        emergencyContact: p.emergencyContact || ""
                    }))
                },
                journeys: {
                    create: journeys.map((j: any) => ({
                        scheduleId: j.scheduleId || "",
                        scheduleName: j.scheduleName || "",
                        departureTime: new Date(j.departureTime || new Date()),
                        arrivalTime: new Date(j.arrivalTime || new Date()),
                        origin: j.origin || "",
                        destination: j.destination || "",
                        busPlateNumber: j.busPlateNumber,
                        classOfService: j.classOfService || "standard"
                    }))
                }
            }
        });

        res.status(201).json({
            success: true,
            data: {
                ticket: {
                    id: ticket.id,
                    tira_number: ticket.tiraNumber,
                    bookingRefId: ticket.bookingRefId,
                    insurance_amount: ticket.insuranceAmount
                }
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Insurer: List Premiums (Tickets covered by this insurer)
app.get("/api/v1/insurer/premiums", authenticateToken, async (req: any, res) => {
    try {
        const role = req.user.role;
        const page = parseInt(req.query.page as string || "1", 10);
        const perPage = parseInt(req.query.per_page as string || "10", 10);

        let whereClause: any = {};

        // If logged in as insurer, restrict to their coverages
        if (role === "INSURER") {
            whereClause.insurerId = req.user.id;
        } else if (role !== "ADMIN") {
            return res.status(403).json({ success: false, error: "Unauthorized role access" });
        }

        // Apply filters
        if (req.query.payment_status) {
            whereClause.paymentStatus = req.query.payment_status as string;
        }
        if (req.query.booking_status) {
            whereClause.bookingStatus = req.query.booking_status as string;
        }
        if (req.query.tira_number) {
            whereClause.tiraNumber = {
                contains: req.query.tira_number as string,
                mode: 'insensitive'
            };
        }
        if (req.query.company_name) {
            whereClause.companyName = {
                contains: req.query.company_name as string,
                mode: 'insensitive'
            };
        }

        // Count totals
        const total = await prisma.ticket.count({ where: whereClause });
        const totalPages = Math.ceil(total / perPage);

        // Fetch records
        const tickets = await prisma.ticket.findMany({
            where: whereClause,
            include: {
                passengers: true,
                journeys: true,
                vendor: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * perPage,
            take: perPage
        });

        res.json({
            success: true,
            data: {
                data: tickets.map(t => ({
                    id: t.id,
                    tira_number: t.tiraNumber,
                    booking_ref_id: t.bookingRefId,
                    ticket_price: t.ticketPrice,
                    insurance_amount: t.insuranceAmount,
                    payment_status: t.paymentStatus,
                    booking_status: t.bookingStatus,
                    company_name: t.companyName,
                    created_at: t.bookingCreatedAt,
                    passengers_count: t.passengers.length,
                    passengers: t.passengers.map(p => ({
                        fullName: p.fullName,
                        gender: p.gender,
                        seatNumber: p.seatNumber,
                        idNumber: p.idNumber
                    })),
                    journeys: t.journeys.map(j => ({
                        scheduleName: j.scheduleName,
                        departureTime: j.departureTime,
                        origin: j.origin,
                        destination: j.destination,
                        busPlateNumber: j.busPlateNumber
                    }))
                })),
                meta: {
                    total,
                    page,
                    per_page: perPage,
                    total_pages: totalPages
                }
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Logouts
app.post("/api/v1/admin/logout", authenticateToken, (req, res) => {
    res.json({ success: true, message: "Logged out successfully" });
});

app.post("/api/v1/insurer/logout", authenticateToken, (req, res) => {
    res.json({ success: true, message: "Logged out successfully" });
});

app.listen(port, () => {
    console.log(`Passenger Insurance API listening at http://localhost:${port}`);
});
