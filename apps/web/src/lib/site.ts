// Feature switches. Features the production API
// (https://niipapi.akiliapp.co.tz/api/v1) lacks are either served by the local
// portal API (apps/api, LOCAL_API_URL) and switched on, or switched off.
export const features = {
    // Public "Verify a ticket" page. Needs GET /tickets/verify.
    ticketVerification: false,
    // Operator (vendor) portal: overview, vehicles, tickets and credentials.
    // Served by the local portal API.
    operatorPortal: true,
    // Admin Tickets, Vehicles and Reports. Served by the local portal API.
    adminTicketData: true,
    // Activate or deactivate an operator. Needs PATCH /admin/vendors/{id}.
    operatorStatusToggle: false,
    // Insurer list with approve and reject. Needs GET /admin/insurers and a status endpoint.
    insurerDirectory: false,
    // Admin list of portal users. Needs GET /admin/users.
    userManagement: false,
    // Editing your own profile and password. Needs profile and password endpoints.
    accountEditing: false,
};

// Dashboard session lock: after this much inactivity the dashboard is hidden
// until the user re-enters their password. Too many wrong attempts sign them out.
export const sessionLock = {
    idleMinutes: 15,
    maxAttempts: 5,
};

// Public contact details shown across the marketing pages.
// Update here and every page (landing FAQ, footer, contact page) follows.
export const siteContact = {
    phone: "+255 22 220 000",
    phoneHref: "tel:+25522220000",
    email: "support@npip.co.tz",
    hours: "Monday to Saturday, 08:00 to 18:00",
    hoursShort: "Mon to Sat, 08:00 to 18:00",
    address: ["PSSSF Commercial Complex, Ground Floor", "Dodoma, Tanzania"],
};
