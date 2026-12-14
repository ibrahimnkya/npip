import { NextResponse } from "next/server";
import { callApi } from "@/lib/api";

/*
 * GET /insurer/lookup/{tin}: the company record an operator created when it
 * registered a vehicle insured by this TIN. Public, used before registration.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ tin: string }> }) {
    const { tin } = await params;
    const value = decodeURIComponent(tin || "").trim();
    if (!value) return NextResponse.json({ error: "Enter a TIN." }, { status: 400 });

    const res = await callApi<any>(`/insurer/lookup/${encodeURIComponent(value)}`);
    if (!res.ok) {
        return NextResponse.json(
            {
                error:
                    res.status === 404
                        ? "No insurance company with this TIN is on NPIP yet. It is added when a transport operator registers a vehicle you insure."
                        : res.error,
            },
            { status: res.status }
        );
    }

    const c = res.data?.insurance_company ?? res.data ?? {};
    return NextResponse.json({
        tin: c.tin ?? value,
        name: c.name ?? "",
        email: c.company_email ?? c.email ?? "",
        contactPerson: c.contact_person_name ?? "",
        phone: c.contact_person_phone ?? "",
        registrationNumber: c.registration_number ?? "",
        address: c.address ?? "",
        description: c.description ?? "",
        // A company that already has a login has completed registration.
        registered: Boolean(c.is_registered ?? c.registered ?? c.user_id ?? c.user ?? c.registered_at),
    });
}
