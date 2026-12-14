import {
    AddIcon,
    BusIcon,
    HelpIcon,
    InsurerIcon,
    KeyIcon,
    OverviewIcon,
    ReportIcon,
    SettingsIcon,
    TicketIcon,
    UsersIcon,
    VerifyIcon,
    type IconComponent,
} from "./icons";
import { features } from "@/lib/site";

export type Role = "ADMIN" | "INSURER" | "VENDOR" | "USER";

export type NavLink = {
    title: string;
    href: string;
    icon: IconComponent;
    /** Extra words the search should match. */
    keywords?: string;
};

export type NavSection = { label?: string; links: NavLink[] };

export type QuickAction = NavLink & { primary?: boolean };

export const roleLabel: Record<Role, string> = {
    ADMIN: "Administrator",
    INSURER: "Insurer",
    VENDOR: "Transport operator",
    USER: "Account holder",
};

/** Include `items` only when `on` is true. */
const when = <T,>(on: boolean, ...items: T[]): T[] => (on ? items : []);

export const navByRole: Record<Role, NavSection[]> = {
    ADMIN: [
        { links: [{ title: "Overview", href: "/admin", icon: OverviewIcon, keywords: "home dashboard" }] },
        {
            label: "Passenger insurance",
            links: [
                { title: "Operators", href: "/admin/vendors", icon: BusIcon, keywords: "vendors transport companies bus credentials" },
                { title: "Insurers", href: "/admin/insurers", icon: InsurerIcon, keywords: "underwriters companies tin lookup register" },
                ...when<NavLink>(
                    features.adminTicketData,
                    { title: "Vehicles", href: "/admin/passenger-vehicles", icon: BusIcon, keywords: "fleet plates buses" },
                    { title: "Tickets", href: "/admin/passenger-tickets", icon: TicketIcon, keywords: "cover notes passengers tira" },
                    { title: "Reports", href: "/admin/reports", icon: ReportIcon, keywords: "reports analytics premium revenue" }
                ),
            ],
        },
        {
            label: "Administration",
            links: [
                ...when<NavLink>(features.userManagement, { title: "Users", href: "/admin/users", icon: UsersIcon, keywords: "accounts people roles" }),
                { title: "Account", href: "/admin/settings", icon: SettingsIcon, keywords: "settings profile password" },
            ],
        },
    ],
    INSURER: [
        {
            links: [
                { title: "Overview", href: "/dashboard/passenger-premiums", icon: OverviewIcon, keywords: "home premiums tickets" },
                { title: "Reports", href: "/dashboard/reports", icon: ReportIcon, keywords: "analytics premium operators" },
                { title: "Account", href: "/dashboard/settings", icon: SettingsIcon, keywords: "settings profile company password" },
            ],
        },
    ],
    VENDOR: [
        {
            links: features.operatorPortal
                ? [
                      { title: "Overview", href: "/dashboard/vendor", icon: OverviewIcon, keywords: "home dashboard" },
                      { title: "Vehicles", href: "/dashboard/vendor/vehicles", icon: BusIcon, keywords: "fleet plates buses" },
                      { title: "Tickets", href: "/dashboard/vendor/tickets", icon: TicketIcon, keywords: "cover notes passengers tira" },
                      { title: "Reports", href: "/dashboard/vendor/reports", icon: ReportIcon, keywords: "analytics premium insurer route" },
                      { title: "API credentials", href: "/dashboard/vendor/credentials", icon: KeyIcon, keywords: "developer client id secret integration" },
                  ]
                : [{ title: "Account", href: "/dashboard/settings", icon: SettingsIcon, keywords: "settings profile" }],
        },
    ],
    USER: [{ links: [{ title: "Account", href: "/dashboard/settings", icon: SettingsIcon, keywords: "settings profile" }] }],
};

const verifyAction: QuickAction = { title: "Verify a ticket", href: "/check-ticket", icon: VerifyIcon, keywords: "check cover note validate" };
const verify = when(features.ticketVerification, verifyAction);

export const quickActionsByRole: Record<Role, QuickAction[]> = {
    ADMIN: [
        ...when<QuickAction>(features.adminTicketData, { title: "Vehicles", href: "/admin/passenger-vehicles", icon: BusIcon, keywords: "bus plate fleet" }),
        { title: "Register operator", href: "/admin/vendors?new=1", icon: AddIcon, keywords: "add vendor credentials", primary: true },
        ...verify,
    ],
    INSURER: [{ title: "View reports", href: "/dashboard/reports", icon: ReportIcon, primary: true }, ...verify],
    VENDOR: features.operatorPortal
        ? [
              { title: "API credentials", href: "/dashboard/vendor/credentials", icon: KeyIcon, keywords: "client secret" },
              { title: "Register vehicle", href: "/dashboard/vendor/vehicles?new=1", icon: AddIcon, keywords: "add bus fleet", primary: true },
              ...verify,
          ]
        : [...verify],
    USER: [...verify],
};

export const helpLink: NavLink = { title: "Help and support", href: "/dashboard/help", icon: HelpIcon, keywords: "support contact faq" };
