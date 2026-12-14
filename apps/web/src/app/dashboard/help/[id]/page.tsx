import { redirect } from "next/navigation";

// Guides now live on one page.
export default function Page() {
    redirect("/dashboard/help");
}
