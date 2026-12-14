import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Register as an insurer",
    description: "Register an insurance company on NPIP."
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
    return children;
}
