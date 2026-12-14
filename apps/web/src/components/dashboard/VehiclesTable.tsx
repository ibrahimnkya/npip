"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { vehicleHref, type PortalRole } from "./portalRoutes";
import { BusIcon as Bus, SearchIcon as Search } from "./icons";
import { EmptyState, Panel, formatDate, input, table } from "./ui";

/* Shared vehicle register used by the admin and operator vehicle pages. Each row opens the vehicle page. */
export default function VehiclesTable({
    vehicles,
    role,
    showOperator,
    emptyDescription,
    emptyAction,
}: {
    vehicles: any[];
    role: PortalRole;
    showOperator?: boolean;
    emptyDescription?: string;
    emptyAction?: React.ReactNode;
}) {
    const [query, setQuery] = useState("");
    const router = useRouter();
    const insurer = (v: any) => v.insurer?.companyName || v.insurer?.fullName || "—";

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return vehicles;
        return vehicles.filter((v) =>
            [v.vehicleRegistrationNumber, v.vehicleMake, v.vehicleModel, v.vendor?.name, insurer(v)].some((x) =>
                (x || "").toLowerCase().includes(q)
            )
        );
    }, [vehicles, query]);

    return (
        <Panel
            title={`${filtered.length.toLocaleString()} ${filtered.length === 1 ? "vehicle" : "vehicles"}`}
            bodyClassName="p-0"
            actions={
                <label className="relative block w-full sm:w-80">
                    <span className="sr-only">Search vehicles</span>
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={showOperator ? "Search by plate, make, operator or insurer" : "Search by plate, make or insurer"}
                        className={`${input} pl-9`}
                    />
                </label>
            }
        >
            {filtered.length > 0 ? (
                <div className={table.wrapper}>
                    <table className={table.table}>
                        <thead className={table.head}>
                            <tr>
                                <th className={table.th}>Registration no.</th>
                                <th className={table.th}>Make and model</th>
                                <th className={table.th}>Registered</th>
                                {showOperator && <th className={table.th}>Operator</th>}
                                <th className={table.th}>Insurer</th>
                                <th className={table.th}>Insurer TIN</th>
                                <th className={table.th}>
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((v) => (
                                <tr key={v.id} onClick={() => { const h = vehicleHref(role, v); if (h) router.push(h); }} className={`${table.row} cursor-pointer`}>
                                    <td className={`${table.td} font-mono text-xs text-[#00171F]`}>{v.vehicleRegistrationNumber}</td>
                                    <td className={table.td}>
                                        {v.vehicleMake} {v.vehicleModel}
                                    </td>
                                    <td className={`${table.td} whitespace-nowrap`}>{formatDate(v.vehicleRegistrationDate)}</td>
                                    {showOperator && <td className={table.td}>{v.vendor?.name || "—"}</td>}
                                    <td className={table.td}>{insurer(v)}</td>
                                    <td className={`${table.td} font-mono text-xs`}>{v.insurer?.tinNumber || "—"}</td>
                                    <td className={`${table.td} text-right`}>
                                        {vehicleHref(role, v) && (
                                            <Link href={vehicleHref(role, v)!} onClick={(e) => e.stopPropagation()} className="text-sm font-medium text-[#007EA7] hover:underline">
                                                View
                                            </Link>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <EmptyState
                    icon={Bus}
                    title={query ? "No vehicles match your search" : "No vehicles registered"}
                    description={query ? undefined : emptyDescription}
                    action={query ? undefined : emptyAction}
                />
            )}
        </Panel>
    );
}
