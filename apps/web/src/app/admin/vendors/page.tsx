"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
    Users,
    Plus,
    Search,
    Loader2,
    X,
    CheckCircle,
    Power,
    Key,
    Copy,
    Check,
    Globe,
    Phone,
    Mail
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function AdminVendorsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [vendors, setVendors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    
    // Credentials banner state
    const [newVendorCredentials, setNewVendorCredentials] = useState<any | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        contactPhone: "",
        applicationName: "",
        domain: ""
    });

    const [copiedClient, setCopiedClient] = useState(false);
    const [copiedSecret, setCopiedSecret] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (session && session.user?.role === "ADMIN") {
            fetchVendors();
        }
    }, [session]);

    const fetchVendors = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/admin/vendors");
            if (res.ok) {
                const data = await res.json();
                setVendors(data);
            }
        } catch (error) {
            console.error("Failed to fetch vendors:", error);
            toast.error("Failed to load vendors");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleToggleStatus = async (id: string, currentStatus: boolean) => {
        try {
            const res = await fetch("/api/admin/vendors", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, isActive: !currentStatus })
            });

            if (res.ok) {
                toast.success(`Vendor ${!currentStatus ? "activated" : "deactivated"} successfully`);
                fetchVendors();
            } else {
                toast.error("Failed to update vendor status");
            }
        } catch (error) {
            console.error("Status toggle error:", error);
            toast.error("Failed to update status");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitLoading(true);
        setNewVendorCredentials(null);

        try {
            const res = await fetch("/api/admin/vendors", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                const createdVendor = await res.json();
                setNewVendorCredentials(createdVendor);
                toast.success("Vendor registered successfully!");
                setFormData({
                    name: "",
                    email: "",
                    contactPhone: "",
                    applicationName: "",
                    domain: ""
                });
                fetchVendors();
            } else {
                const err = await res.json();
                toast.error(err.error || "Failed to register vendor");
            }
        } catch (error) {
            console.error("Register vendor error:", error);
            toast.error("Failed to register vendor");
        } finally {
            setSubmitLoading(false);
        }
    };

    const copyToClipboard = (text: string, type: "client" | "secret") => {
        navigator.clipboard.writeText(text);
        if (type === "client") {
            setCopiedClient(true);
            setTimeout(() => setCopiedClient(false), 2000);
        } else {
            setCopiedSecret(true);
            setTimeout(() => setCopiedSecret(false), 2000);
        }
        toast.success("Copied to clipboard!");
    };

    const filteredVendors = vendors.filter(v =>
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.contactPhone.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (status === "loading" || loading) {
        return (
            <div className="flex items-center justify-center min-h-[80vh] bg-transparent">
                <div className="text-center">
                    <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="absolute inset-0 border-3 border-slate-100 rounded-full"></div>
                        <div className="absolute inset-0 border-3 border-brand-green border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Loading Vendor Console...</p>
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
                        <Users className="w-5 h-5 text-brand-green" />
                        Manage Transport Vendors
                    </h1>
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                        Register transport companies, issue client credentials, and toggle API access.
                    </p>
                </div>
                <button
                    onClick={() => {
                        setNewVendorCredentials(null);
                        setModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-green text-white text-xs font-extrabold uppercase tracking-widest rounded-xl hover:bg-brand-green/95 transition-all shadow-md shadow-brand-green/20 hover:shadow-lg active:scale-98 cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    Register Vendor
                </button>
            </div>

            {/* Filter bar */}
            <div className="flex items-center bg-white border border-slate-200/80 rounded-2xl p-3 shadow-sm max-w-md">
                <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                <input
                    type="text"
                    placeholder="Search by vendor name, email, or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs font-semibold text-slate-800 placeholder-slate-400"
                />
            </div>

            {/* Vendors Table */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
                {filteredVendors.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold uppercase text-slate-450 tracking-wider">
                                    <th className="px-6 py-3.5">Vendor Name</th>
                                    <th className="px-6 py-3.5">Contact Email</th>
                                    <th className="px-6 py-3.5">Phone Number</th>
                                    <th className="px-6 py-3.5">Client ID</th>
                                    <th className="px-6 py-3.5">Application Name</th>
                                    <th className="px-6 py-3.5 text-center">API Status</th>
                                    <th className="px-6 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredVendors.map((v: any) => (
                                    <tr key={v.id} className="hover:bg-slate-50/50 transition-colors text-xs font-semibold text-slate-700">
                                        <td className="px-6 py-4 font-bold text-slate-900">{v.name}</td>
                                        <td className="px-6 py-4 text-slate-550">{v.email}</td>
                                        <td className="px-6 py-4 text-slate-550 font-mono">{v.contactPhone}</td>
                                        <td className="px-6 py-4 text-slate-650 font-mono select-all">{v.clientId}</td>
                                        <td className="px-6 py-4 text-slate-550">{v.applicationName || "N/A"}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={cn(
                                                "inline-flex px-2 py-0.5 text-[10px] font-bold uppercase rounded-md border",
                                                v.isActive 
                                                    ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                                                    : "bg-rose-50 text-rose-700 border-rose-100"
                                            )}>
                                                {v.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleToggleStatus(v.id, v.isActive)}
                                                className={cn(
                                                    "w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer shadow-sm active:scale-95 transition-all",
                                                    v.isActive
                                                        ? "border-rose-200 hover:bg-rose-50 text-rose-600"
                                                        : "border-emerald-200 hover:bg-emerald-50 text-emerald-600"
                                                )}
                                                title={v.isActive ? "Deactivate Vendor" : "Activate Vendor"}
                                            >
                                                <Power className="w-3.5 h-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="py-16 text-center">
                        <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-450">
                            <Users className="w-6 h-6 opacity-40" />
                        </div>
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">No vendors found</h3>
                        <p className="text-[11px] text-slate-500 font-semibold max-w-sm mx-auto">
                            Add a transport partner vendor to start registering vehicles and issuing tickets.
                        </p>
                    </div>
                )}
            </div>

            {/* Register Modal */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 max-h-[95vh] flex flex-col">
                        {/* Title */}
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 flex-shrink-0">
                            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                                <Plus className="w-4 h-4 text-brand-green" />
                                Register Transport Partner
                            </h3>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-4 overflow-y-auto flex-1">
                            {!newVendorCredentials ? (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450">Company Name *</label>
                                        <input
                                            type="text"
                                            name="name"
                                            placeholder="e.g. Hashtech Transport Ltd"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450">Contact Email *</label>
                                            <input
                                                type="email"
                                                name="email"
                                                placeholder="e.g. vendor@hashtech.co.tz"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450">Contact Phone *</label>
                                            <input
                                                type="text"
                                                name="contactPhone"
                                                placeholder="e.g. +255700000001"
                                                value={formData.contactPhone}
                                                onChange={handleChange}
                                                required
                                                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-455">Application Name</label>
                                            <input
                                                type="text"
                                                name="applicationName"
                                                placeholder="e.g. Hashtech Booking System"
                                                value={formData.applicationName}
                                                onChange={handleChange}
                                                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-455">System Domain</label>
                                            <input
                                                type="text"
                                                name="domain"
                                                placeholder="e.g. booking.hashtech.co.tz"
                                                value={formData.domain}
                                                onChange={handleChange}
                                                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all text-xs font-semibold"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 mt-6">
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
                                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-green text-white text-xs font-extrabold uppercase tracking-wider rounded-xl hover:bg-brand-green/95 transition-all shadow-md active:scale-98"
                                        >
                                            {submitLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                            Register Partner
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="space-y-5 py-2">
                                    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex gap-3 text-emerald-800">
                                        <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                                        <div className="space-y-1">
                                            <h4 className="text-xs font-bold">Credentials Generated Successfully!</h4>
                                            <p className="text-[10px] font-semibold leading-relaxed">
                                                Copy and save these integration credentials. The client secret will not be displayed again for security purposes.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Credentials Viewer */}
                                    <div className="space-y-4 border border-slate-150 p-4 rounded-2xl bg-slate-50/40">
                                        <div className="space-y-1.5">
                                            <span className="block text-[9px] font-bold uppercase text-slate-400">Client ID</span>
                                            <div className="flex gap-2">
                                                <code className="bg-white border border-slate-200 px-3 py-2 rounded-lg font-mono text-xs font-bold text-slate-800 flex-1 break-all shadow-sm">
                                                    {newVendorCredentials.clientId}
                                                </code>
                                                <button
                                                    onClick={() => copyToClipboard(newVendorCredentials.clientId, "client")}
                                                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-500 cursor-pointer shadow-sm active:scale-95"
                                                >
                                                    {copiedClient ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <span className="block text-[9px] font-bold uppercase text-slate-400">Client Secret</span>
                                            <div className="flex gap-2">
                                                <code className="bg-white border border-slate-200 px-3 py-2 rounded-lg font-mono text-xs font-bold text-slate-800 flex-1 break-all shadow-sm">
                                                    {newVendorCredentials.clientSecret}
                                                </code>
                                                <button
                                                    onClick={() => copyToClipboard(newVendorCredentials.clientSecret, "secret")}
                                                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-500 cursor-pointer shadow-sm active:scale-95"
                                                >
                                                    {copiedSecret ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end border-t border-slate-100 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setModalOpen(false)}
                                            className="px-5 py-2.5 bg-brand-green text-white text-xs font-extrabold uppercase tracking-widest rounded-xl hover:bg-brand-green/95 transition-all shadow-md cursor-pointer"
                                        >
                                            Done
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
