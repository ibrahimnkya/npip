"use client";

import { useState, useEffect, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Shield, Lock, ArrowRight, CheckCircle2, Eye, EyeOff, Key, Building2, Compass, Mail } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const registered = searchParams.get("registered");
    const initialRole = searchParams.get("role");

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    useEffect(() => {
        if (initialRole === "admin") {
            setFormData({ email: "admin@npip.co.tz", password: "Admin@2026" });
        } else if (initialRole === "insurer") {
            setFormData({ email: "insurer@npip.co.tz", password: "Insurer@2026" });
        } else if (initialRole === "vendor") {
            setFormData({ email: "vendor@npip.co.tz", password: "Vendor@2026" });
        }
    }, [initialRole]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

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
                setError("Invalid email or password");
            } else {
                // Fetch the session to check the role
                const sessionRes = await fetch("/api/auth/session");
                const session = await sessionRes.json();

                // Show success toast
                const userName = session?.user?.fullName || session?.user?.name || "User";
                toast.success(`Welcome back, ${userName}!`, {
                    description: "You have successfully logged in.",
                    duration: 3000,
                });

                if (session?.user?.role === "ADMIN") {
                    router.push("/admin");
                } else {
                    router.push("/dashboard");
                }
            }
        } catch (err) {
            setError("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-gradient-to-b from-white via-[#007EA7]/2 to-white font-sans text-[#00171F] relative overflow-hidden">
            {/* Background Grid Mesh */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#003459_1px,transparent_1px),linear-gradient(to_bottom,#003459_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.03] pointer-events-none" />

            {/* Ambient Glows */}
            <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-[#007EA7]/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-[#003459]/5 rounded-full blur-[130px] pointer-events-none" />

            {/* Left Side: Branding / Marketing */}
            <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden flex-col justify-between p-16 border-r border-[#003459]/10 bg-white/40 backdrop-blur-md">
                {/* Branding mesh */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#003459_1px,transparent_1px),linear-gradient(to_bottom,#003459_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-[0.02] pointer-events-none" />
                
                <div className="relative z-10 text-left">
                    <Link href="/" className="flex items-center gap-3 transition-transform hover:scale-[1.02] duration-200" prefetch={false}>
                        <img src="/logo.svg" alt="NPIP Logo" className="w-12 h-12" />
                        <span className="text-3xl font-black tracking-tighter text-[#00171F]">NPIP</span>
                    </Link>
                </div>

                <div className="relative z-10 max-w-lg text-left space-y-8 my-auto">
                    {/* Trust Badge */}
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#003459]/5 border border-[#003459]/10 rounded-full shadow-sm">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#007EA7] opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#007EA7]" />
                        </span>
                        <span className="text-[10px] font-extrabold text-[#007EA7] tracking-wider uppercase">
                            TIRA-Regulated National Infrastructure
                        </span>
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-4xl sm:text-5xl font-black text-[#00171F] leading-[1.1] tracking-tight">
                            Secure Your Travels <br />
                            <span className="bg-gradient-to-r from-[#00171F] via-[#003459] to-[#007EA7] bg-clip-text text-transparent">
                                with Efficiency.
                            </span>
                        </h1>
                        <p className="text-base text-slate-600 font-medium leading-relaxed">
                            Tanzania's unified portal for commercial passenger transport and ticketing insurance. Safe journeys powered by automated digital verification.
                        </p>
                    </div>

                    <div className="space-y-4">
                        {[
                            { icon: Shield, title: "Official TIRA Compliance", text: "Fully integrated under regulatory standards and approved cover guidelines." },
                            { icon: Lock, title: "Secure Authentication", text: "Protected by state-of-the-art cryptographic encryption standards." },
                            { icon: CheckCircle2, title: "Instant Cover Notes", text: "Real-time visibility into policies, vehicle cover notes, and claims." }
                        ].map((feature, i) => (
                            <div key={i} className="flex gap-4 items-start p-4 bg-white/70 border border-[#003459]/10 rounded-2xl shadow-[0_8px_30px_rgba(0,23,31,0.01)] hover:border-[#007EA7]/20 transition-all duration-300">
                                <div className="mt-0.5 w-10 h-10 rounded-xl bg-white border border-[#003459]/10 flex items-center justify-center text-[#007EA7] shadow-sm flex-shrink-0">
                                    <feature.icon className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-[#00171F] font-bold text-sm">{feature.title}</h3>
                                    <p className="text-slate-500 text-xs leading-relaxed mt-0.5">{feature.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative z-10 pt-8 border-t border-[#003459]/10 flex justify-between items-center text-slate-500 text-xs font-medium">
                    <span>&copy; {new Date().getFullYear()} NPIP. Tanzania Inc.</span>
                    <div className="flex gap-6 font-sans">
                        <Link href="/" className="hover:text-[#007EA7] transition-colors" prefetch={false}>
                            Help Desk
                        </Link>
                        <Link href="/" className="hover:text-[#007EA7] transition-colors" prefetch={false}>
                            Privacy Policy
                        </Link>
                    </div>
                </div>
            </div>

            {/* Right Side: Auth Form */}
            <div className="w-full lg:w-[55%] flex items-center justify-center p-6 sm:p-12 lg:p-20 relative z-10">
                {/* Back to Home Button */}
                <div className="absolute top-8 right-8 z-20">
                    <Link 
                        href="/" 
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-black uppercase tracking-wider text-[#003459] hover:text-[#007EA7] bg-white border border-[#003459]/10 rounded-xl shadow-sm transition-all hover:scale-105 hover:border-[#007EA7]/20"
                    >
                        &larr; Back to Home
                    </Link>
                </div>

                <div className="w-full max-w-lg space-y-8 text-left bg-white border border-[#003459]/10 p-8 sm:p-12 rounded-3xl shadow-[0_16px_50px_rgba(0,23,31,0.03)]">
                    <div className="space-y-3">
                        <div className="lg:hidden mb-6">
                            <Link href="/" className="flex items-center gap-3" prefetch={false}>
                                <img src="/logo.svg" alt="NPIP Logo" className="w-10 h-10" />
                                <span className="text-2xl font-black tracking-tighter text-[#00171F]">NPIP</span>
                            </Link>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-black text-[#00171F] tracking-tight">Login to your account</h2>
                        <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                            Welcome back! Please enter your details or select a demo account below.
                        </p>
                    </div>

                    {registered && (
                        <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl text-xs font-bold border border-emerald-200 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                            <span>Registration successful! Please sign in.</span>
                        </div>
                    )}

                    {/* Interactive Demo Portals Autofill */}
                    <div className="bg-slate-50 border border-[#003459]/10 rounded-2xl p-5 space-y-4 font-sans">
                        <div className="text-[10px] font-extrabold text-[#007EA7] uppercase tracking-wider flex items-center gap-1.5">
                            <Key className="w-3.5 h-3.5" /> Demo Portal Access — Click to Autofill
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                {
                                    role: "Super Admin",
                                    email: "admin@npip.co.tz",
                                    password: "Admin@2026",
                                    icon: Shield,
                                },
                                {
                                    role: "Insurer",
                                    email: "insurer@npip.co.tz",
                                    password: "Insurer@2026",
                                    icon: Building2,
                                },
                                {
                                    role: "Vendor",
                                    email: "vendor@npip.co.tz",
                                    password: "Vendor@2026",
                                    icon: Compass,
                                }
                            ].map((portal) => {
                                const isSelected = formData.email === portal.email;
                                const Icon = portal.icon;
                                return (
                                    <button
                                        key={portal.role}
                                        type="button"
                                        onClick={() => setFormData({ email: portal.email, password: portal.password })}
                                        className={cn(
                                            "flex flex-col items-center justify-center p-3 bg-white border rounded-xl transition-all text-center cursor-pointer relative shadow-sm hover:scale-[1.03] active:scale-[0.98] duration-200 group",
                                            isSelected 
                                                ? "border-[#007EA7] ring-2 ring-[#007EA7]/10 bg-white" 
                                                : "border-[#003459]/10 hover:border-[#007EA7]/45 hover:shadow-md"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-8 h-8 rounded-lg flex items-center justify-center transition-colors mb-2",
                                            isSelected ? "bg-[#007EA7] text-white" : "bg-slate-50 text-slate-550 group-hover:text-[#007EA7] group-hover:bg-[#007EA7]/5"
                                        )}>
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <span className="font-extrabold text-[#00171F] text-[10px] sm:text-[11px] leading-tight">{portal.role}</span>
                                        <span className="text-slate-400 text-[8px] mt-0.5 truncate w-full font-mono">{portal.email}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <form className="space-y-5" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-rose-50 text-rose-700 p-4 rounded-xl text-xs font-bold border border-rose-200 animate-in fade-in slide-in-from-top-2 text-center shadow-sm">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            {/* Email Input */}
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-extrabold text-[#003459] uppercase tracking-wider leading-none">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                                    <input
                                        name="email"
                                        type="email"
                                        required
                                        className="w-full pl-11 pr-4 py-3.5 bg-white border border-[#003459]/15 rounded-xl focus:ring-2 focus:ring-[#007EA7]/10 focus:border-[#007EA7] outline-none transition-all font-bold text-xs sm:text-sm text-[#00171F] placeholder:text-slate-450"
                                        placeholder="name@npip.co.tz"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            {/* Password Input */}
                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-extrabold text-[#003459] uppercase tracking-wider leading-none">Password</label>
                                    <Link href="#" className="text-[10px] font-extrabold text-[#007EA7] hover:underline" prefetch={false}>
                                        Forgot Password?
                                    </Link>
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
                                    <input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        className="w-full pl-11 pr-12 py-3.5 bg-white border border-[#003459]/15 rounded-xl focus:ring-2 focus:ring-[#007EA7]/10 focus:border-[#007EA7] outline-none transition-all font-bold text-xs sm:text-sm text-[#00171F] placeholder:text-slate-450"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#007EA7] transition-colors"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4.5 h-4.5" />
                                        ) : (
                                            <Eye className="w-4.5 h-4.5" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-5 pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-gradient-to-r from-[#003459] to-[#007EA7] hover:from-[#003459]/95 hover:to-[#007EA7]/95 text-white text-xs sm:text-sm font-black uppercase tracking-wider rounded-xl shadow-md shadow-[#007EA7]/10 hover:shadow-lg transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-2 cursor-pointer duration-200"
                            >
                                {loading ? "Signing in..." : "Continue"}
                                {!loading && <ArrowRight className="w-4.5 h-4.5" />}
                            </button>

                            <div className="text-center pt-2">
                                <p className="text-slate-500 text-xs font-bold">
                                    Don&apos;t have an account?{" "}
                                    <Link href="/register" className="text-[#007EA7] hover:underline transition-colors font-black" prefetch={false}>
                                        Create NPIP Account
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center font-sans font-black text-[#007EA7]">Loading NPIP...</div>}>
            <LoginForm />
        </Suspense>
    );
}