import { NextResponse } from "next/server";
import { API_URL } from "@/lib/api";

/**
 * Insurer self-registration. Forwards to the transport insurance API's
 * POST /insurer/register. Transport operators (vendors) are registered by an
 * NPIP administrator, so there is no public operator sign-up.
 */
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password, confirmPassword, fullName, phone, physicalAddress, brelaNumber, tinNumber, natureOfBusiness, companyName } = body;

        if (!companyName || !fullName || !email || !phone || !tinNumber || !brelaNumber || !physicalAddress || !natureOfBusiness || !password) {
            return NextResponse.json({ error: "Fill in all required fields." }, { status: 400 });
        }

        const res = await fetch(`${API_URL}/insurer/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
                tin: tinNumber.trim(),
                name: companyName.trim(),
                contact_person_name: fullName.trim(),
                company_email: email.trim(),
                contact_person_phone: phone.trim(),
                registration_number: brelaNumber.trim(),
                address: physicalAddress.trim(),
                description: natureOfBusiness.trim(),
                password,
                password_confirmation: confirmPassword || password,
            }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            // The API only knows insurers whose TIN an operator has already registered against a vehicle.
            if (res.status === 404) {
                return NextResponse.json(
                    {
                        error:
                            "We couldn't find an insurance company with this TIN. Your company is added to NPIP when a transport operator registers a vehicle you insure. Check the TIN, or contact NPIP support.",
                    },
                    { status: 404 }
                );
            }
            // Laravel validation errors: { message, errors: { field: [messages] } }
            const firstFieldError = data.errors ? (Object.values(data.errors).flat()[0] as string | undefined) : undefined;
            return NextResponse.json({ error: firstFieldError || data.message || data.error || "Registration failed." }, { status: res.status });
        }

        return NextResponse.json(
            { id: String(data.data?.user?.id ?? data.data?.id ?? ""), email, fullName, role: "INSURER", status: "PENDING" },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Registration error:", error);
        return NextResponse.json({ error: "Registration is unavailable right now. Please try again shortly." }, { status: 500 });
    }
}
