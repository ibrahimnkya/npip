"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
    Bus,
    Search,
    Loader2,
    Calendar,
    Shield,
    Users
} from "lucide-react";
import { toast } from "sonner";

export default function AdminPassengerVehiclesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (session && session.user?.role === "ADMIN") {
            fetchVehicles();
        }
    }, [session]);

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/admin/passenger-vehicles");
            if (res.ok) {
                const data = await res.json();
                setVehicles(data);
            }
        } catch (error) {
            console.error("Failed to fetch vehicles:", error);
            toast.error("Failed to load vehicle directory");
        } finally {
            setLoading(false);
        }
    };

    const filteredVehicles = vehicles.filter(v =>
        v.vehicleRegistrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.vehicleMake.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.vehicleModel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.vendor?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.insurer?.companyName || v.insurer?.fullName || "").toLowerCase().includes(searchQuery.toLowerCase())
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
                        Passenger Vehicles Directory
                    </h1>
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                        View and search all registered transport operator vehicles and their designated underwriters.
                    </p>
                </div>
            </div>

            {/* Filter bar */}
            <div className="flex items-center bg-white border border-slate-200/80 rounded-2xl p-3 shadow-sm max-w-md">
                <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                <input
                    type="text"
                    placeholder="Search by plate, make, model, vendor, or insurer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs font-semibold text-slate-800 placeholder-slate-400"
                />
            </div>

            {/* Vehicles Table */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
                {filteredVehicles.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold uppercase text-slate-450 tracking-wider">
                                    <th className="px-6 py-3.5">Plate Number</th>
                                    <th className="px-6 py-3.5">Make & Model</th>
                                    <th className="px-6 py-3.5">Reg. Date</th>
                                    <th className="px-6 py-3.5">Transport Vendor</th>
                                    <th className="px-6 py-3.5">Insurance Underwriter</th>
                                    <th className="px-6 py-3.5">Insurer TIN</th>
                                    <th className="px-6 py-3.5 text-right">API Link</th>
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
                                        <td className="px-6 py-4 text-slate-800">
                                            <span className="inline-flex items-center gap-1">
                                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                                {v.vendor?.name}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-800">
                                            <span className="inline-flex items-center gap-1">
                                                <Shield className="w-3.5 h-3.5 text-slate-450" />
                                                {v.insurer?.companyName || v.insurer?.fullName}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-550 font-mono">{v.insurer?.tinNumber}</td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="inline-flex px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                Verified
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="py-16 text-center">
                        <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-455">
                            <Bus className="w-6 h-6 opacity-40" />
                        </div>
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">No vehicles registered</h3>
                        <p className="text-[11px] text-slate-500 font-semibold max-w-sm mx-auto">
                            No fleet vehicles have been registered under any vendor yet.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
