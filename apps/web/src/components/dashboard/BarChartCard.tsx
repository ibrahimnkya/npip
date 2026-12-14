"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ReportIcon as BarChart3 } from "./icons";
import { EmptyState } from "./ui";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export default function BarChartCard({
    data,
    xKey,
    yKey,
    valueLabel,
    formatValue = (v) => v.toLocaleString("en-US"),
    emptyText = "No data for this period yet.",
    height = 260,
}: {
    data: Record<string, any>[];
    xKey: string;
    yKey: string;
    valueLabel: string;
    formatValue?: (value: number) => string;
    emptyText?: string;
    height?: number;
}) {
    const hasData = data.some((d) => Number(d[yKey]) > 0);
    if (!hasData) return <EmptyState icon={BarChart3} title="Nothing to show yet" description={emptyText} />;

    return (
        <div style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                    <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={48}
                        tick={{ fill: "#64748b", fontSize: 12 }}
                        tickFormatter={(v: number) => compact.format(v)}
                    />
                    <Tooltip
                        cursor={{ fill: "#f1f5f9" }}
                        contentStyle={{ borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 12, boxShadow: "none" }}
                        formatter={(v: any) => [formatValue(Number(v)), valueLabel]}
                    />
                    <Bar dataKey={yKey} fill="#003459" radius={[3, 3, 0, 0]} maxBarSize={40} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
