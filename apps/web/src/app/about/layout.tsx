import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "About",
    description: "About the National Passenger Insurance Portal and how passenger cover works in Tanzania.",
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
    return children;
}
