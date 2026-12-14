import { notFound } from "next/navigation";
import { features } from "@/lib/site";

/** Route-segment guard: the segment answers "not found" while its feature is off. */
export function gate(feature: keyof typeof features) {
    return function FeatureLayout({ children }: { children: React.ReactNode }) {
        if (!features[feature]) notFound();
        return children;
    };
}
