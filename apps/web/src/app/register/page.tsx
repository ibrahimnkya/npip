"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield, ArrowRight, CheckCircle2, Building2, User, Mail, Smartphone, Globe, Eye, EyeOff, Lock, FileCheck, ChevronLeft } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";

export default function RegisterPage() {
    const router = useRouter();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [accountType, setAccountType] = useState<"PERSONAL" | "COMPANY">("PERSONAL");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Stepper State
    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = 3;

    const [formData, setFormData] = useState({
        email: "",
        companyName: "",
        logoUrl: "",
        password: "",
        confirmPassword: "",
        fullName: "",
        phone: "",
        physicalAddress: "",
        postalAddress: "",
        brelaNumber: "",
        tinNumber: "",
        natureOfBusiness: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const validateStep = (step: number) => {
        setError("");
        switch (step) {
            case 1: // Account Basics
                if (!formData.fullName || !formData.email || !formData.phone) {
                    setError("Please fill in all basic details.");
                    return false;
                }
                return true;
            case 2: // Security
                if (!formData.password || !formData.confirmPassword) {
                    setError("Please enter a password.");
                    return false;
                }
                if (formData.password.length < 8) {
                    setError("Password must be at least 8 characters long");
                    return false;
                }
                if (formData.password !== formData.confirmPassword) {
                    setError("Passwords do not match");
                    return false;
                }
                return true;
            case 3: // Compliance (Address, TIN, etc.)
                if (!formData.tinNumber) {
                    setError("TIN Number is required.");
                    return false;
                }
                if (accountType === "COMPANY") {
                    if (!formData.brelaNumber || !formData.physicalAddress || !formData.companyName) {
                        setError("All company details (Name, BRELA, Address) are required.");
                        return false;
                    }
                }
                return true;
            default:
                return false;
        }
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
        }
    };

    const handleBack = () => {
        setError("");
        setCurrentStep((prev) => Math.max(prev - 1, 1));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateStep(3)) return;

        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    natureOfBusiness: accountType === "PERSONAL" ? null : formData.natureOfBusiness,
                    brelaNumber: accountType === "PERSONAL" ? null : formData.brelaNumber,
                    // tinNumber is required for all
                }),
            });

            if (res.ok) {
                router.push("/login?registered=true");
            } else {
                const data = await res.json();
                setError(data.message || data.error || "Something went wrong");
            }
        } catch (err) {
            setError("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    const renderStepIndicator = () => (
        <div className="flex items-center justify-between mb-8 relative px-4">
            <div className="absolute left-6 right-6 top-1/2 h-0.5 bg-gray-200 -z-10" />

            {[
                { step: 1, label: "Basics", icon: User },
                { step: 2, label: "Security", icon: Lock },
                { step: 3, label: "Compliance", icon: FileCheck },
            ].map((s) => {
                const isActive = s.step === currentStep;
                const isCompleted = s.step < currentStep;

                return (
                    <div key={s.step} className="flex flex-col items-center bg-[#F8FAFC] px-2">
                        <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${isActive
                                ? "border-brand-green bg-brand-green text-white shadow-lg shadow-brand-green/30 scale-110"
                                : isCompleted
                                    ? "border-brand-green bg-brand-green text-white"
                                    : "border-gray-300 bg-white text-gray-400"
                                }`}
                        >
                            {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <s.icon className="w-4 h-4" />}
                        </div>
                        <span className={`text-xs font-bold mt-2 uppercase tracking-wider ${isActive ? "text-brand-green" : "text-gray-400"}`}>
                            {s.label}
                        </span>
                    </div>
                );
            })}
        </div>
    );

    return (
        <div className="min-h-screen flex bg-white font-sans">
            {/* Left Side: Branding / Benefits */}
            <div className="hidden xl:flex xl:w-[40%] bg-[#0F172A] relative overflow-hidden flex-col justify-between p-16 sticky top-0 h-screen">
                <div className="absolute inset-0 bg-gradient-to-br from-brand-green/20 via-brand-blue/10 to-transparent opacity-50" />

                <div className="relative z-10">
                    <Link href="/" className="flex items-center gap-3">
                        <img src="/logo.svg" alt="NIIS-T Logo" className="w-12 h-12 brightness-200" />
                        <span className="text-3xl font-black tracking-tighter text-white">NIIS-T</span>
                    </Link>
                </div>

                <div className="relative z-10">
                    <h1 className="text-5xl font-black text-white leading-tight mb-8">
                        Join the Future of <br />
                        <span className="text-brand-green">Import Assurance.</span>
                    </h1>

                    <div className="space-y-8">
                        {[
                            { title: "Simplified Onboarding", text: "Register your business in minutes and start insuring your cargo instantly." },
                            { title: "Automated Compliance", text: "Our platform ensures every policy meets local TIRA regulations automatically." },
                            { title: "Real-time Tracking", text: "Monitor your cover notes and payment history from a centralized dashboard." }
                        ].map((item, i) => (
                            <div key={i} className="flex gap-4">
                                <CheckCircle2 className="w-6 h-6 text-brand-green shrink-0 mt-1" />
                                <div className="space-y-1">
                                    <h3 className="text-white font-bold text-lg">{item.title}</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed max-w-sm">{item.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative z-10 pt-8 border-t border-white/10 text-gray-500 text-sm font-medium">
                    &copy; {new Date().getFullYear()} NIIS-T. All rights reserved.
                </div>
            </div>

            {/* Right Side: Registration Form */}
            <div className="w-full xl:w-[60%] flex flex-col bg-[#F8FAFC] py-12 px-6 sm:px-12 lg:px-20 overflow-y-auto">
                <div className="w-full max-w-2xl mx-auto space-y-8">
                    <div className="space-y-4">
                        <div className="xl:hidden mb-8">
                            <Link href="/" className="flex items-center gap-3">
                                <img src="/logo.svg" alt="NIIS-T Logo" className="w-10 h-10" />
                                <span className="text-2xl font-black tracking-tighter text-gray-900 leading-none">NIIS-T</span>
                            </Link>
                        </div>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tight">Create your NIIS-T account</h2>
                        <p className="text-lg text-gray-500 font-medium leading-relaxed">
                            Join thousands of importers securing their future today.
                        </p>
                    </div>

                    {renderStepIndicator()}

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-[10px] text-sm font-bold border border-red-200 animate-in fade-in slide-in-from-top-2 flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                                {error}
                            </div>
                        )}

                        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">

                            {/* Step 1: Basics */}
                            {currentStep === 1 && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                    {/* Account Type Toggle */}
                                    <div className="bg-gray-100 p-1.5 rounded-[10px] flex relative mb-6">
                                        <button
                                            type="button"
                                            onClick={() => setAccountType("PERSONAL")}
                                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black transition-all duration-300 relative z-10 ${accountType === "PERSONAL"
                                                ? "bg-white text-gray-900 shadow-sm"
                                                : "text-gray-500 hover:text-gray-700"
                                                }`}
                                        >
                                            <User className="w-4 h-4" />
                                            PERSONAL
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setAccountType("COMPANY")}
                                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black transition-all duration-300 relative z-10 ${accountType === "COMPANY"
                                                ? "bg-white text-gray-900 shadow-sm"
                                                : "text-gray-500 hover:text-gray-700"
                                                }`}
                                        >
                                            <Building2 className="w-4 h-4" />
                                            COMPANY
                                        </button>
                                    </div>

                                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2 mb-4">
                                        <User className="w-4 h-4 text-brand-green" />
                                        Account Details
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Full Name</label>
                                            <input
                                                name="fullName"
                                                required
                                                className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-[10px] focus:ring-4 focus:ring-brand-green/10 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 focus:bg-white"
                                                placeholder="John Doe"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Email address</label>
                                            <input
                                                name="email"
                                                type="email"
                                                required
                                                className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-[10px] focus:ring-4 focus:ring-brand-green/10 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 focus:bg-white"
                                                placeholder="john@example.com"
                                                value={formData.email}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Phone Number</label>
                                            <input
                                                name="phone"
                                                required
                                                className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-[10px] focus:ring-4 focus:ring-brand-green/10 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 focus:bg-white"
                                                placeholder="+255..."
                                                value={formData.phone}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 2: Security */}
                            {currentStep === 2 && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2 mb-4">
                                        <Lock className="w-4 h-4 text-brand-green" />
                                        Secure your Account
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Password</label>
                                            <div className="relative">
                                                <input
                                                    name="password"
                                                    type={showPassword ? "text" : "password"}
                                                    required
                                                    className="w-full px-6 py-4 pr-12 bg-gray-50 border border-gray-200 rounded-[10px] focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 focus:bg-white"
                                                    placeholder="••••••••"
                                                    value={formData.password}
                                                    onChange={handleChange}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="w-5 h-5" />
                                                    ) : (
                                                        <Eye className="w-5 h-5" />
                                                    )}
                                                </button>
                                            </div>
                                            <p className="text-xs text-gray-400 font-medium ml-1">
                                                Must be at least 8 characters
                                            </p>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Confirm Password</label>
                                            <div className="relative">
                                                <input
                                                    name="confirmPassword"
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    required
                                                    className="w-full px-6 py-4 pr-12 bg-gray-50 border border-gray-200 rounded-[10px] focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 focus:bg-white"
                                                    placeholder="••••••••"
                                                    value={formData.confirmPassword}
                                                    onChange={handleChange}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                                >
                                                    {showConfirmPassword ? (
                                                        <EyeOff className="w-5 h-5" />
                                                    ) : (
                                                        <Eye className="w-5 h-5" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Compliance */}
                            {currentStep === 3 && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2 mb-4">
                                        <FileCheck className="w-4 h-4 text-brand-green" />
                                        Compliance & Address
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-2 col-span-1 md:col-span-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">TIN Number</label>
                                            <input
                                                name="tinNumber"
                                                required
                                                className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-[10px] focus:ring-4 focus:ring-brand-green/10 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 focus:bg-white"
                                                value={formData.tinNumber}
                                                onChange={handleChange}
                                                placeholder="000-000-000"
                                            />
                                        </div>

                                        {accountType === "COMPANY" && (
                                            <>
                                                <div className="space-y-2 col-span-1 md:col-span-2">
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Company Name</label>
                                                    <input
                                                        name="companyName"
                                                        required
                                                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-[10px] focus:ring-4 focus:ring-brand-green/10 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 focus:bg-white"
                                                        value={formData.companyName}
                                                        onChange={handleChange}
                                                        placeholder="Company Name Ltd."
                                                    />
                                                </div>
                                                <div className="space-y-2 col-span-1 md:col-span-2">
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Company Logo</label>
                                                    <ImageUpload
                                                        value={formData.logoUrl}
                                                        onChange={(url) => setFormData({ ...formData, logoUrl: url })}
                                                        label="Upload Company Logo"
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {accountType === "COMPANY" && (
                                            <>
                                                <div className="space-y-2 col-span-1 md:col-span-2">
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">BRELA Number</label>
                                                    <input
                                                        name="brelaNumber"
                                                        required
                                                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-[10px] focus:ring-4 focus:ring-brand-green/10 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 focus:bg-white"
                                                        value={formData.brelaNumber}
                                                        onChange={handleChange}
                                                        placeholder="BRELA-XXX"
                                                    />
                                                </div>
                                                <div className="col-span-1 md:col-span-2 space-y-2">
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Physical Address</label>
                                                    <input
                                                        name="physicalAddress"
                                                        required
                                                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-[10px] focus:ring-4 focus:ring-brand-green/10 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 focus:bg-white"
                                                        value={formData.physicalAddress}
                                                        onChange={handleChange}
                                                        placeholder="Street, City, Country"
                                                    />
                                                </div>
                                                <div className="col-span-1 md:col-span-2 space-y-2">
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Nature of Business</label>
                                                    <textarea
                                                        name="natureOfBusiness"
                                                        rows={2}
                                                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-green/10 focus:border-brand-green outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300 resize-none focus:bg-white"
                                                        value={formData.natureOfBusiness}
                                                        onChange={handleChange}
                                                        placeholder="Describe your business activities..."
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Buttons */}
                            <div className="flex items-center gap-3 pt-6 mt-8 border-t border-gray-100">
                                {currentStep > 1 && (
                                    <button
                                        type="button"
                                        onClick={handleBack}
                                        className="py-3.5 px-6 text-gray-600 font-bold bg-gray-100 hover:bg-gray-200 rounded-[10px] transition-all flex items-center gap-2"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                        Back
                                    </button>
                                )}

                                {currentStep < totalSteps ? (
                                    <button
                                        type="button"
                                        onClick={handleNext}
                                        className="flex-1 py-3.5 bg-brand-blue text-white font-black rounded-[10px] shadow-lg shadow-brand-blue/20 hover:bg-blue-700 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
                                    >
                                        Next Step
                                        <ArrowRight className="w-5 h-5" />
                                    </button>
                                ) : (
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 py-3.5 bg-brand-green text-white font-black rounded-[10px] shadow-lg shadow-brand-green/20 hover:bg-green-700 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
                                    >
                                        {loading ? "Creating account..." : "Complete Registration"}
                                        {!loading && <CheckCircle2 className="w-5 h-5" />}
                                    </button>
                                )}
                            </div>
                        </div>

                        <p className="mt-8 text-center text-gray-500 font-bold text-sm">
                            Already have an account?{" "}
                            <Link href="/login" className="text-brand-blue hover:text-blue-700 hover:underline transition-colors px-1">
                                Log in
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
