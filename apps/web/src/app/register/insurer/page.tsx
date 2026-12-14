import { redirect } from "next/navigation";

// Insurers now register through the single sign-up page.
export default function InsurerRegisterRedirect() {
    redirect("/register?type=insurer");
}
