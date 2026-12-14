"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AddIcon } from "@/components/dashboard/icons";
import { toast } from "sonner";
import VehiclesTable from "@/components/dashboard/VehiclesTable";
import { PageHeader, PageSkeleton, button, UnavailableNotice } from "@/components/dashboard/ui";
import { Field, FormAlert, PasswordInput, TextInput } from "@/components/auth/fields";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRoleList } from "@/components/dashboard/useRoleList";

const emptyForm = {
    vehicleRegistrationNumber: "",
    vehicleRegistrationDate: "",
    vehicleMake: "",
    vehicleModel: "",
    insurerTin: "",
    insurerName: "",
    clientSecret: "",
};

export default function VendorVehiclesPage() {
    const { items: vehicles, loading, error, unavailable, reload } = useRoleList("/api/vendor/vehicles", "VENDOR");
    const [modalOpen, setModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [formData, setFormData] = useState(emptyForm);
    const searchParams = useSearchParams();
    const router = useRouter();

    // The "Register vehicle" quick action links here with ?new=1.
    useEffect(() => {
        if (searchParams.get("new") === "1") {
            setModalOpen(true);
            router.replace("/dashboard/vendor/vehicles", { scroll: false });
        }
    }, [searchParams, router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setFormError(null);
        try {
            const res = await fetch("/api/vendor/vehicles", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                toast.success("Vehicle registered");
                setModalOpen(false);
                setFormData(emptyForm);
                reload();
            } else {
                const err = await res.json().catch(() => ({}));
                setFormError(err.error || "The vehicle could not be registered.");
            }
        } catch {
            setFormError("The vehicle could not be registered. Check your connection and try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <PageSkeleton stats={0} rows={6} />;

    const addButton = (
        <button onClick={() => setModalOpen(true)} className={button.primary}>
            <AddIcon className="h-[18px] w-[18px]" />
            Register vehicle
        </button>
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Vehicles"
                description="Each vehicle is linked to the insurer that covers passengers travelling on it."
                actions={addButton}
            />
            {error && <FormAlert tone="error">{error}</FormAlert>}
            {unavailable && <UnavailableNotice what="Vehicles" />}
            <VehiclesTable role="VENDOR"
                vehicles={vehicles}
                emptyDescription="Register a vehicle and its insurer before your booking system issues tickets for it."
                emptyAction={addButton}
            />

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="max-w-lg sm:rounded-lg">
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-base font-semibold text-[#00171F]">Register a vehicle</DialogTitle>
                        <DialogDescription className="text-sm text-slate-500">
                            Use the details on the vehicle's registration card and its insurance policy.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {formError && <FormAlert tone="error">{formError}</FormAlert>}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Registration number" htmlFor="vehicleRegistrationNumber">
                                <TextInput id="vehicleRegistrationNumber" name="vehicleRegistrationNumber" value={formData.vehicleRegistrationNumber} onChange={handleChange} placeholder="T 321 CBA" required />
                            </Field>
                            <Field label="Registration date" htmlFor="vehicleRegistrationDate">
                                <TextInput id="vehicleRegistrationDate" name="vehicleRegistrationDate" type="date" value={formData.vehicleRegistrationDate} onChange={handleChange} required />
                            </Field>
                            <Field label="Make" htmlFor="vehicleMake">
                                <TextInput id="vehicleMake" name="vehicleMake" value={formData.vehicleMake} onChange={handleChange} placeholder="Toyota" required />
                            </Field>
                            <Field label="Model" htmlFor="vehicleModel">
                                <TextInput id="vehicleModel" name="vehicleModel" value={formData.vehicleModel} onChange={handleChange} placeholder="Coaster" required />
                            </Field>
                        </div>
                        <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
                            <Field label="Insurer TIN" htmlFor="insurerTin">
                                <TextInput id="insurerTin" name="insurerTin" value={formData.insurerTin} onChange={handleChange} placeholder="123-456-789" required />
                            </Field>
                            <Field label="Insurer name" htmlFor="insurerName">
                                <TextInput id="insurerName" name="insurerName" value={formData.insurerName} onChange={handleChange} placeholder="Insurance company name" required />
                            </Field>
                        </div>
                        <div className="border-t border-slate-200 pt-4">
                            <Field label="Client secret" htmlFor="clientSecret" hint="Used once to submit the vehicle to NPIP. It is not stored.">
                                <PasswordInput id="clientSecret" name="clientSecret" autoComplete="off" value={formData.clientSecret} onChange={handleChange} required />
                            </Field>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setModalOpen(false)} className={button.secondary}>
                                Cancel
                            </button>
                            <button type="submit" disabled={submitting} className={button.primary}>
                                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                                Register vehicle
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
