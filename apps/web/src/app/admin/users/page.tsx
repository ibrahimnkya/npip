"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Users,
    Mail,
    Phone,
    Building,
    Shield,
    Search,
    Download,
    ChevronDown,
    LayoutGrid,
    List,
    UserCheck,
    Key,
    Ban,
    UserPlus,
    Contact,
    ArrowUpRight,
    Settings,
    CheckCircle,
    XCircle,
    User,
    X
} from "lucide-react";
import { cn } from "@/lib/utils";

interface User {
    id: string;
    email: string;
    fullName: string;
    role: string;
    phone: string;
    physicalAddress: string;
    brelaNumber: string;
    tinNumber: string;
    natureOfBusiness: string;
    createdAt: string;
}

type ViewMode = "grid" | "list";
type SortOption = "newest" | "oldest" | "name-asc" | "name-desc";

export default function AdminUsersPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<ViewMode>("list");
    const [activeRole, setActiveRole] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState<SortOption>("newest");
    
    // Modal states
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        } else if (status === "authenticated" && session?.user?.role !== "ADMIN") {
            router.push("/dashboard");
        }
    }, [status, session, router]);

    useEffect(() => {
        if (session?.user?.role === "ADMIN") {
            fetchUsers();
        }
    }, [session]);

    const fetchUsers = async () => {
        try {
            const res = await fetch("/api/admin/users");
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            } else {
                console.error("Failed to fetch users");
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    const roleFilters = [
        { id: "all", label: "All Users", count: users.length },
        { id: "ADMIN", label: "Admins", count: users.filter(u => u.role === "ADMIN").length },
        { id: "USER", label: "Clients", count: users.filter(u => u.role === "USER").length },
    ];

    const sortUsers = (usersToSort: User[]) => {
        const sorted = [...usersToSort];
        switch (sortBy) {
            case "newest":
                return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            case "oldest":
                return sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
            case "name-asc":
                return sorted.sort((a, b) => a.fullName.localeCompare(b.fullName));
            case "name-desc":
                return sorted.sort((a, b) => b.fullName.localeCompare(a.fullName));
            default:
                return sorted;
        }
    };

    const filteredUsers = sortUsers(
        users.filter((user) => {
            const matchesRole = activeRole === "all" || user.role === activeRole;
            const matchesSearch = 
                user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.tinNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.brelaNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (user.natureOfBusiness && user.natureOfBusiness.toLowerCase().includes(searchQuery.toLowerCase()));
            return matchesRole && matchesSearch;
        })
    );

    const stats = {
        total: users.length,
        admins: users.filter(u => u.role === "ADMIN").length,
        clients: users.filter(u => u.role === "USER").length,
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-transparent font-sans animate-pulse space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {/* Header Skeleton */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/60 pb-5">
                    <div className="space-y-2">
                        <div className="h-7 w-48 bg-slate-200 rounded-xl"></div>
                        <div className="h-4 w-72 bg-slate-200 rounded-lg"></div>
                    </div>
                    <div className="flex gap-3">
                        <div className="h-10 w-28 bg-slate-200 rounded-xl"></div>
                        <div className="h-10 w-32 bg-slate-200 rounded-xl"></div>
                    </div>
                </div>

                {/* Stats Cards Skeleton */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-24 bg-white border border-slate-200/60 rounded-2xl p-4 space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-slate-200 rounded-xl"></div>
                                <div className="space-y-2">
                                    <div className="h-3 w-16 bg-slate-200 rounded-md"></div>
                                    <div className="h-5 w-12 bg-slate-200 rounded-md"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Search Bar Skeleton */}
                <div className="h-28 bg-white border border-slate-200/60 rounded-2xl p-4 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="h-11 bg-slate-100 rounded-xl flex-1"></div>
                        <div className="h-11 bg-slate-100 rounded-xl w-40"></div>
                        <div className="h-11 bg-slate-100 rounded-xl w-20"></div>
                    </div>
                </div>

                {/* Table List Skeleton */}
                <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden p-6 space-y-4">
                    <div className="flex justify-between border-b border-slate-100 pb-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="h-4 w-24 bg-slate-200 rounded-md"></div>
                        ))}
                    </div>
                    {[1, 2, 3, 4, 5].map((row) => (
                        <div key={row} className="flex justify-between items-center py-2.5">
                            <div className="h-4 w-28 bg-slate-200 rounded-md"></div>
                            <div className="h-4 w-32 bg-slate-200 rounded-md"></div>
                            <div className="h-4 w-24 bg-slate-200 rounded-md"></div>
                            <div className="h-4 w-16 bg-slate-200 rounded-md"></div>
                            <div className="h-4 w-24 bg-slate-200 rounded-md"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-transparent">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
                                Admin - User Directory
                            </h1>
                            <p className="text-sm text-gray-600">
                                Manage user accounts and permissions
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-gray-700 border border-gray-300 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors shadow-sm">
                                <Download className="w-4 h-4" />
                                Export CSV
                            </button>
                            <button className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-green text-white text-sm font-semibold rounded-lg hover:bg-brand-green/90 transition-colors shadow-sm">
                                <UserPlus className="w-4 h-4" />
                                Invite Admin
                            </button>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6">
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <Users className="w-5 h-5 text-gray-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 font-medium">Total Users</p>
                                    <p className="text-xl font-bold text-gray-900">{stats.total}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-purple-200 bg-purple-50/30">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                    <Shield className="w-5 h-5 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-purple-700 font-medium">Admins</p>
                                    <p className="text-xl font-bold text-purple-900">{stats.admins}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-blue-200 bg-blue-50/30">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <Building className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-blue-700 font-medium">Clients</p>
                                    <p className="text-xl font-bold text-blue-900">{stats.clients}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search and Controls Bar */}
                    <div className="bg-white rounded-lg border border-gray-200 p-4">
                        <div className="flex flex-col lg:flex-row gap-4">
                            {/* Search */}
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by name, email, TIN, or BRELA number..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all"
                                />
                            </div>

                            {/* Sort Dropdown */}
                            <div className="relative">
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                                    className="appearance-none w-full sm:w-auto pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all cursor-pointer"
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                    <option value="name-asc">Name (A-Z)</option>
                                    <option value="name-desc">Name (Z-A)</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                            </div>

                            {/* View Mode Toggle */}
                            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`p-2 rounded transition-all ${
                                        viewMode === "grid"
                                            ? "bg-white text-brand-green shadow-sm"
                                            : "text-gray-500 hover:text-gray-700"
                                    }`}
                                    title="Grid view"
                                >
                                    <LayoutGrid className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setViewMode("list")}
                                    className={`p-2 rounded transition-all ${
                                        viewMode === "list"
                                            ? "bg-white text-brand-green shadow-sm"
                                            : "text-gray-500 hover:text-gray-700"
                                    }`}
                                    title="List view"
                                >
                                    <List className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Role Filter Pills */}
                        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                            {roleFilters.map((filter) => (
                                <button
                                    key={filter.id}
                                    onClick={() => setActiveRole(filter.id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                        activeRole === filter.id
                                            ? "bg-brand-green text-white shadow-sm"
                                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    }`}
                                >
                                    {filter.label}
                                    {filter.count > 0 && (
                                        <span className={`ml-1.5 ${
                                            activeRole === filter.id ? "text-white/80" : "text-gray-500"
                                        }`}>
                                            ({filter.count})
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Users Content */}
                {filteredUsers.length === 0 ? (
                    <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                        <div className="max-w-md mx-auto">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Users className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                No users found
                            </h3>
                            <p className="text-sm text-gray-600">
                                Try adjusting your filters or search query
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Grid View */}
                        {viewMode === "grid" && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {filteredUsers.map((user) => (
                                    <div
                                        key={user.id}
                                        onClick={() => { setSelectedUser(user); setIsDetailsOpen(true); }}
                                        className="bg-white rounded-[24px] border border-slate-200/80 hover:border-slate-350 hover:shadow-md transition-all group cursor-pointer"
                                    >
                                        {/* Card Header */}
                                        <div className="p-5 border-b border-slate-100 bg-slate-50/30 rounded-t-[24px]">
                                            <div className="flex items-start justify-between gap-3 mb-3">
                                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                                    <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                                                        {user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="font-extrabold text-[#00171F] mb-1 truncate">
                                                            {user.fullName}
                                                        </h3>
                                                        <p className="text-xs text-slate-500 font-semibold truncate">
                                                            {user.email}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className={cn(
                                                    "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider border",
                                                    user.role === "ADMIN" 
                                                        ? "bg-purple-50 text-purple-700 border-purple-200" 
                                                        : "bg-blue-50 text-blue-700 border-blue-200"
                                                )}>
                                                    {user.role === "ADMIN" ? <Shield className="w-3 h-3" /> : <Building className="w-3 h-3" />}
                                                    {user.role}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Card Body */}
                                        <div className="p-5">
                                            {/* Registration Info */}
                                            <div className="mb-4">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Registration Info</p>
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <Contact className="w-3.5 h-3.5 text-blue-600" />
                                                        <span className="text-xs font-bold text-slate-700">TIN: {user.tinNumber || "N/A"}</span>
                                                    </div>
                                                    <p className="text-xs text-slate-500 font-semibold">BRELA: {user.brelaNumber || "N/A"}</p>
                                                </div>
                                            </div>

                                            {/* Contact & Address */}
                                            <div className="mb-4">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Contact</p>
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                                                        <span className="text-xs font-bold text-slate-700">{user.phone || "N/A"}</span>
                                                    </div>
                                                    <p className="text-xs text-slate-500 font-semibold truncate">{user.physicalAddress || "N/A"}</p>
                                                </div>
                                            </div>

                                            {/* Business & Date */}
                                            <div className="bg-slate-50 rounded-xl p-3 mb-4 border border-slate-150">
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Business Type</p>
                                                <p className="text-xs font-bold text-slate-800 mb-2">{user.natureOfBusiness || 'N/A'}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                                    Joined {new Date(user.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                                <button className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-750 text-xs font-bold rounded-lg border border-slate-200 transition-colors">
                                                    <UserCheck className="w-4 h-4 text-emerald-600" />
                                                    Verify Account
                                                </button>
                                                <button className="inline-flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-750 text-xs font-bold rounded-lg border border-slate-200 transition-colors">
                                                    <Settings className="w-4 h-4 text-slate-400" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* List/Table View */}
                        {viewMode === "list" && (
                            <div className="bg-white rounded-[24px] border border-slate-200/80 overflow-hidden shadow-xs">
                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse">
                                        <thead className="bg-slate-50 border-b border-slate-200/80">
                                            <tr>
                                                <th className="px-6 py-3.5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                    Identity
                                                </th>
                                                <th className="px-6 py-3.5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                    Registration Info
                                                </th>
                                                <th className="px-6 py-3.5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                    Contact & Address
                                                </th>
                                                <th className="px-6 py-3.5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                    Role
                                                </th>
                                                <th className="px-6 py-3.5 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {filteredUsers.map((user) => (
                                                <tr 
                                                    key={user.id} 
                                                    onClick={() => { setSelectedUser(user); setIsDetailsOpen(true); }}
                                                    className="hover:bg-slate-55/40 transition-colors cursor-pointer"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-extrabold text-xs flex-shrink-0">
                                                                {user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="font-extrabold text-slate-900 text-sm">
                                                                    {user.fullName}
                                                                </div>
                                                                <div className="text-xs text-slate-500 font-semibold mt-1">
                                                                    {user.email}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <Contact className="w-3.5 h-3.5 text-blue-600" />
                                                            <div className="font-bold text-slate-700 text-xs">
                                                                TIN: {user.tinNumber || "N/A"}
                                                            </div>
                                                        </div>
                                                        <div className="text-xs text-slate-500 font-semibold">
                                                            BRELA: {user.brelaNumber || "N/A"}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-slate-700 text-xs truncate max-w-[200px]">
                                                            {user.physicalAddress || "N/A"}
                                                        </div>
                                                        <div className="text-xs text-slate-500 font-semibold mt-1">
                                                            {user.phone || "N/A"}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <span className={cn(
                                                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider border",
                                                                user.role === "ADMIN" 
                                                                    ? "bg-purple-50 text-purple-700 border-purple-200" 
                                                                    : "bg-blue-50 text-blue-700 border-blue-200"
                                                            )}>
                                                                {user.role === "ADMIN" ? <Shield className="w-3 h-3" /> : <Building className="w-3 h-3" />}
                                                                {user.role}
                                                            </span>
                                                        </div>
                                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
                                                            Joined {new Date(user.createdAt).toLocaleDateString()}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <button 
                                                                className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all cursor-pointer active:scale-95"
                                                                title="Verify Account"
                                                            >
                                                                <UserCheck className="w-4 h-4" />
                                                            </button>
                                                            <button 
                                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all cursor-pointer active:scale-95"
                                                                title="Reset Password"
                                                            >
                                                                <Key className="w-4 h-4" />
                                                            </button>
                                                            <button 
                                                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer active:scale-95"
                                                                title="Deactivate"
                                                            >
                                                                <Ban className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Footer */}
                                <div className="px-6 py-4 border-t border-slate-200/80 bg-slate-50/50">
                                    <p className="text-xs text-slate-500 font-extrabold uppercase tracking-widest text-right">
                                        Showing <span className="font-black text-slate-800">{filteredUsers.length}</span> of{" "}
                                        <span className="font-black text-slate-800">{users.length}</span> users
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Results Footer */}
                        {searchQuery && (
                            <div className="flex justify-end mt-4">
                                <button
                                    onClick={() => setSearchQuery("")}
                                    className="text-xs text-brand-green font-extrabold uppercase tracking-wider hover:underline"
                                >
                                    Clear search
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* User Details Modal */}
            {isDetailsOpen && selectedUser && (
                <div className="fixed inset-0 bg-[#00171F]/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[24px] border border-slate-200/80 shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-extrabold text-sm">
                                    {selectedUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <h2 className="text-base font-black text-slate-900 leading-none">{selectedUser.fullName}</h2>
                                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mt-1">{selectedUser.role} Profile Details</p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setIsDetailsOpen(false);
                                    setSelectedUser(null);
                                }}
                                className="w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-550 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-5">
                            {/* Role Badge & Registration Date */}
                            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-150/60">
                                <span className={cn(
                                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider border",
                                    selectedUser.role === "ADMIN" 
                                        ? "bg-purple-50 text-purple-700 border-purple-200" 
                                        : "bg-blue-50 text-blue-700 border-blue-200"
                                )}>
                                    {selectedUser.role === "ADMIN" ? <Shield className="w-3.5 h-3.5" /> : <Building className="w-3.5 h-3.5" />}
                                    {selectedUser.role}
                                </span>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    Joined: {new Date(selectedUser.createdAt).toLocaleDateString()}
                                </span>
                            </div>

                            {/* Contact Details */}
                            <div className="space-y-3">
                                <h4 className="text-[10px] font-black text-slate-450 uppercase tracking-widest">Contact Information</h4>
                                <div className="grid grid-cols-1 gap-2.5">
                                    <div className="flex items-center gap-3 p-3 bg-white border border-slate-150 rounded-xl">
                                        <Mail className="w-4.5 h-4.5 text-slate-400" />
                                        <div className="min-w-0">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">Email Address</p>
                                            <p className="text-xs font-black text-slate-800 mt-1 truncate">{selectedUser.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-white border border-slate-150 rounded-xl">
                                        <Phone className="w-4.5 h-4.5 text-slate-400" />
                                        <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">Phone Number</p>
                                            <p className="text-xs font-black text-slate-800 mt-1">{selectedUser.phone || "N/A"}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 p-3 bg-white border border-slate-150 rounded-xl">
                                        <Building className="w-4.5 h-4.5 text-slate-400 mt-0.5" />
                                        <div className="min-w-0">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">Physical Address</p>
                                            <p className="text-xs font-black text-slate-800 mt-1 leading-relaxed truncate">{selectedUser.physicalAddress || "N/A"}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Company & Registration details */}
                            {selectedUser.role !== "ADMIN" && (
                                <div className="space-y-3">
                                    <h4 className="text-[10px] font-black text-slate-450 uppercase tracking-widest">Business Registration Details</h4>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3 bg-white border border-slate-150 rounded-xl">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">TIN Number</p>
                                            <p className="text-xs font-black text-slate-800 mt-1">{selectedUser.tinNumber || "N/A"}</p>
                                        </div>
                                        <div className="p-3 bg-white border border-slate-150 rounded-xl">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">BRELA Number</p>
                                            <p className="text-xs font-black text-slate-800 mt-1">{selectedUser.brelaNumber || "N/A"}</p>
                                        </div>
                                        <div className="col-span-2 p-3 bg-white border border-slate-150 rounded-xl">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">Nature of Business</p>
                                            <p className="text-xs font-black text-slate-800 mt-1">{selectedUser.natureOfBusiness || "N/A"}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer / Actions */}
                        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex gap-3">
                            <button
                                onClick={() => {
                                    setIsDetailsOpen(false);
                                    setSelectedUser(null);
                                }}
                                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center active:scale-98"
                            >
                                Close View
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}