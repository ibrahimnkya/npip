"use client";

/*
 * Dashboard icon set (Hugeicons, stroke rounded).
 * Uses the free package. To switch to Hugeicons Pro once licensed, install
 * @hugeicons-pro/core-stroke-rounded and change the import below; the names match.
 */
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
    Add01Icon,
    Route01Icon,
    Alert01Icon,
    ArrowDown01Icon,
    ArrowRight01Icon,
    Building03Icon,
    Bus01Icon,
    ChartHistogramIcon,
    Clock01Icon,
    Copy01Icon,
    DashboardSquare01Icon,
    File02Icon,
    HelpCircleIcon,
    Invoice01Icon,
    Key01Icon,
    Logout01Icon,
    Menu01Icon,
    Cancel01Icon,
    Search01Icon,
    SecurityCheckIcon,
    Settings01Icon,
    Ticket01Icon,
    UserGroupIcon,
    UserIcon,
    Wallet01Icon,
} from "@hugeicons/core-free-icons";

export type IconComponent = React.ComponentType<{ className?: string; strokeWidth?: number }>;

function make(icon: IconSvgElement, name: string): IconComponent {
    const C = ({ className, strokeWidth = 1.75 }: { className?: string; strokeWidth?: number }) => (
        <HugeiconsIcon icon={icon} className={className} strokeWidth={strokeWidth} aria-hidden="true" />
    );
    C.displayName = name;
    return C;
}

export const OverviewIcon = make(DashboardSquare01Icon, "OverviewIcon");
export const BusIcon = make(Bus01Icon, "BusIcon");
export const RouteIcon = make(Route01Icon, "RouteIcon");
export const TicketIcon = make(Ticket01Icon, "TicketIcon");
export const ReportIcon = make(ChartHistogramIcon, "ReportIcon");
export const RevenueIcon = make(Invoice01Icon, "RevenueIcon");
export const ClaimIcon = make(File02Icon, "ClaimIcon");
export const InsurerIcon = make(Building03Icon, "InsurerIcon");
export const UsersIcon = make(UserGroupIcon, "UsersIcon");
export const UserIconC = make(UserIcon, "UserIcon");
export const SettingsIcon = make(Settings01Icon, "SettingsIcon");
export const HelpIcon = make(HelpCircleIcon, "HelpIcon");
export const KeyIcon = make(Key01Icon, "KeyIcon");
export const LogoutIcon = make(Logout01Icon, "LogoutIcon");
export const SearchIcon = make(Search01Icon, "SearchIcon");
export const MenuIcon = make(Menu01Icon, "MenuIcon");
export const CloseIcon = make(Cancel01Icon, "CloseIcon");
export const ChevronDownIcon = make(ArrowDown01Icon, "ChevronDownIcon");
export const ArrowRightIcon = make(ArrowRight01Icon, "ArrowRightIcon");
export const WalletIcon = make(Wallet01Icon, "WalletIcon");
export const ClockIcon = make(Clock01Icon, "ClockIcon");
export const VerifyIcon = make(SecurityCheckIcon, "VerifyIcon");
export const AddIcon = make(Add01Icon, "AddIcon");
export const CopyIcon = make(Copy01Icon, "CopyIcon");
export const AlertIcon = make(Alert01Icon, "AlertIcon");
