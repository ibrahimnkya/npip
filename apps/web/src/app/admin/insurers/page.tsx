"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Field, FormAlert, PasswordInput, TextArea, TextInput } from "@/components/auth/fields";
import { InsurerIcon, SearchIcon } from "@/components/dashboard/icons";
import { EmptyState, PageHeader, Panel, StatusBadge, button, input } from "@/components/dashboard/ui";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/*
 * Insurers, using the two insurer endpoints the API offers:
 *   GET  /insurer/lookup/{tin}  the company an operator added with a vehicle
 *   POST /insurer/register      create the company's sign-in
 * A full list with approval returns with features.insurerDirectory.
 */

type Company = {
    tin: string;
    name: string;
    email: string;
    contactPerson: string;
    phone: string;
    registrationNumber: string;
    address: string;
    description: string;
    registered: boolean;
};

const emptyForm = { contactPerson: "", email: "", phone: "", brelaNumber: "", physicalAddress: "", natureOfBusiness: "", password: "" };

export default function AdminInsurersPage() {
    const [tin, setTin] = useState("");
    const [searching, setSearching] = useState(false);
    const [company, setCompany] = useState<Company | null>(null);
    const [lookupError, setLookupError] = useState<string | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const lookup = async (e: React.FormEvent) => {
        e.preventDefault();
        const value = tin.trim();
        if (!value) return;
        setSearching(true);
        setLookupError(null);
        setCompany(null);
        try {
            const res = await fetch(`/api/insurer/lookup/${encodeURIComponent(value)}`);
            const data = await res.json().catch(() => ({}));
            if (res.ok) setCompany(data);
            else setLookupError(data.error || "The lookup failed. Please try again.");
        } catch {
            setLookupError("The lookup failed. Check your connection and try again.");
        } finally {
            setSearching(false);
        }
    };

    const openForm = () => {
        if (!company) return;
        setForm({
            contactPerson: company.contactPerson,
            email: company.email,
            phone: company.phone,
            brelaNumber: company.registrationNumber,
            physicalAddress: company.address,
            natureOfBusiness: company.description,
            password: "",
        });
        setFormError(null);
        setFormOpen(true);
    };

    const onFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const register = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!company) return;
        if (form.password.length < 8) {
            setFormError("The temporary password must be at least 8 characters long.");
            return;
        }
        setSubmitting(true);
        setFormError(null);
        try {
            const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    tinNumber: company.tin,
                    companyName: company.name,
                    fullName: form.contactPerson,
                    email: form.email,
                    phone: form.phone,
                    brelaNumber: form.brelaNumber,
                    physicalAddress: form.physicalAddress,
                    natureOfBusiness: form.natureOfBusiness,
                    password: form.password,
                    confirmPassword: form.password,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setFormError(data.error || "Registration failed.");
                return;
            }
            toast.success(`${company.name} can now sign in`);
            setCompany({ ...company, registered: true, email: form.email });
            setFormOpen(false);
        } catch {
            setFormError("Registration failed. Check your connection and try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Insurers"
                description="Insurers are added to NPIP when an operator registers a vehicle with their TIN. Look one up to check it or set up its sign-in."
            />

            <Panel title="Look up an insurer">
                <form onSubmit={lookup} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <label className="block flex-1 sm:max-w-md">
                        <span className="text-sm font-medium text-[#00171F]">Taxpayer identification number (TIN)</span>
                        <span className="relative mt-1.5 block">
                            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input value={tin} onChange={(e) => setTin(e.target.value)} placeholder="e.g. 100-200-300" className={`${input} pl-9`} />
                        </span>
                    </label>
                    <button type="submit" disabled={searching || !tin.trim()} className={button.primary}>
                        {searching && <Loader2 className="h-4 w-4 animate-spin" />}
                        Look up
                    </button>
                </form>
            </Panel>

            {lookupError && <FormAlert tone="error">{lookupError}</FormAlert>}

            {company ? (
                <Panel
                    title={company.name || "Insurance company"}
                    description={`TIN ${company.tin}`}
                    actions={
                        company.registered ? (
                            <StatusBadge tone="success">Sign-in set up</StatusBadge>
                        ) : (
                            <>
                                <StatusBadge tone="warning">Awaiting registration</StatusBadge>
                                <button onClick={openForm} className={button.primary}>
                                    Set up sign-in
                                </button>
                            </>
                        )
                    }
                >
                    <dl className="grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            ["Contact person", company.contactPerson],
                            ["Email address", company.email],
                            ["Phone number", company.phone],
                            ["BRELA registration number", company.registrationNumber],
                            ["Head office address", company.address],
                            ["Description", company.description],
                        ].map(([label, value]) => (
                            <div key={label}>
                                <dt className="text-slate-500">{label}</dt>
                                <dd className="mt-1 text-[#00171F]">{value || "Not provided yet"}</dd>
                            </div>
                        ))}
                    </dl>
                    {!company.registered && (
                        <p className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-600">
                            The insurer can also do this themselves from the public &ldquo;Register as an insurer&rdquo; page.
                        </p>
                    )}
                </Panel>
            ) : (
                !lookupError && (
                    <div className="rounded-lg border border-dashed border-slate-300 bg-white">
                        <EmptyState
                            icon={InsurerIcon}
                            title="Enter a TIN to see the insurer"
                            description="You'll see the company's details and whether its sign-in has been set up."
                        />
                    </div>
                )
            )}

            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto sm:rounded-lg">
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-base font-semibold text-[#00171F]">Set up sign-in for {company?.name}</DialogTitle>
                        <DialogDescription className="text-sm text-slate-500">
                            Creates the insurer&apos;s account. Share the temporary password with them securely.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={register} className="space-y-4">
                        {formError && <FormAlert tone="error">{formError}</FormAlert>}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Contact person" htmlFor="contactPerson">
                                <TextInput id="contactPerson" name="contactPerson" value={form.contactPerson} onChange={onFormChange} required />
                            </Field>
                            <Field label="Phone number" htmlFor="phone">
                                <TextInput id="phone" name="phone" type="tel" placeholder="+255" value={form.phone} onChange={onFormChange} required />
                            </Field>
                        </div>
                        <Field label="Sign-in email address" htmlFor="email">
                            <TextInput id="email" name="email" type="email" value={form.email} onChange={onFormChange} required />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="BRELA registration number" htmlFor="brelaNumber">
                                <TextInput id="brelaNumber" name="brelaNumber" value={form.brelaNumber} onChange={onFormChange} required />
                            </Field>
                            <Field label="Head office address" htmlFor="physicalAddress">
                                <TextInput id="physicalAddress" name="physicalAddress" value={form.physicalAddress} onChange={onFormChange} required />
                            </Field>
                        </div>
                        <Field label="Description" htmlFor="natureOfBusiness">
                            <TextArea id="natureOfBusiness" name="natureOfBusiness" rows={2} value={form.natureOfBusiness} onChange={onFormChange} required />
                        </Field>
                        <Field label="Temporary password" htmlFor="password" hint="At least 8 characters.">
                            <PasswordInput id="password" name="password" autoComplete="new-password" value={form.password} onChange={onFormChange} required />
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setFormOpen(false)} className={button.secondary}>
                                Cancel
                            </button>
                            <button type="submit" disabled={submitting} className={button.primary}>
                                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                                Create sign-in
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
