import Link from "@/components/landing/Link";
import { ArrowLeft, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthShellProps {
    /** Heading and points shown in the brand panel (large screens only). */
    panelTitle: string;
    panelPoints: string[];
    /** Width of the form column content. */
    width?: "sm" | "lg";
    children: React.ReactNode;
}

export default function AuthShell({ panelTitle, panelPoints, width = "sm", children }: AuthShellProps) {
    return (
        <div className="grid min-h-screen bg-white text-[#00171F] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {/* Brand panel */}
            <aside className="relative isolate hidden overflow-hidden bg-[#003459] text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_100%_60%_at_50%_0%,#000_30%,transparent_100%)]"
                />

                <Link href="/" prefetch={false} className="flex items-center gap-3">
                    <img src="/logo.svg" alt="" className="h-10 w-10 object-contain" />
                    <span className="leading-tight">
                        <span className="block text-base font-bold">NPIP</span>
                        <span className="block text-xs text-slate-300">National Passenger Insurance Portal</span>
                    </span>
                </Link>

                <div className="max-w-md">
                    <h2 className="text-3xl font-bold leading-tight tracking-tight">{panelTitle}</h2>
                    <ul className="mt-8 space-y-4">
                        {panelPoints.map((point) => (
                            <li key={point} className="flex gap-3 text-sm leading-relaxed text-slate-200">
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10">
                                    <Check className="h-3 w-3" />
                                </span>
                                {point}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="space-y-4 border-t border-white/15 pt-6 text-xs text-slate-300">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <span className="flex items-center gap-2">
                            <img src="/tira_logo.png" alt="TIRA" className="h-8 w-8 object-contain" />
                            Cover registered with TIRA
                        </span>
                        <span className="flex items-center gap-2">
                            <img src="/regulators/latra.png" alt="LATRA" className="h-6 w-auto object-contain" />
                            LATRA-licensed operators
                        </span>
                    </div>
                    <p>© {new Date().getFullYear()} National Passenger Insurance Portal</p>
                </div>
            </aside>

            {/* Form column */}
            <main className="flex min-h-screen flex-col">
                <div className="flex items-center justify-between px-6 py-5 sm:px-10">
                    <Link href="/" prefetch={false} className="flex items-center gap-2.5 lg:invisible">
                        <img src="/logo.svg" alt="" className="h-8 w-8 object-contain" />
                        <span className="text-base font-bold">NPIP</span>
                    </Link>
                    <Link
                        href="/"
                        prefetch={false}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#007EA7]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to home
                    </Link>
                </div>

                <div className="flex flex-1 items-center justify-center px-6 pb-16 pt-4 sm:px-10">
                    <div className={cn("w-full", width === "sm" ? "max-w-md" : "max-w-xl")}>{children}</div>
                </div>
            </main>
        </div>
    );
}
