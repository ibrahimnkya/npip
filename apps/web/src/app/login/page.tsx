"use client";

import { useState, Suspense, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import Link from "@/components/landing/Link";
import AuthShell from "@/components/auth/AuthShell";
import { Field, FormAlert, PasswordInput, TextInput, primaryButton } from "@/components/auth/fields";
import { Skeleton } from "@/components/ui/skeleton";

const panel = {
    panelTitle: "Passenger cover, managed in one place.",
    panelPoints: [
        "Operators issue insured tickets and settle premiums by mobile money.",
        "Insurers review policies, premiums and claims linked to each ticket.",
        "Every cover note is registered with TIRA.",
    ],
};

// Seeded accounts from the database seed. Only shown in development builds.

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const registered = searchParams.get("registered");
    const pending = searchParams.get("pending");

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Load the dashboards in the background so the page switch after sign-in is instant.
    useEffect(() => {
        router.prefetch("/admin");
        router.prefetch("/dashboard");
    }, [router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await signIn("credentials", {
                redirect: false,
                email: formData.email,
                password: formData.password,
            });

            if (res?.error) {
                setError("The email or password is incorrect.");
                setLoading(false);
                return;
            }

            const session = await (await fetch("/api/auth/session", { cache: "no-store" })).json();
            const destination = searchParams.get("callbackUrl")?.startsWith("/")
                ? searchParams.get("callbackUrl")!
                : session?.user?.role === "ADMIN" ? "/admin" : "/dashboard";
            // Keep the button in its loading state until the dashboard replaces this page.
            router.replace(destination);
            router.refresh();
        } catch {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    };

    return (
        <>
            <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
            <p className="mt-2 text-slate-600">Use the email address and password for your NPIP account.</p>

            <div className="mt-8 space-y-3">
                {registered && (
                    <FormAlert tone="success">
                        {pending
                            ? "Registration received. Your insurer account will be reviewed before you can use it."
                            : "Your account has been created. Sign in to continue."}
                    </FormAlert>
                )}
                {error && <FormAlert tone="error">{error}</FormAlert>}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <Field label="Email address" htmlFor="email">
                    <TextInput
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                    />
                </Field>

                <Field
                    label="Password"
                    htmlFor="password"
                    action={
                        <Link href="/contact" prefetch={false} className="text-sm font-medium text-[#007EA7] hover:text-[#003459]">
                            Forgot password?
                        </Link>
                    }
                >
                    <PasswordInput
                        id="password"
                        name="password"
                        autoComplete="current-password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                    />
                </Field>

                <button type="submit" disabled={loading} className={`${primaryButton} w-full`}>
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    {loading ? "Signing in…" : "Sign in"}
                </button>
            </form>

            <p className="mt-8 border-t border-slate-200 pt-6 text-sm text-slate-600">
                Insurance company?{" "}
                <Link href="/register" prefetch={false} className="font-medium text-[#007EA7] hover:text-[#003459]">
                    Register as an insurer
                </Link>
                . Transport operator?{" "}
                <Link href="/contact?topic=operator" prefetch={false} className="font-medium text-[#007EA7] hover:text-[#003459]">
                    Request registration
                </Link>
            </p>
        </>
    );
}

function LoginSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading sign in form">
            <Skeleton className="h-9 w-32 bg-slate-200" />
            <Skeleton className="mt-3 h-5 w-72 bg-slate-100" />
            <div className="mt-10 space-y-5">
                {[0, 1].map((i) => (
                    <div key={i}>
                        <Skeleton className="h-4 w-24 bg-slate-200" />
                        <Skeleton className="mt-2 h-11 w-full bg-slate-100" />
                    </div>
                ))}
                <Skeleton className="h-11 w-full bg-slate-200" />
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <AuthShell {...panel}>
            <Suspense fallback={<LoginSkeleton />}>
                <LoginForm />
            </Suspense>
        </AuthShell>
    );
}
