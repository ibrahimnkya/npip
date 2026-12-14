/*
 * Where each role reads tickets and vehicles from, and where their list and
 * detail pages live. Detail pages sit under each role's own section so its
 * layout and access rules apply.
 */
export type PortalRole = "ADMIN" | "INSURER" | "VENDOR";

export const portalRoutes: Record<PortalRole, { tickets: { api: string; base: string }; vehicles?: { api: string; base: string } }> = {
    ADMIN: {
        tickets: { api: "/api/admin/passenger-tickets", base: "/admin/passenger-tickets" },
        vehicles: { api: "/api/admin/passenger-vehicles", base: "/admin/passenger-vehicles" },
    },
    INSURER: {
        tickets: { api: "/api/insurer/passenger-premiums", base: "/dashboard/passenger-premiums" },
    },
    VENDOR: {
        tickets: { api: "/api/vendor/tickets", base: "/dashboard/vendor/tickets" },
        vehicles: { api: "/api/vendor/vehicles", base: "/dashboard/vendor/vehicles" },
    },
};

export const ticketHref = (role: PortalRole, t: { id: string }) => `${portalRoutes[role].tickets.base}/${encodeURIComponent(t.id)}`;
export const vehicleHref = (role: PortalRole, v: { id: string }) =>
    portalRoutes[role].vehicles ? `${portalRoutes[role].vehicles!.base}/${encodeURIComponent(v.id)}` : null;
