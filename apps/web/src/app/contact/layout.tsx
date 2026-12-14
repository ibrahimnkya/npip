import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Contact",
    description: "Contact NPIP support or the integration team.",
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
    return children;
}
