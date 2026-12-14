"use client";

import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";

/**
 * Pass `session` from a server layout so the first client render matches the
 * server render (otherwise the server renders signed-out navigation and the
 * browser renders the signed-in one, causing a hydration mismatch).
 */
export function AuthProvider({ children, session }: { children: React.ReactNode; session?: Session | null }) {
    return <SessionProvider session={session}>{children}</SessionProvider>;
}
