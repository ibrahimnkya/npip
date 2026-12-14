/** Public address of the NPIP transport insurance API (shown to operators). */
export const PUBLIC_API_BASE_URL = "https://niipapi.akiliapp.co.tz/api/v1";

/**
 * Address the web server uses to call the API. Set API_URL to point elsewhere,
 * e.g. http://localhost:3001/api/v1 for local development.
 */
export const API_URL = process.env.API_URL || PUBLIC_API_BASE_URL;

type ApiOptions = { method?: string; token?: string; body?: unknown; timeoutMs?: number };

export type ApiResult<T = any> = { ok: boolean; status: number; data: T | null; error: string | null };

/**
 * Calls the transport insurance API from the web server.
 * Every response uses the envelope { success, statusCode, message, data, errors }.
 * Returns the `data` field, or a readable error: the first validation message,
 * then the API's message.
 */
export async function callApi<T = any>(path: string, { method = "GET", token, body, timeoutMs = 15_000 }: ApiOptions = {}): Promise<ApiResult<T>> {
    try {
        const res = await fetch(`${API_URL}${path}`, {
            method,
            headers: {
                Accept: "application/json",
                ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: body !== undefined ? JSON.stringify(body) : undefined,
            cache: "no-store",
            signal: AbortSignal.timeout(timeoutMs),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json?.success === false) {
            const fieldError = json?.errors ? (Object.values(json.errors).flat()[0] as string | undefined) : undefined;
            return { ok: false, status: res.status, data: null, error: fieldError || json?.message || `Request failed (${res.status})` };
        }
        return { ok: true, status: res.status, data: (json?.data ?? null) as T, error: null };
    } catch (error) {
        console.error(`API ${method} ${path} failed:`, error);
        return { ok: false, status: 503, data: null, error: "The NPIP API could not be reached. Please try again shortly." };
    }
}

/** Laravel paginators put rows in data.data; plain lists are arrays. */
export function rowsOf(data: any): any[] {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    for (const key of ["vendors", "premiums", "items", "results"]) if (Array.isArray(data?.[key])) return data[key];
    return [];
}

/*
 * Local portal API (apps/api). Serves the features the production API does not
 * offer yet: operator portal data, admin ticket and vehicle lists and reports.
 * It reads the portal's own database, not production's.
 */
export const LOCAL_API_URL = process.env.LOCAL_API_URL || "http://localhost:3001/api/v1";

type LocalUser = { id?: string; email?: string | null; name?: string | null; role?: string };

/**
 * Issues a short-lived token the local API accepts (both share NEXTAUTH_SECRET).
 * Operators are identified by their Vendor record, matched on email.
 */
export async function localTokenFor(user: LocalUser): Promise<string | null> {
    const [{ default: jwt }, { prisma }] = await Promise.all([import("jsonwebtoken"), import("@tiips/db")]);
    const secret = process.env.NEXTAUTH_SECRET || "changeme";
    if (!user.email || !user.role) return null;

    if (user.role === "VENDOR") {
        const vendor = await prisma.vendor.findUnique({ where: { email: user.email } });
        if (!vendor) return null;
        return jwt.sign({ id: vendor.id, name: vendor.name, email: vendor.email, clientId: vendor.clientId, role: "VENDOR" }, secret, { expiresIn: "10m" });
    }
    const local = await prisma.user.findUnique({ where: { email: user.email } });
    return jwt.sign({ id: local?.id ?? user.id ?? user.email, email: user.email, role: user.role, fullName: user.name }, secret, { expiresIn: "10m" });
}

/** Calls the local portal API as the signed-in user. */
export async function callLocalApi<T = any>(path: string, user: LocalUser, options: Omit<ApiOptions, "token"> = {}): Promise<ApiResult<T>> {
    const token = await localTokenFor(user);
    if (!token) return { ok: false, status: 404, data: null, error: "Your operator account is not set up in the portal yet. Contact NPIP support." };
    try {
        const res = await fetch(`${LOCAL_API_URL}${path}`, {
            method: options.method || "GET",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
                ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
            },
            body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
            cache: "no-store",
            signal: AbortSignal.timeout(options.timeoutMs ?? 15_000),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json?.success === false) {
            return { ok: false, status: res.status, data: null, error: json?.error || json?.message || `Request failed (${res.status})` };
        }
        return { ok: true, status: res.status, data: (json?.data ?? null) as T, error: null };
    } catch (error) {
        console.error(`Local API ${options.method || "GET"} ${path} failed:`, error);
        return { ok: false, status: 503, data: null, error: "The portal service could not be reached. Please try again shortly." };
    }
}
