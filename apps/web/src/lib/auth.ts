import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@tiips/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { API_URL } from "@/lib/api";

export const authOptions: NextAuthOptions = {
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    providers: [
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Invalid credentials");
                }
                // Autofill and mobile keyboards often add spaces around the email.
                credentials.email = credentials.email.trim();

                // Admin and insurer sign-in are tried at the same time, with a time limit,
                // so a slow or failing endpoint never holds up the other.
                const remoteLogin = async (path: string) => {
                    try {
                        const res = await fetch(`${API_URL}${path}`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json", Accept: "application/json" },
                            body: JSON.stringify({ email: credentials.email, password: credentials.password }),
                            signal: AbortSignal.timeout(10_000),
                            cache: "no-store",
                        });
                        const json = await res.json().catch(() => null);
                        if (!res.ok || !json?.success || !json.data?.token) {
                            // Logs why production refused, never the password.
                            console.warn(
                                `Remote login ${path}: HTTP ${res.status}; ${json?.message ?? "no message"}` +
                                    (res.ok ? `; data keys: ${Object.keys(json?.data ?? {}).join(",") || "none"}` : "")
                            );
                            return null;
                        }
                        return json.data;
                    } catch (error) {
                        console.error(`NextAuth remote login ${path} error:`, error);
                        return null;
                    }
                };

                const [adminData, insurerData] = await Promise.all([remoteLogin("/admin/login"), remoteLogin("/insurer/login")]);

                if (adminData) {
                    // The response's user object is undocumented; accept the common shapes.
                    const remoteUser = adminData.user ?? adminData.admin ?? {};
                    return {
                        id: String(remoteUser.id ?? credentials.email),
                        email: remoteUser.email || credentials.email,
                        name: remoteUser.fullName || remoteUser.name || "Admin",
                        role: "ADMIN",
                        companyName: remoteUser.company_name || null,
                        image: remoteUser.logo_url || null,
                        accessToken: adminData.token,
                    };
                }

                if (insurerData) {
                    const remoteUser = insurerData.user ?? insurerData.insurer ?? {};
                    const company = insurerData.insurance_company || remoteUser.insurance_company || {};
                    return {
                        id: String(remoteUser.id ?? credentials.email),
                        email: remoteUser.email || credentials.email,
                        name: remoteUser.fullName || remoteUser.name || company.name || "Insurer",
                        role: "INSURER",
                        companyName: company.name || null,
                        image: remoteUser.logo_url || null,
                        accessToken: insurerData.token,
                    };
                }

                // Portal accounts in the local database. Operators always sign in here:
                // the production API has no operator sign-in. Other local accounts
                // (seeded test users) are for development only.
                // 3. Fallback to Local DB Check (e.g. for VENDOR or local dev accounts)
                try {
                    const localUser = await prisma.user.findUnique({
                        where: { email: credentials.email }
                    });

                    const localAllowed = localUser?.role === "VENDOR" || process.env.ENABLE_LOCAL_ACCOUNTS === "true";
                    if (localUser && localAllowed && bcrypt.compareSync(credentials.password, localUser.password)) {
                        if (localUser.status !== "APPROVED") {
                            throw new Error("User status is not approved");
                        }

                        // Generate/sign a local token for NextAuth compatibility
                        const JWT_SECRET = process.env.NEXTAUTH_SECRET || "changeme";
                        const localToken = jwt.sign(
                            { id: localUser.id, email: localUser.email, role: localUser.role },
                            JWT_SECRET,
                            { expiresIn: "30d" }
                        );

                        return {
                            id: localUser.id.toString(),
                            email: localUser.email,
                            name: localUser.fullName,
                            role: localUser.role, // "VENDOR", "INSURER", "ADMIN", "USER"
                            companyName: localUser.companyName || null,
                            image: localUser.logoUrl || null,
                            accessToken: localToken
                        };
                    }
                } catch (localError: any) {
                    console.error("NextAuth local DB login check error:", localError);
                    throw new Error(localError.message || "Invalid credentials");
                }

                throw new Error("Invalid credentials");
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.role = user.role;
                token.id = user.id;
                token.companyName = user.companyName;
                token.picture = user.image;
                token.accessToken = user.accessToken;
            }
            if (trigger === "update" && session?.user) {
                token.companyName = session.user.companyName;
                token.picture = session.user.image;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.role = token.role;
                session.user.id = token.id;
                session.user.companyName = token.companyName;
                session.user.image = token.picture;
                session.user.accessToken = token.accessToken;
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
};
