"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import LockScreen, { clearSessionLock, useSessionLock } from "./SessionLock";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import CommandSearch, { type SearchItem } from "./CommandSearch";
import { ChevronDownIcon, CloseIcon, HelpIcon, LogoutIcon, MenuIcon, SettingsIcon } from "./icons";
import { helpLink, navByRole, quickActionsByRole, roleLabel, type Role } from "./nav";

function initials(name?: string | null) {
    if (!name) return "?";
    return name
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

export default function DashboardShell({ children }: { children: React.ReactNode }) {
    const { data: session, status } = useSession();
    const sessionLoading = status === "loading";
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);

    const rawRole = session?.user?.role as Role | undefined;
    const role: Role = rawRole && rawRole in navByRole ? rawRole : "USER";
    const nav = navByRole[role];
    const quickActions = quickActionsByRole[role];
    const homeHref = nav[0].links[0].href;
    const settingsHref = role === "ADMIN" ? "/admin/settings" : "/dashboard/settings";
    const userName = session?.user?.fullName || session?.user?.name || "";

    const searchItems = useMemo<SearchItem[]>(() => {
        const actions = quickActions.map((a) => ({ id: `qa-${a.href}`, title: a.title, group: "Actions", href: a.href, icon: a.icon, keywords: a.keywords }));
        const pages = nav.flatMap((s) =>
            s.links.map((l) => ({ id: l.href, title: l.title, group: s.label ? `Pages · ${s.label}` : "Pages", href: l.href, icon: l.icon, keywords: l.keywords }))
        );
        const account = [
            { id: "help", title: helpLink.title, group: "Account", href: helpLink.href, icon: helpLink.icon, keywords: helpLink.keywords },
            { id: "settings", title: "Account settings", group: "Account", href: settingsHref, icon: SettingsIcon, keywords: "profile password" },
        ];
        // A quick action can point at a page that is already listed.
        const seen = new Set<string>();
        return [...actions, ...pages, ...account].filter((i) => (seen.has(i.href) ? false : (seen.add(i.href), true)));
    }, [nav, quickActions, settingsHref]);

    // Close the drawer whenever the route changes.
    useEffect(() => setMobileOpen(false), [pathname, searchParams]);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileOpen]);

    // Prefix match, except when a more specific link also matches.
    const allHrefs = nav.flatMap((s) => s.links.map((l) => l.href));
    const isActive = (href: string) => {
        if (pathname === href) return true;
        if (!pathname.startsWith(href + "/")) return false;
        return !allHrefs.some((h) => h !== href && h.startsWith(href + "/") && (pathname === h || pathname.startsWith(h + "/")));
    };

    // Inactivity locks the dashboard instead of signing out.
    const { locked, lock, unlock } = useSessionLock(status === "authenticated");

    const handleLogout = async () => {
        clearSessionLock();
        // End the API token first; sign-out continues even if the API is unreachable.
        await fetch("/api/auth/remote-logout", { method: "POST" }).catch(() => undefined);
        await signOut({ redirect: false });
        router.push("/login");
    };

    const navLinkClass = (active: boolean) =>
        cn(
            "flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
            active ? "bg-white/10 font-medium text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
        );

    const sidebar = (
        <div className="flex h-full flex-col bg-[#003459]">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
                <Link href={homeHref} className="flex items-center gap-3">
                    <img src="/logo.svg" alt="" className="h-9 w-9 shrink-0 object-contain" />
                    <span className="leading-tight">
                        <span className="block text-sm font-semibold text-white">NPIP</span>
                        <span className="block text-xs text-slate-300">{sessionLoading ? "\u00a0" : roleLabel[role]}</span>
                    </span>
                </Link>
                <button onClick={() => setMobileOpen(false)} className="rounded-md p-2 text-slate-300 hover:bg-white/10 lg:hidden" aria-label="Close menu">
                    <CloseIcon className="h-5 w-5" />
                </button>
            </div>

            <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Dashboard">
                {sessionLoading && (
                    <ul className="space-y-1" aria-hidden="true">
                        {[0, 1, 2, 3].map((i) => (
                            <li key={i} className="flex h-10 items-center gap-3 px-3">
                                <span className="h-5 w-5 rounded bg-white/10" />
                                <span className="h-3 w-24 rounded bg-white/10" />
                            </li>
                        ))}
                    </ul>
                )}
                {!sessionLoading && nav.map((section, i) => (
                    <div key={section.label ?? i}>
                        {section.label && <p className="mb-2 px-3 text-xs font-medium text-slate-400">{section.label}</p>}
                        <ul className="space-y-1">
                            {section.links.map(({ title, href, icon: Icon }) => {
                                const active = isActive(href);
                                return (
                                    <li key={href}>
                                        <Link href={href} aria-current={active ? "page" : undefined} className={navLinkClass(active)}>
                                            <Icon className={cn("h-5 w-5 shrink-0", active ? "text-white" : "text-slate-400")} />
                                            {title}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="shrink-0 border-t border-white/10 p-3">
                <Link href={helpLink.href} className={navLinkClass(pathname.startsWith(helpLink.href))}>
                    <HelpIcon className="h-5 w-5 text-slate-400" />
                    {helpLink.title}
                </Link>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-[#00171F]">
            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block print:!hidden">{sidebar}</aside>

            {/* Mobile drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} aria-hidden="true" />
                    <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">{sidebar}</aside>
                </div>
            )}

            <div className="flex min-h-screen min-w-0 flex-col lg:pl-64 print:!pl-0">
                <header className="sticky top-0 z-20 border-b border-slate-200 bg-white print:hidden">
                    <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
                        <button onClick={() => setMobileOpen(true)} className="-ml-2 rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
                            <MenuIcon className="h-5 w-5" />
                        </button>

                        <div className="min-w-0 flex-1 md:max-w-sm">
                            <CommandSearch items={searchItems} />
                        </div>

                        <div className="ml-auto flex shrink-0 items-center gap-2">
                            {!sessionLoading && quickActions.filter((qa) => qa.href.split("?")[0] !== pathname).map(({ title, href, icon: Icon, primary }) => (
                                <Link
                                    key={href}
                                    href={href}
                                    className={cn(
                                        "h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors",
                                        primary
                                            ? "hidden bg-[#003459] text-white hover:bg-[#00284a] md:inline-flex"
                                            : "hidden border border-slate-200 text-slate-700 hover:bg-slate-50 xl:inline-flex"
                                    )}
                                >
                                    <Icon className="h-[18px] w-[18px]" />
                                    {title}
                                </Link>
                            ))}

                            <span className="mx-1 hidden h-6 w-px bg-slate-200 md:block" aria-hidden="true" />

                            {session?.user && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className="flex h-10 items-center gap-2 rounded-lg pl-1 pr-1.5 hover:bg-slate-100" aria-label="Account menu">
                                            {session.user.image ? (
                                                <img src={session.user.image} alt="" className="h-8 w-8 rounded-full border border-slate-200 object-cover" />
                                            ) : (
                                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#003459] text-xs font-semibold text-white">
                                                    {initials(userName)}
                                                </span>
                                            )}
                                            <ChevronDownIcon className="hidden h-4 w-4 text-slate-400 sm:block" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" sideOffset={8} className="w-64 p-1.5">
                                        <DropdownMenuLabel className="px-2 py-2 font-normal">
                                            <p className="truncate text-sm font-medium text-[#00171F]">{userName}</p>
                                            <p className="truncate text-xs text-slate-500">{session.user.email}</p>
                                            <p className="mt-1 text-xs text-slate-500">{roleLabel[role]}</p>
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem className="gap-2.5 px-2 py-2" onClick={() => router.push(settingsHref)}>
                                            <SettingsIcon className="h-[18px] w-[18px] text-slate-500" />
                                            Account settings
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="gap-2.5 px-2 py-2" onClick={() => router.push(helpLink.href)}>
                                            <HelpIcon className="h-[18px] w-[18px] text-slate-500" />
                                            Help and support
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={handleLogout} className="gap-2.5 px-2 py-2 text-red-700 focus:text-red-700">
                                            <LogoutIcon className="h-[18px] w-[18px]" />
                                            Sign out
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:p-0">{children}</main>
            </div>
            {locked && <LockScreen onUnlock={unlock} />}
        </div>
    );
}
