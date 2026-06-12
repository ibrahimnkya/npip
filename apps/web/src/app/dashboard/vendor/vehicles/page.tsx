"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
    Bus,
    Plus,
    Search,
    Loader2,
    Calendar,
    Settings,
    Shield,
    X,
    CheckCircle
} from "lucide-react";
import { toast } from "sonner";

export default function VendorVehiclesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);

    const [formData, setFormData] = useState({
        vehicleRegistrationNumber: "",
        vehicleRegistrationDate: "",
        vehicleMake: "",
        vehicleModel: "",
        insurerTin: "",
        insurerName: ""
    });

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (session && session.user?.role === "VENDOR") {
            fetchVehicles();
        }
    }, [session]);

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/vendor/vehicles");
            if (res.ok) {
                const data = await res.json();
                setVehicles(data);
            }
        } catch (error) {
            console.error("Failed to fetch vehicles:", error);
            toast.error("Failed to load vehicle fleet");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitLoading(true);

        try {
            const res = await fetch("/api/vendor/vehicles", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast.success("Vehicle registered successfully!");
                setModalOpen(false);
                setFormData({
                    vehicleRegistrationNumber: "",
                    vehicleRegistrationDate: "",
                    vehicleMake: "",
                    vehicleModel: "",
                    insurerTin: "",
                    insurerName: ""
                });
                fetchVehicles();
            } else {
                const err = await res.json();
                toast.error(err.error || "Failed to register vehicle");
            }
        } catch (error) {
            console.error("Register vehicle error:", error);
            toast.error("Failed to register vehicle");
        } finally {
            setSubmitLoading(false);
        }
    };

    const filteredVehicles = vehicles.filter(v =>
        v.vehicleRegistrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.vehicleMake.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.vehicleModel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.insurer?.companyName || v.insurer?.fullName).toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (status === "loading" || loading) {
        return (
            <div className="flex items-center justify-center min-h-[80vh] bg-transparent">
                <div className="text-center">
                    <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="absolute inset-0 border-3 border-slate-100 rounded-full"></div>
                        <div className="absolute inset-0 border-3 border-brand-green border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Accessing Fleet Directory...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-12 font-sans bg-transparent">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/60 pb-5">
                <div>
                    <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <Bus className="w-5 h-5 text-brand-green" />
                        My Vehicle Fleet
                    </h1>
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                        Register and manage active transport passenger buses mapped to underwriters.
                    </p>
                </div>
                <button
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-green text-white text-xs font-extrabold uppercase tracking-widest rounded-xl hover:bg-brand-green/95 transition-all shadow-md shadow-brand-green/20 hover:shadow-lg active:scale-98 cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    Add Vehicle
                </button>
            </div>

            {/* Filter bar */}
            <div className="flex items-center bg-white border border-slate-200/80 rounded-2xl p-3 shadow-sm max-w-md">
                <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                <input
                    type="text"
                    placeholder="Search by plate number, make, model or insurer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs font-semibold text-slate-800 placeholder-slate-400"
                />
            </div>

            {/* Grid/Table */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
                {filteredVehicles.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold uppercase text-slate-450 tracking-wider">
                                    <th className="px-6 py-3.5">Plate Number</th>
                                    <th className="px-6 py-3.5">Make & Model</th>
                                    <th className="px-6 py-3.5">Reg. Date</th>
                                    <th className="px-6 py-3.5">Insurance Company</th>
                                    <th className="px-6 py-3.5">TIN Number</th>
                                    <th className="px-6 py-3.5 text-right">Coverage</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredVehicles.map((v: any) => (
                                    <tr key={v.id} className="hover:bg-slate-50/50 transition-colors text-xs font-semibold text-slate-700">
                                        <td className="px-6 py-4 font-mono font-bold text-slate-900">{v.vehicleRegistrationNumber}</td>
                                        <td className="px-6 py-4">{v.vehicleMake} {v.vehicleModel}</td>
                                        <td className="px-6 py-4 text-slate-550">
                                            {new Date(v.vehicleRegistrationDate).toLocaleDateString("en-GB", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric"
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-slate-800">{v.insurer?.companyName || v.insurer?.fullName}</td>
                                        <td className="px-6 py-4 text-slate-550 font-mono">{v.insurer?.tinNumber}</td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="inline-flex px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                Active
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="py-16 text-center">
                        <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-450">
                            <Bus className="w-6 h-6 opacity-40" />
                        </div>
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">No vehicles found</h3>
                        <p className="text-[11px] text-slate-500 font-semibold max-w-sm mx-auto">
                            Add a vehicle to map it to an insurer company, enabling ticket premium generation.
                        </p>
                    </div>
                )}
            </div>

            {/* Manual Register Modal */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                        {/* Title */}
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                                <Bus className="w-4 h-4 text-brand-green" />
                                Register New Vehicle
                            </h3>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450">Plate Number *</label>
                                    <input
                                        type="text"
                                        name="vehicleRegistrationNumber"
                                        placeholder="e.g. T321CBA"
                                        value={formData.vehicleRegistrationNumber}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450">Registration Date *</label>
                                    <input
                                        type="date"
                                        name="vehicleRegistrationDate"
                                        value={formData.vehicleRegistrationDate}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-455">Make *</label>
                                    <input
                                        type="text"
                                        name="vehicleMake"
                                        placeholder="e.g. Toyota"
                                        value={formData.vehicleMake}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-455">Model *</label>
                                    <input
                                        type="text"
                                        name="vehicleModel"
                                        placeholder="e.g. Coaster"
                                        value={formData.vehicleModel}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                    />
                                </div>
                            </div>

                            <div className="border-t border-slate-100 pt-3 mt-3">
                                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Insurer Mapping</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-455">Insurer TIN *</label>
                                        <input
                                            type="text"
                                            name="insurerTin"
                                            placeholder="e.g. TIN-111222"
                                            value={formData.insurerTin}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-455">Insurer Name *</label>
                                        <input
                                            type="text"
                                            name="insurerName"
                                            placeholder="e.g. Acme Insurance Ltd"
                                            value={formData.insurerName}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 mt-4">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitLoading}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-green text-white text-xs font-extrabold uppercase tracking-wider rounded-xl hover:bg-brand-green/95 transition-all shadow-md active:scale-98 disabled:opacity-50"
                                >
                                    {submitLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    Register Vehicle
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
