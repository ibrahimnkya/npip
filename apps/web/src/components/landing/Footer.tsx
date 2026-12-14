import Link from "./Link";
import { features, siteContact } from "@/lib/site";

const portalLinks = [
    ...(features.ticketVerification ? [{ label: "Verify a ticket", href: "/check-ticket" }] : []),
    { label: "Register as an insurer", href: "/register" },
    { label: "Sign in", href: "/login" },
];

const infoLinks = [
    { label: "About", href: "/about" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "FAQ", href: "/#faq" },
    { label: "Contact", href: "/contact" },
];

export default function Footer() {
    return (
        <footer className="bg-white">
            <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                    <Link href="/" className="inline-flex items-center gap-2.5" prefetch={false}>
                        <img src="/logo.svg" alt="" className="h-7 w-7 object-contain" />
                        <span className="text-base font-bold text-[#00171F]">NPIP</span>
                    </Link>
                    <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-600">
                        National Passenger Insurance Portal. Passenger cover issued with every ticket
                        sold by registered transport operators in Tanzania.
                    </p>
                </div>

                <FooterColumn title="Portal" links={portalLinks} />
                <FooterColumn title="Information" links={infoLinks} />

                <div>
                    <h3 className="text-sm font-semibold text-[#00171F]">Support</h3>
                    <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                        <li>
                            <a href={siteContact.phoneHref} className="hover:text-[#007EA7]">{siteContact.phone}</a>
                        </li>
                        <li>
                            <a href={`mailto:${siteContact.email}`} className="hover:text-[#007EA7]">{siteContact.email}</a>
                        </li>
                        <li>{siteContact.hoursShort}</li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-slate-200">
                <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                        <p>© {new Date().getFullYear()} National Passenger Insurance Portal</p>
                        <Link href="/terms" prefetch={false} className="hover:text-[#003459]">
                            Terms and conditions
                        </Link>
                        <Link href="/privacy" prefetch={false} className="hover:text-[#003459]">
                            Privacy policy
                        </Link>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <div className="flex items-center gap-2.5">
                            <img src="/tira_logo.png" alt="TIRA" className="h-7 w-7 object-contain" />
                            <span>Insurance regulated by TIRA</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <img src="/regulators/latra.png" alt="LATRA" className="h-6 w-auto object-contain" />
                            <span>Operators licensed by LATRA</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
    return (
        <div>
            <h3 className="text-sm font-semibold text-[#00171F]">{title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
                {links.map((link) => (
                    <li key={link.href}>
                        <Link href={link.href} prefetch={false} className="text-slate-600 hover:text-[#007EA7]">
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
