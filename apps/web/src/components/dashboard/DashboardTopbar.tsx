"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Search,
    Bell,
    User2,
    LogOut,
    Building2,
    Activity,
    CheckCircle2,
    AlertCircle,
    FileText,
    Shield,
    ChevronDown,
    X
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Notification {
    id: string;
    title: string;
    description: string;
    time: string;
    type: "success" | "warning" | "info";
    read: boolean;
}

export function DashboardTopbar() {
    const { data: session } = useSession();
    const router = useRouter();
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    useEffect(() => {
        if (!session?.user) return;
        const role = session.user.role || "USER";
        if (role === "INSURER") {
            setNotifications([
                {
                    id: "ins-1",
                    title: "New Proposal Received",
                    description: "Cargo insurance proposal for order #ORD-8290 requires manual verification.",
                    time: "10m ago",
                    type: "warning",
                    read: false
                },
                {
                    id: "ins-2",
                    title: "Premium Payment Settled",
                    description: "Invoice for policy ICC(A) was successfully paid by M-Pesa client.",
                    time: "2h ago",
                    type: "success",
                    read: false
                },
                {
                    id: "ins-3",
                    title: "TIRA Portal Synced",
                    description: "Insurer digital signature was synced to TIRA coverage registry.",
                    time: "1d ago",
                    type: "info",
                    read: true
                }
            ]);
        } else if (role === "ADMIN") {
            setNotifications([
                {
                    id: "adm-1",
                    title: "New Insurer Registered",
                    description: "Tanzanite Insurance has submitted their business credentials for validation.",
                    time: "15m ago",
                    type: "warning",
                    read: false
                },
                {
                    id: "adm-2",
                    title: "System Backup Completed",
                    description: "Prisma schema database snapshot was automatically compiled and stored.",
                    time: "4h ago",
                    type: "success",
                    read: false
                },
                {
                    id: "adm-3",
                    title: "TIRA Gateway Connection",
                    description: "Customs API handshake verified response code 200.",
                    time: "1d ago",
                    type: "info",
                    read: true
                }
            ]);
        } else {
            setNotifications([
                {
                    id: "1",
                    title: "Cover Note Generated",
                    description: "Marine cargo insurance policy NIIS-T-MC-ICC-A has been generated and clearance sync is complete.",
                    time: "5m ago",
                    type: "success",
                    read: false
                },
                {
                    id: "2",
                    title: "Invoice #INV-4920 Pending",
                    description: "Premium payment invoice is ready for payment. Select mobile money or bank transfer to pay.",
                    time: "1h ago",
                    type: "warning",
                    read: false
                },
                {
                    id: "3",
                    title: "TIRA Connection Synced",
                    description: "TRA Customs integration successfully verified your declaration documents.",
                    time: "3h ago",
                    type: "info",
                    read: true
                }
            ]);
        }
    }, [session]);

    const notificationsRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);

    // Close dropdowns on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setNotificationsOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setProfileOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (!session) return null;

    const unreadCount = notifications.filter(n => !n.read).length;
    const userRole = session.user?.role || "IMPORTER";
    const userInitials = session.user?.fullName
        ? session.user.fullName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
        : session.user?.name?.slice(0, 2).toUpperCase() || "US";

    const markAllRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    const clearAllNotifications = () => {
        setNotifications([]);
    };

    const handleLogout = async () => {
        await signOut({ redirect: false });
        router.push("/login");
    };

    return (
        <div className="w-full bg-white/80 backdrop-blur-md border-b border-[#003459]/10 px-6 py-4 flex items-center justify-between sticky top-0 z-30 font-sans">
            {/* Search Input Mockup */}
            <div className="hidden md:flex items-center gap-3 bg-slate-50 border border-[#003459]/10 rounded-xl px-3.5 py-2 w-80 focus-within:border-[#007EA7] focus-within:ring-1 focus-within:ring-[#007EA7]/20 transition-all duration-300">
                <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <input
                    type="text"
                    placeholder="Search policies, orders, cargo..."
                    className="bg-transparent border-none outline-none text-xs text-gray-700 w-full placeholder-gray-400 font-medium"
                />
                <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border border-[#003459]/10 bg-white px-1.5 font-mono text-[9px] font-bold text-gray-400 shadow-sm">
                    /
                </kbd>
            </div>

            {/* Empty space for mobile layouts */}
            <div className="md:hidden w-8" />

            {/* Right-side actions */}
            <div className="flex items-center gap-4">
                {/* Connection Status Badge */}
                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] font-bold tracking-tight text-emerald-700 uppercase">
                        TIRA Sync: Online
                    </span>
                </div>

                {/* Notifications Dropdown */}
                <div className="relative" ref={notificationsRef}>
                    <button
                        onClick={() => setNotificationsOpen(!notificationsOpen)}
                        className={cn(
                            "w-10 h-10 rounded-xl border border-[#003459]/10 bg-white flex items-center justify-center text-gray-500 hover:text-gray-900 hover:border-gray-300 transition-all active:scale-95 cursor-pointer relative",
                            notificationsOpen && "border-[#007EA7] text-[#007EA7] shadow-sm ring-2 ring-[#007EA7]/10"
                        )}
                        aria-label="View notifications"
                    >
                        <Bell className="w-4 h-4" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-sm ring-1 ring-white">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {notificationsOpen && (
                        <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white border border-[#003459]/10 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-3 duration-250 z-50">
                            {/* Header */}
                            <div className="p-4 border-b border-gray-100 bg-slate-50 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-[#00171F]">Notifications</span>
                                    {unreadCount > 0 && (
                                        <span className="px-2 py-0.5 bg-[#007EA7]/10 text-[#007EA7] border border-[#007EA7]/20 rounded-md text-[10px] font-bold">
                                            {unreadCount} new
                                        </span>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    {unreadCount > 0 && (
                                        <button
                                            onClick={markAllRead}
                                            className="text-[10px] font-bold text-[#007EA7] hover:underline cursor-pointer"
                                        >
                                            Mark all read
                                        </button>
                                    )}
                                    {notifications.length > 0 && (
                                        <button
                                            onClick={clearAllNotifications}
                                            className="text-[10px] font-bold text-gray-400 hover:text-rose-500 hover:underline cursor-pointer"
                                        >
                                            Clear
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Notifications List */}
                            <div className="divide-y divide-gray-100 max-h-[350px] overflow-y-auto">
                                {notifications.length > 0 ? (
                                    notifications.map((notif) => {
                                        const Icon = notif.type === "success"
                                            ? CheckCircle2
                                            : notif.type === "warning"
                                                ? AlertCircle
                                                : Activity;

                                        return (
                                            <div
                                                key={notif.id}
                                                className={cn(
                                                    "p-4 flex gap-3 hover:bg-slate-50 transition-colors cursor-pointer relative",
                                                    !notif.read && "bg-[#007EA7]/5"
                                                )}
                                                onClick={() => {
                                                    setNotifications(
                                                        notifications.map(n => n.id === notif.id ? { ...n, read: true } : n)
                                                    );
                                                }}
                                            >
                                                {!notif.read && (
                                                    <span className="absolute top-4 right-4 w-2 h-2 bg-[#007EA7] rounded-full shadow-[0_0_8px_rgba(0,126,167,0.4)]" />
                                                )}
                                                <div className={cn(
                                                    "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5",
                                                    notif.type === "success" && "bg-emerald-50 text-emerald-600 border border-emerald-100",
                                                    notif.type === "warning" && "bg-amber-50 text-amber-600 border border-amber-100",
                                                    notif.type === "info" && "bg-blue-50 text-blue-600 border border-blue-100"
                                                )}>
                                                    <Icon className="w-4 h-4" />
                                                </div>
                                                <div className="flex-1 min-w-0 pr-2">
                                                    <p className="text-xs font-bold text-gray-900 mb-0.5 leading-snug">
                                                        {notif.title}
                                                    </p>
                                                    <p className="text-[11px] text-gray-500 leading-normal font-semibold mb-1">
                                                        {notif.description}
                                                    </p>
                                                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                                                        {notif.time}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="p-8 text-center text-gray-400">
                                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                                        <p className="text-xs font-bold">All caught up!</p>
                                        <p className="text-[10px] text-gray-500 mt-0.5">No new notifications to show.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Profile Card & Dropdown */}
                <div className="relative" ref={profileRef}>
                    <button
                        onClick={() => setProfileOpen(!profileOpen)}
                        className="flex items-center gap-2.5 p-1 bg-slate-50 hover:bg-slate-100 border border-[#003459]/10 rounded-full pr-3 transition-all cursor-pointer active:scale-98"
                    >
                        <div className="w-8 h-8 rounded-full bg-[#007EA7]/10 text-[#007EA7] border border-[#007EA7]/20 flex items-center justify-center overflow-hidden">
                            {session.user?.image ? (
                                <img
                                    src={session.user.image}
                                    alt={session.user.companyName || "Logo"}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-xs font-black tracking-tight">{userInitials}</span>
                            )}
                        </div>
                        <div className="hidden sm:block text-left">
                            <p className="text-xs font-extrabold text-gray-900 leading-tight truncate max-w-28">
                                {session.user?.companyName || session.user?.fullName?.split(" ")[0] || session.user?.name}
                            </p>
                            <span className="inline-block px-1.5 py-0.5 bg-slate-100 rounded text-[9px] font-bold text-gray-600 uppercase tracking-widest leading-none mt-0.5 scale-95 origin-left">
                                {userRole}
                            </span>
                        </div>
                        <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 mt-3 w-56 bg-white border border-[#003459]/10 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-3 duration-250 z-50">
                            {/* Profile Info Summary */}
                            <div className="p-4 border-b border-gray-100 bg-slate-50 flex items-center gap-3">
                                <div className="w-9 h-9 rounded-lg bg-[#007EA7]/10 text-[#007EA7] border border-[#007EA7]/20 flex items-center justify-center font-black text-sm">
                                    {userInitials}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-black text-gray-900 truncate">
                                        {session.user?.fullName || session.user?.name}
                                    </p>
                                    <p className="text-[10px] text-gray-500 font-semibold truncate leading-tight mt-0.5">
                                        {session.user?.email}
                                    </p>
                                </div>
                            </div>

                            {/* Dropdown Items */}
                            <div className="p-1.5 space-y-0.5">
                                <Link
                                    href="/dashboard/settings"
                                    onClick={() => setProfileOpen(false)}
                                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer"
                                >
                                    <User2 className="w-3.5 h-3.5 text-gray-400" />
                                    Account Profile
                                </Link>

                                <Link
                                    href="/dashboard/help"
                                    onClick={() => setProfileOpen(false)}
                                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer"
                                >
                                    <Activity className="w-3.5 h-3.5 text-gray-400" />
                                    Support Center
                                </Link>

                                <div className="h-px bg-gray-100 my-1"></div>

                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-50 rounded-xl transition-colors text-left cursor-pointer"
                                >
                                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                                    Log out
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
