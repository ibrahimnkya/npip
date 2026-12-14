import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/*
 * Shared building blocks for the admin, insurer and operator dashboards.
 * Plain, consistent styling: white panels, slate borders, navy accents,
 * sentence-case labels and no decorative effects.
 */

export function PageHeader({
    title,
    description,
    actions,
}: {
    title: string;
    description?: React.ReactNode;
    actions?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                <h1 className="text-2xl font-semibold tracking-tight text-[#00171F]">{title}</h1>
                {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}

export function StatCard({
    label,
    value,
    hint,
    icon: Icon,
}: {
    label: string;
    value: React.ReactNode;
    hint?: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
}) {
    return (
        <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-slate-600">{label}</p>
                {Icon && <Icon className="h-4 w-4 text-slate-400" />}
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[#00171F]">{value}</p>
            {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
    );
}

export function Panel({
    title,
    description,
    actions,
    children,
    className,
    bodyClassName,
}: {
    title?: string;
    description?: React.ReactNode;
    actions?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    bodyClassName?: string;
}) {
    // The header stays under the top bar (h-16) while the panel scrolls, and wraps the
    // actions under the title when the panel is too narrow for both.
    return (
        <section className={cn("rounded-lg border border-slate-200 bg-white", className)}>
            {(title || actions) && (
                <div className="sticky top-16 z-10 flex flex-col gap-3 rounded-t-lg border-b border-slate-200 bg-white px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between print:static">
                    <div className="min-w-0 sm:min-w-[12rem] sm:flex-1">
                        {title && <h2 className="text-base font-semibold text-[#00171F]">{title}</h2>}
                        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
                    </div>
                    {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
                </div>
            )}
            <div className={cn("p-5", bodyClassName)}>{children}</div>
        </section>
    );
}

const badgeTones = {
    neutral: "bg-slate-100 text-slate-700",
    success: "bg-emerald-50 text-emerald-700",
    warning: "bg-amber-50 text-amber-800",
    danger: "bg-red-50 text-red-700",
    info: "bg-sky-50 text-sky-800",
};

export type BadgeTone = keyof typeof badgeTones;

export function StatusBadge({ tone = "neutral", children }: { tone?: BadgeTone; children: React.ReactNode }) {
    return (
        <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", badgeTones[tone])}>
            {children}
        </span>
    );
}

/** Maps common status strings from the API to a badge tone and readable label. */
export function statusTone(status?: string | null): { tone: BadgeTone; label: string } {
    const s = (status || "").toUpperCase();
    const label = s ? s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, " ") : "Unknown";
    if (["PAID", "ACTIVE", "APPROVED", "CONFIRMED", "ISSUED", "COMPLETED", "SUCCESS", "VERIFIED", "SETTLED"].includes(s)) return { tone: "success", label };
    if (["PENDING", "PROCESSING", "UNPAID", "AWAITING", "IN_REVIEW", "OPEN"].includes(s)) return { tone: "warning", label };
    if (["FAILED", "REJECTED", "CANCELLED", "EXPIRED", "SUSPENDED", "INACTIVE", "DECLINED"].includes(s)) return { tone: "danger", label };
    return { tone: "neutral", label };
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
}: {
    icon?: React.ComponentType<{ className?: string }>;
    title: string;
    description?: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col items-center px-6 py-12 text-center">
            {Icon && <Icon className="h-8 w-8 text-slate-300" />}
            <p className="mt-3 text-sm font-medium text-[#00171F]">{title}</p>
            {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}

/* Table styling shared by list pages */
export const table = {
    wrapper: "overflow-x-auto",
    table: "w-full min-w-[640px] text-left text-sm",
    head: "border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500",
    th: "px-5 py-3 font-medium",
    row: "border-b border-slate-100 last:border-0 hover:bg-slate-50/60",
    td: "px-5 py-3 text-slate-700",
};

/* Buttons */
export const button = {
    primary:
        "inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#003459] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#00284a] disabled:cursor-not-allowed disabled:opacity-60",
    secondary:
        "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60",
    ghost: "inline-flex h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100",
    danger:
        "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-3.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50",
};

export const input =
    "block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-[#00171F] placeholder:text-slate-400 focus:border-[#007EA7] focus:outline-none focus:ring-2 focus:ring-[#007EA7]/20";

/* Skeletons */
export function StatsSkeleton({ count = 4 }: { count?: number }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="rounded-lg border border-slate-200 bg-white p-5">
                    <Skeleton className="h-4 w-24 bg-slate-100" />
                    <Skeleton className="mt-3 h-7 w-20 bg-slate-200" />
                    <Skeleton className="mt-2 h-3 w-32 bg-slate-100" />
                </div>
            ))}
        </div>
    );
}

export function TableSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
    return (
        <div className="rounded-lg border border-slate-200 bg-white" aria-busy="true">
            <div className="border-b border-slate-200 px-5 py-4">
                <Skeleton className="h-5 w-40 bg-slate-200" />
            </div>
            <div className="divide-y divide-slate-100">
                {Array.from({ length: rows }).map((_, r) => (
                    <div key={r} className="flex gap-6 px-5 py-4">
                        {Array.from({ length: columns }).map((_, c) => (
                            <Skeleton key={c} className={cn("h-4 bg-slate-100", c === 0 ? "w-40" : "flex-1")} />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function PageSkeleton({ stats = 4, rows = 6 }: { stats?: number; rows?: number }) {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Loading">
            <div className="border-b border-slate-200 pb-6">
                <Skeleton className="h-7 w-56 bg-slate-200" />
                <Skeleton className="mt-2 h-4 w-80 bg-slate-100" />
            </div>
            {stats > 0 && <StatsSkeleton count={stats} />}
            <TableSkeleton rows={rows} />
        </div>
    );
}

export function formatTZS(amount: number | null | undefined) {
    return `TZS ${Math.round(amount || 0).toLocaleString("en-US")}`;
}

export function formatDate(value?: string | Date | null) {
    if (!value) return "—";
    return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Shown when the NPIP API does not offer the data a page needs yet. */
export function UnavailableNotice({ what }: { what: string }) {
    return (
        <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#00171F]">{what} aren&apos;t available yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                The NPIP API doesn&apos;t provide this information yet. This page will fill in automatically once it does.
            </p>
        </div>
    );
}
