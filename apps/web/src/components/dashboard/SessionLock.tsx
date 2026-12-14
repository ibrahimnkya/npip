"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { Field, FormAlert, PasswordInput, primaryButton } from "@/components/auth/fields";
import { sessionLock } from "@/lib/site";

/*
 * Locks the dashboard after a period of inactivity instead of signing out.
 * The page stays mounted (so unsaved work survives) but hidden and inert until
 * the user re-enters their password. Lock state and the last activity time are
 * kept in localStorage, so every open tab locks and unlocks together and a
 * refresh does not bypass the lock.
 */

const LOCK_KEY = "npip:session-locked";
const ACTIVITY_KEY = "npip:last-activity";
const IDLE_MS = sessionLock.idleMinutes * 60 * 1000;
const ACTIVITY_EVENTS = ["mousedown", "mousemove", "keydown", "scroll", "touchstart", "wheel"] as const;

const initials = (name?: string | null) =>
    (name || "")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("") || "?";

export function useSessionLock(enabled: boolean) {
    const [locked, setLocked] = useState(false);
    const lastWrite = useRef(0);

    const lock = useCallback(() => {
        localStorage.setItem(LOCK_KEY, "1");
        setLocked(true);
    }, []);

    const unlock = useCallback(() => {
        localStorage.removeItem(LOCK_KEY);
        localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
        setLocked(false);
    }, []);

    useEffect(() => {
        if (!enabled) return;

        const last = Number(localStorage.getItem(ACTIVITY_KEY) || 0);
        if (localStorage.getItem(LOCK_KEY) === "1" || (last && Date.now() - last > IDLE_MS)) lock();
        else localStorage.setItem(ACTIVITY_KEY, String(Date.now()));

        // Record activity at most every 5 seconds.
        const onActivity = () => {
            if (localStorage.getItem(LOCK_KEY) === "1") return;
            const now = Date.now();
            if (now - lastWrite.current > 5000) {
                lastWrite.current = now;
                localStorage.setItem(ACTIVITY_KEY, String(now));
            }
        };
        ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));

        // Check idle time every 15 seconds, using the shared timestamp from all tabs.
        const timer = window.setInterval(() => {
            if (localStorage.getItem(LOCK_KEY) === "1") return;
            const latest = Number(localStorage.getItem(ACTIVITY_KEY) || Date.now());
            if (Date.now() - latest > IDLE_MS) lock();
        }, 15_000);

        // Follow lock and unlock from other tabs.
        const onStorage = (e: StorageEvent) => {
            if (e.key === LOCK_KEY) setLocked(e.newValue === "1");
        };
        window.addEventListener("storage", onStorage);

        return () => {
            ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity));
            window.clearInterval(timer);
            window.removeEventListener("storage", onStorage);
        };
    }, [enabled, lock]);

    return { locked: enabled && locked, lock, unlock };
}

/** Clears the lock state, e.g. when the user signs out. */
export function clearSessionLock() {
    localStorage.removeItem(LOCK_KEY);
    localStorage.removeItem(ACTIVITY_KEY);
}

export default function LockScreen({ onUnlock }: { onUnlock: () => void }) {
    const { data: session } = useSession();
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [checking, setChecking] = useState(false);
    const [attempts, setAttempts] = useState(0);

    const leave = useCallback(async () => {
        clearSessionLock();
        await fetch("/api/auth/remote-logout", { method: "POST" }).catch(() => undefined);
        await signOut({ redirect: false });
        router.push("/login?reason=locked");
    }, [router]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!password || !session?.user?.email) return;
        setChecking(true);
        setError(null);
        // Re-authenticates with the same sign-in as the login page; this also refreshes the API token.
        const res = await signIn("credentials", { redirect: false, email: session.user.email, password });
        setChecking(false);
        if (res?.ok && !res.error) {
            setPassword("");
            setAttempts(0);
            onUnlock();
            return;
        }
        const used = attempts + 1;
        setAttempts(used);
        setPassword("");
        if (used >= sessionLock.maxAttempts) {
            await leave();
            return;
        }
        const left = sessionLock.maxAttempts - used;
        setError(`That password is incorrect. ${left} ${left === 1 ? "attempt" : "attempts"} left before you are signed out.`);
    };

    const user = session?.user;

    return (
        <div role="dialog" aria-modal="true" aria-labelledby="lock-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-[#003459] px-4">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:48px_48px]"
            />
            <div className="relative w-full max-w-sm rounded-xl bg-white p-8 shadow-2xl">
                <div className="flex items-center gap-3">
                    <img src="/logo.svg" alt="" className="h-9 w-9" />
                    <div className="leading-tight">
                        <p className="text-sm font-semibold text-[#00171F]">NPIP</p>
                        <p className="text-xs text-slate-500">National Passenger Insurance Portal</p>
                    </div>
                </div>

                <div className="mt-8 flex flex-col items-center text-center">
                    <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#003459] text-lg font-semibold text-white">
                        {initials(user?.name)}
                        <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[#003459]">
                            <Lock className="h-3.5 w-3.5" />
                        </span>
                    </span>
                    <h1 id="lock-title" className="mt-4 text-lg font-semibold text-[#00171F]">
                        Session locked
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        {user?.name && <span className="block font-medium text-[#00171F]">{user.name}</span>}
                        {user?.email}
                    </p>
                    <p className="mt-3 text-sm text-slate-500">
                        Locked after {sessionLock.idleMinutes} minutes without activity. Enter your password to continue where you left off.
                    </p>
                </div>

                <form onSubmit={submit} className="mt-6 space-y-4">
                    {error && <FormAlert tone="error">{error}</FormAlert>}
                    <Field label="Password" htmlFor="unlock-password">
                        <PasswordInput
                            id="unlock-password"
                            name="password"
                            autoComplete="current-password"
                            autoFocus
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </Field>
                    <button type="submit" disabled={checking || !password} className={`${primaryButton} w-full`}>
                        {checking && <Loader2 className="h-4 w-4 animate-spin" />}
                        {checking ? "Checking" : "Unlock"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-600">
                    Not you?{" "}
                    <button type="button" onClick={leave} className="font-medium text-[#007EA7] hover:text-[#003459]">
                        Sign out
                    </button>
                </p>
            </div>
        </div>
    );
}
