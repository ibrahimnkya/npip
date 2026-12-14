import { redirect } from "next/navigation";

// Revenue and claims are covered by the single Reports page.
export default function Page() {
    redirect("/admin/reports");
}
