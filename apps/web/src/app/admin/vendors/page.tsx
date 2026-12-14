"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { features } from "@/lib/site";
import { PUBLIC_API_BASE_URL } from "@/lib/api";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Field, FormAlert, PasswordInput, TextInput } from "@/components/auth/fields";
import { AddIcon, BusIcon, CopyIcon, SearchIcon } from "@/components/dashboard/icons";
import { EmptyState, PageHeader, PageSkeleton, Panel, StatusBadge, button, input, table, UnavailableNotice, formatDate } from "@/components/dashboard/ui";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRoleList } from "@/components/dashboard/useRoleList";

const emptyForm = { name: "", email: "", contactPhone: "", applicationName: "", domain: "", portalPassword: "" };

export default function AdminVendorsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { items: vendors, loading, error, unavailable, reload } = useRoleList("/api/admin/vendors", "ADMIN");
    const [query, setQuery] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [formData, setFormData] = useState(emptyForm);
    const [created, setCreated] = useState<any | null>(null);
    const [copied, setCopied] = useState<string | null>(null);
    const [togglingId, setTogglingId] = useState<string | null>(null);
    // Portal sign-in for an operator that already exists in production.
    const [access, setAccess] = useState<any | null>(null);
    const [accessPassword, setAccessPassword] = useState("");
    const [accessError, setAccessError] = useState<string | null>(null);
    const [accessSaving, setAccessSaving] = useState(false);

    const openAccess = (v: any) => {
        setAccess(v);
        setAccessPassword("");
        setAccessError(null);
    };

    const saveAccess = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!access) return;
        setAccessSaving(true);
        setAccessError(null);
        try {
            const res = await fetch("/api/admin/vendors/portal-access", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: access.email, password: accessPassword }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setAccessError(data.error || "The sign-in could not be saved.");
                return;
            }
            toast.success(data.reset ? `Password reset for ${access.name}` : `${access.name} can now sign in to the operator portal`);
            setAccess(null);
            reload();
        } catch {
            setAccessError("The sign-in could not be saved. Check your connection and try again.");
        } finally {
            setAccessSaving(false);
        }
    };

    // "Register operator" quick action links here with ?new=1.
    useEffect(() => {
        if (searchParams.get("new") === "1") {
            setModalOpen(true);
            router.replace("/admin/vendors");
        }
    }, [searchParams, router]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return vendors;
        return vendors.filter((v: any) =>
            [v.name, v.email, v.contactPhone, v.applicationName, v.clientId].some((x) => (x || "").toLowerCase().includes(q))
        );
    }, [vendors, query]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const toggleStatus = async (id: string, isActive: boolean) => {
        setTogglingId(id);
        try {
            const res = await fetch("/api/admin/vendors", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, isActive: !isActive }),
            });
            if (!res.ok) throw new Error();
            toast.success(isActive ? "Operator deactivated" : "Operator activated");
            reload();
        } catch {
            toast.error("The operator's status could not be changed");
        } finally {
            setTogglingId(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setFormError(null);
        try {
            const res = await fetch("/api/admin/vendors", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                setCreated(await res.json());
                setFormData(emptyForm);
                reload();
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || "The operator could not be registered.");
            }
        } catch {
            setFormError("The operator could not be registered. Check your connection and try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const closeModal = (open: boolean) => {
        setModalOpen(open);
        if (!open) {
            setCreated(null);
            setFormError(null);
        }
    };

    const copy = async (text: string, key: string) => {
        await navigator.clipboard.writeText(text);
        setCopied(key);
        setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000);
    };

    if (loading) return <PageSkeleton stats={0} rows={6} />;

    const addButton = (
        <button onClick={() => setModalOpen(true)} className={button.primary}>
            <AddIcon className="h-[18px] w-[18px]" />
            Register operator
        </button>
    );

    return (
        <div className="space-y-6">
            <PageHeader title="Operators" description="Transport operators connected to NPIP and their API access." actions={addButton} />
            {error && <FormAlert tone="error">{error}</FormAlert>}
            {unavailable && <UnavailableNotice what="Operators" />}

            {!unavailable && (
            <Panel
                title={`${filtered.length} ${filtered.length === 1 ? "operator" : "operators"}`}
                bodyClassName="p-0"
                actions={
                    <label className="relative block w-full sm:w-80">
                        <span className="sr-only">Search operators</span>
                        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search by name, email, phone or client ID"
                            className={`${input} pl-9`}
                        />
                    </label>
                }
            >
                {filtered.length > 0 ? (
                    <div className={table.wrapper}>
                        <table className={table.table}>
                            <thead className={table.head}>
                                <tr>
                                    <th className={table.th}>Operator</th>
                                    <th className={table.th}>Contact</th>
                                    <th className={table.th}>Booking system</th>
                                    <th className={table.th}>Client ID</th>
                                    <th className={table.th}>Registered</th>
                                    <th className={table.th}>API access</th>
                                    <th className={table.th}>Portal sign-in</th>
                                    <th className={table.th}>
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((v: any) => (
                                    <tr key={v.id} className={table.row}>
                                        <td className={`${table.td} font-medium text-[#00171F]`}>{v.name}</td>
                                        <td className={table.td}>
                                            <span className="block">{v.email}</span>
                                            <span className="block text-slate-500">{v.contactPhone}</span>
                                        </td>
                                        <td className={table.td}>
                                            {v.applicationName || "—"}
                                            {v.domain && <span className="block text-slate-500">{v.domain}</span>}
                                        </td>
                                        <td className={`${table.td} font-mono text-xs`}>{v.clientId || "—"}</td>
                                        <td className={`${table.td} whitespace-nowrap`}>{formatDate(v.createdAt)}</td>
                                        <td className={table.td}>
                                            <StatusBadge tone={v.isActive ? "success" : "neutral"}>{v.isActive ? "Active" : "Inactive"}</StatusBadge>
                                        </td>
                                        <td className={`${table.td} whitespace-nowrap`}>
                                            <StatusBadge tone={v.portalReady ? "success" : "warning"}>{v.portalReady ? "Set up" : "Not set up"}</StatusBadge>
                                        </td>
                                        <td className={`${table.td} whitespace-nowrap text-right`}>
                                            <button onClick={() => openAccess(v)} className="text-sm font-medium text-[#007EA7] hover:underline">
                                                {v.portalReady ? "Reset password" : "Set up sign-in"}
                                            </button>
                                            {features.operatorStatusToggle && (
                                                <button
                                                    onClick={() => toggleStatus(v.id, v.isActive)}
                                                    disabled={togglingId === v.id}
                                                    className={`ml-4 text-sm font-medium hover:underline disabled:opacity-50 ${v.isActive ? "text-red-700" : "text-[#007EA7]"}`}
                                                >
                                                    {v.isActive ? "Deactivate" : "Activate"}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState
                        icon={BusIcon}
                        title={query ? "No operators match your search" : "No operators yet"}
                        description={query ? undefined : "Register an operator to issue API credentials for their booking system."}
                        action={query ? undefined : addButton}
                    />
                )}
            </Panel>
            )}

            <Dialog open={!!access} onOpenChange={(open) => !open && setAccess(null)}>
                <DialogContent className="max-w-md sm:rounded-lg">
                    {access && (
                        <form onSubmit={saveAccess} className="space-y-5">
                            <DialogHeader className="text-left">
                                <DialogTitle className="text-base font-semibold text-[#00171F]">
                                    {access.portalReady ? "Reset portal password" : "Set up portal sign-in"}
                                </DialogTitle>
                                <DialogDescription className="text-sm text-slate-500">
                                    {access.name} signs in to the operator portal with <span className="font-medium text-[#00171F]">{access.email}</span> and
                                    this password. Their API credentials don&apos;t change.
                                </DialogDescription>
                            </DialogHeader>
                            {accessError && <FormAlert tone="error">{accessError}</FormAlert>}
                            <Field label="Portal password" htmlFor="accessPassword" hint="At least 8 characters. Share it with the operator securely.">
                                <PasswordInput
                                    id="accessPassword"
                                    name="accessPassword"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                    value={accessPassword}
                                    onChange={(e) => setAccessPassword(e.target.value)}
                                />
                            </Field>
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setAccess(null)} className={button.secondary}>
                                    Cancel
                                </button>
                                <button type="submit" disabled={accessSaving || accessPassword.length < 8} className={button.primary}>
                                    {accessSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                                    {access.portalReady ? "Reset password" : "Set up sign-in"}
                                </button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={modalOpen} onOpenChange={closeModal}>
                <DialogContent className="max-w-lg sm:rounded-lg">
                    {created ? (
                        <>
                            <DialogHeader className="text-left">
                                <DialogTitle className="text-base font-semibold text-[#00171F]">Operator registered</DialogTitle>
                                <DialogDescription className="text-sm text-slate-500">
                                    Copy the client secret now: it is shown only once. Share both values, and the portal password, with {created.name} securely.
                                </DialogDescription>
                            </DialogHeader>
                            <dl className="space-y-4">
                                {[
                                    { id: "client", label: "Client ID", value: created.clientId },
                                    { id: "secret", label: "Client secret", value: created.clientSecret },
                                ].map((row) => (
                                    <div key={row.id}>
                                        <dt className="text-sm font-medium">{row.label}</dt>
                                        <dd className="mt-1.5 flex gap-2">
                                            <code className="flex h-9 min-w-0 flex-1 items-center overflow-x-auto whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-3 font-mono text-[13px]">
                                                {row.value}
                                            </code>
                                            <button type="button" onClick={() => copy(row.value, row.id)} className={button.secondary} aria-label={`Copy ${row.label}`}>
                                                {copied === row.id ? <Check className="h-4 w-4 text-emerald-600" /> : <CopyIcon className="h-4 w-4" />}
                                                {copied === row.id ? "Copied" : "Copy"}
                                            </button>
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                            {created.showcase && (
                                <FormAlert tone="info">
                                    Registered in the portal&apos;s showcase data only. These credentials don&apos;t work with the live NPIP API.
                                </FormAlert>
                            )}
                            {created.portalReady === false && (
                                <FormAlert tone="error">The operator was registered, but their portal sign-in could not be created. Contact technical support.</FormAlert>
                            )}
                            <p className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
                                The operator signs in to the portal to add their vehicles. Their booking system exchanges these credentials for an
                                access token at <code className="font-mono text-[13px] text-[#00171F]">POST {PUBLIC_API_BASE_URL}/auth/token</code>, then
                                submits tickets.
                            </p>
                            <div className="flex justify-end gap-2">
                                <button onClick={() => closeModal(false)} className={button.primary}>
                                    Done
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <DialogHeader className="text-left">
                                <DialogTitle className="text-base font-semibold text-[#00171F]">Register an operator</DialogTitle>
                                <DialogDescription className="text-sm text-slate-500">
                                    API credentials are created for the operator as soon as you register them.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {formError && <FormAlert tone="error">{formError}</FormAlert>}
                                <Field label="Company name" htmlFor="name">
                                    <TextInput id="name" name="name" value={formData.name} onChange={handleChange} required />
                                </Field>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Contact email" htmlFor="email">
                                        <TextInput id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
                                    </Field>
                                    <Field label="Contact phone" htmlFor="contactPhone">
                                        <TextInput id="contactPhone" name="contactPhone" type="tel" value={formData.contactPhone} onChange={handleChange} placeholder="+255" required />
                                    </Field>
                                    <Field label="Booking system name" htmlFor="applicationName" hint="Optional">
                                        <TextInput id="applicationName" name="applicationName" value={formData.applicationName} onChange={handleChange} />
                                    </Field>
                                    <Field label="Website or domain" htmlFor="domain" hint="Optional">
                                        <TextInput id="domain" name="domain" value={formData.domain} onChange={handleChange} placeholder="example.co.tz" />
                                    </Field>
                                </div>
                                <Field label="Portal password" htmlFor="portalPassword" hint="At least 8 characters. The operator signs in to the portal with their email and this password.">
                                    <PasswordInput id="portalPassword" name="portalPassword" autoComplete="new-password" value={formData.portalPassword} onChange={handleChange} required />
                                </Field>
                                <div className="flex justify-end gap-2 pt-2">
                                    <button type="button" onClick={() => closeModal(false)} className={button.secondary}>
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={submitting} className={button.primary}>
                                        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                                        Register operator
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
