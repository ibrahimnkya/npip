"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import Link from "@/components/landing/Link";
import AuthShell from "@/components/auth/AuthShell";
import { Field, FormAlert, PasswordInput, Stepper, TextArea, TextInput, primaryButton, secondaryButton } from "@/components/auth/fields";

/*
 * Insurer registration. Transport operators (vendors) are registered by an
 * NPIP administrator and receive API credentials, so they do not sign up here.
 */

const steps = ["Find your company", "Company details", "Password"];

const emptyForm = {
    companyName: "",
    fullName: "",
    email: "",
    phone: "",
    tinNumber: "",
    brelaNumber: "",
    physicalAddress: "",
    natureOfBusiness: "",
    password: "",
    confirmPassword: "",
};

export default function RegisterPage() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [form, setForm] = useState(emptyForm);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [checkingTin, setCheckingTin] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [e.target.name]: e.target.value });

    // Step 1: the company must already exist in NPIP. An operator adds it when
    // registering a vehicle insured under this TIN (GET /insurer/lookup/{tin}).
    const findCompany = async () => {
        setError("");
        const tin = form.tinNumber.trim();
        if (!tin) {
            setError("Enter your company's TIN.");
            return;
        }
        setCheckingTin(true);
        try {
            const res = await fetch(`/api/insurer/lookup/${encodeURIComponent(tin)}`);
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.error || "We couldn't check this TIN. Please try again.");
                return;
            }
            if (data.registered) {
                setError("This company already has an NPIP account. Sign in instead, or contact support if you've lost access.");
                return;
            }
            setForm((f) => ({
                ...f,
                tinNumber: data.tin || tin,
                companyName: data.name || f.companyName,
                fullName: f.fullName || data.contactPerson || "",
                email: f.email || data.email || "",
                phone: f.phone || data.phone || "",
                brelaNumber: f.brelaNumber || data.registrationNumber || "",
                physicalAddress: f.physicalAddress || data.address || "",
                natureOfBusiness: f.natureOfBusiness || data.description || "",
            }));
            setCurrentStep(2);
        } catch {
            setError("We couldn't check this TIN. Check your connection and try again.");
        } finally {
            setCheckingTin(false);
        }
    };

    const validateStep = (step: number) => {
        setError("");
        switch (step) {
            case 2:
                if (!form.companyName || !form.fullName || !form.email || !form.phone || !form.brelaNumber || !form.physicalAddress || !form.natureOfBusiness) {
                    setError("Fill in every field to continue.");
                    return false;
                }
                return true;
            case 3:
                if (!form.password || !form.confirmPassword) {
                    setError("Enter and confirm a password.");
                    return false;
                }
                if (form.password.length < 8) {
                    setError("The password must be at least 8 characters long.");
                    return false;
                }
                if (form.password !== form.confirmPassword) {
                    setError("The passwords do not match.");
                    return false;
                }
                if (!acceptedTerms) {
                    setError("Accept the terms and conditions and privacy policy to submit your application.");
                    return false;
                }
                return true;
            default:
                return false;
        }
    };

    const handleBack = () => {
        setError("");
        setCurrentStep((s) => Math.max(s - 1, 1));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (currentStep === 1) {
            await findCompany();
            return;
        }
        if (currentStep < steps.length) {
            if (validateStep(currentStep)) setCurrentStep((s) => s + 1);
            return;
        }
        if (!validateStep(3)) return;

        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...form, role: "INSURER" }),
            });
            if (res.ok) {
                router.push("/login?registered=true&pending=true");
            } else {
                const data = await res.json().catch(() => ({}));
                setError(data.error || "Registration failed. Please try again.");
            }
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            width="lg"
            panelTitle="Underwrite passenger cover through NPIP."
            panelPoints={[
                "Receive policies issued under your underwriting as tickets are sold.",
                "Track premiums by operator and route.",
                "Every cover note is registered with TIRA.",
            ]}
        >
            <h1 className="text-3xl font-bold tracking-tight">Register as an insurer</h1>
            <p className="mt-2 text-slate-600">Applications are reviewed by NPIP before the account is activated.</p>

            <div className="mt-6">
                <FormAlert tone="info">
                    Transport operator? Operators are registered by NPIP and receive API credentials for their booking system.{" "}
                    <Link href="/contact?topic=operator" prefetch={false} className="font-medium underline underline-offset-2">
                        Send your details
                    </Link>{" "}
                    to register.
                </FormAlert>
            </div>

            <div className="mt-8">
                <Stepper steps={steps} current={currentStep} />
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
                {error && <FormAlert tone="error">{error}</FormAlert>}

                {currentStep === 1 && (
                    <>
                        <Field
                            label="Company TIN"
                            htmlFor="tinNumber"
                            hint="Your company is added to NPIP when a transport operator registers a vehicle you insure, using this TIN."
                        >
                            <TextInput id="tinNumber" name="tinNumber" autoFocus value={form.tinNumber} onChange={handleChange} placeholder="e.g. 100-200-300" />
                        </Field>
                    </>
                )}

                {currentStep === 2 && (
                    <>
                        <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                            <span className="text-slate-500">TIN</span> <span className="ml-1 font-medium text-[#00171F]">{form.tinNumber}</span>
                        </div>
                        <Field label="Company name" htmlFor="companyName">
                            <TextInput id="companyName" name="companyName" autoComplete="organization" value={form.companyName} onChange={handleChange} />
                        </Field>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Contact person" htmlFor="fullName">
                                <TextInput id="fullName" name="fullName" autoComplete="name" value={form.fullName} onChange={handleChange} />
                            </Field>
                            <Field label="Phone number" htmlFor="phone">
                                <TextInput id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+255" value={form.phone} onChange={handleChange} />
                            </Field>
                        </div>
                        <Field label="Official email address" htmlFor="email" hint="You will sign in with this address.">
                            <TextInput id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} />
                        </Field>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="BRELA registration number" htmlFor="brelaNumber">
                                <TextInput id="brelaNumber" name="brelaNumber" value={form.brelaNumber} onChange={handleChange} />
                            </Field>
                            <Field label="Head office address" htmlFor="physicalAddress">
                                <TextInput id="physicalAddress" name="physicalAddress" autoComplete="street-address" placeholder="Street, city" value={form.physicalAddress} onChange={handleChange} />
                            </Field>
                        </div>
                        <Field label="Company description" htmlFor="natureOfBusiness" hint="The cover you provide, in a sentence or two.">
                            <TextArea id="natureOfBusiness" name="natureOfBusiness" rows={3} value={form.natureOfBusiness} onChange={handleChange} />
                        </Field>
                    </>
                )}

                {currentStep === 3 && (
                    <>
                        <Field label="Password" htmlFor="password" hint="At least 8 characters.">
                            <PasswordInput id="password" name="password" autoComplete="new-password" value={form.password} onChange={handleChange} />
                        </Field>
                        <Field label="Confirm password" htmlFor="confirmPassword">
                            <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} />
                        </Field>
                        <label className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                            <input
                                type="checkbox"
                                checked={acceptedTerms}
                                onChange={(e) => setAcceptedTerms(e.target.checked)}
                                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#003459]"
                            />
                            <span>
                                I agree to the{" "}
                                <Link href="/terms" target="_blank" prefetch={false} className="font-medium text-[#007EA7] hover:text-[#003459]">
                                    terms and conditions
                                </Link>{" "}
                                and{" "}
                                <Link href="/privacy" target="_blank" prefetch={false} className="font-medium text-[#007EA7] hover:text-[#003459]">
                                    privacy policy
                                </Link>
                                , and confirm the details I have given are correct.
                            </span>
                        </label>
                    </>
                )}

                <div className="flex gap-3 border-t border-slate-200 pt-6">
                    {currentStep > 1 && (
                        <button type="button" onClick={handleBack} className={secondaryButton}>
                            <ArrowLeft className="h-4 w-4" />
                            Back
                        </button>
                    )}
                    <button type="submit" disabled={loading || checkingTin} className={`${primaryButton} flex-1`}>
                        {(loading || checkingTin) && <Loader2 className="h-4 w-4 animate-spin" />}
                        {currentStep === 1 ? (checkingTin ? "Checking TIN" : "Find my company") : currentStep < steps.length ? "Continue" : loading ? "Submitting" : "Submit application"}
                        {currentStep < steps.length && <ArrowRight className="h-4 w-4" />}
                    </button>
                </div>
            </form>

            <p className="mt-8 text-sm text-slate-600">
                Already have an account?{" "}
                <Link href="/login" prefetch={false} className="font-medium text-[#007EA7] hover:text-[#003459]">
                    Sign in
                </Link>
            </p>
        </AuthShell>
    );
}
