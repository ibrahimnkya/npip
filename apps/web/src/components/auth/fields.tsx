"use client";

import { forwardRef, useState } from "react";
import { AlertCircle, Check, CheckCircle2, Eye, EyeOff, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export const inputClass =
    "block h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-[#00171F] placeholder:text-slate-400 transition-colors focus:border-[#007EA7] focus:outline-none focus:ring-2 focus:ring-[#007EA7]/20 disabled:bg-slate-50";

export function Field({
    label,
    htmlFor,
    hint,
    action,
    className,
    children,
}: {
    label: string;
    htmlFor: string;
    hint?: string;
    action?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <div className={className}>
            <div className="flex items-baseline justify-between gap-4">
                <label htmlFor={htmlFor} className="text-sm font-medium text-[#00171F]">
                    {label}
                </label>
                {action}
            </div>
            <div className="mt-1.5">{children}</div>
            {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
        </div>
    );
}

export const TextInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, ...props }, ref) => <input ref={ref} className={cn(inputClass, className)} {...props} />
);
TextInput.displayName = "TextInput";

export const TextArea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
    ({ className, ...props }, ref) => (
        <textarea ref={ref} className={cn(inputClass, "h-auto resize-y py-2.5", className)} {...props} />
    )
);
TextArea.displayName = "TextArea";

export function PasswordInput(props: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
    const [visible, setVisible] = useState(false);
    return (
        <div className="relative">
            <input {...props} type={visible ? "text" : "password"} className={cn(inputClass, "pr-11", props.className)} />
            <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-600"
                aria-label={visible ? "Hide password" : "Show password"}
            >
                {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
        </div>
    );
}

const alertStyles = {
    error: { box: "border-red-200 bg-red-50 text-red-800", icon: AlertCircle, iconClass: "text-red-600" },
    success: { box: "border-emerald-200 bg-emerald-50 text-emerald-800", icon: CheckCircle2, iconClass: "text-emerald-600" },
    info: { box: "border-sky-200 bg-sky-50 text-sky-900", icon: Info, iconClass: "text-sky-600" },
};

export function FormAlert({ tone, children }: { tone: keyof typeof alertStyles; children: React.ReactNode }) {
    const { box, icon: Icon, iconClass } = alertStyles[tone];
    return (
        <div role={tone === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-md border px-4 py-3 text-sm", box)}>
            <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", iconClass)} />
            <div className="min-w-0">{children}</div>
        </div>
    );
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
    return (
        <ol className="flex items-center gap-2" aria-label="Registration progress">
            {steps.map((label, idx) => {
                const step = idx + 1;
                const done = step < current;
                const active = step === current;
                return (
                    <li key={label} className="flex flex-1 items-center gap-2" aria-current={active ? "step" : undefined}>
                        <span
                            className={cn(
                                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                                done && "border-[#003459] bg-[#003459] text-white",
                                active && "border-[#003459] text-[#003459]",
                                !done && !active && "border-slate-300 text-slate-400"
                            )}
                        >
                            {done ? <Check className="h-3.5 w-3.5" /> : step}
                        </span>
                        <span className={cn("hidden text-sm sm:block", active ? "font-medium text-[#00171F]" : "text-slate-500")}>
                            {label}
                        </span>
                        {step < steps.length && <span className={cn("h-px flex-1", done ? "bg-[#003459]" : "bg-slate-200")} />}
                    </li>
                );
            })}
        </ol>
    );
}

export const primaryButton =
    "inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#003459] px-5 text-sm font-medium text-white transition-colors hover:bg-[#00284a] disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButton =
    "inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 text-sm font-medium text-[#003459] transition-colors hover:bg-slate-50";
