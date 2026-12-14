import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/legal/LegalPage";
import Link from "@/components/landing/Link";
import { features, siteContact } from "@/lib/site";

// NOTE: Draft wording. Have it reviewed by NPIP's legal advisers before launch.

export const metadata: Metadata = {
    title: "Terms and conditions",
    description: "Terms that apply to using the National Passenger Insurance Portal.",
};

const linkClass = "font-medium text-[#007EA7] hover:text-[#003459]";

const verificationSection: LegalSection = {
        id: "verification",
        title: "Ticket verification",
        body: (
            <p>
                The verification page shows the cover recorded for a ticket at the time of the check. It confirms that a cover note exists; it is
                not a decision on any claim. Claims are assessed by the insurer named on the cover note.
            </p>
        ),
    };

const baseSections: LegalSection[] = [
    {
        id: "about",
        title: "About these terms",
        body: (
            <>
                <p>
                    These terms apply to everyone who uses the National Passenger Insurance Portal (&ldquo;NPIP&rdquo;, &ldquo;the portal&rdquo;),
                    including transport operators, insurers and their staff.
                </p>
                <p>By creating an account or using the portal you agree to these terms. If you do not agree, do not use the portal.</p>
            </>
        ),
    },
    {
        id: "service",
        title: "What the portal does",
        body: (
            <>
                <p>
                    NPIP connects transport operators, insurers and the Tanzania Insurance Regulatory Authority (TIRA) so that passenger cover is
                    issued with each ticket sold. Through the portal:
                </p>
                <ul>
                    <li>operators, registered by NPIP, submit vehicles and tickets from their booking systems;</li>
                    <li>insurers receive the policies they underwrite and track premiums.</li>
                </ul>
                <p>
                    NPIP is not an insurer. Each policy is a contract between the passenger and the insurer named on the cover note, and the
                    insurer&apos;s policy wording sets the benefits, limits and exclusions.
                </p>
            </>
        ),
    },
    {
        id: "accounts",
        title: "Accounts",
        body: (
            <ul>
                <li>Information you give when registering must be accurate and kept up to date.</li>
                <li>You are responsible for keeping your password and any API credentials secret, and for activity carried out with them.</li>
                <li>Tell us straight away if you think your account or credentials have been misused.</li>
                <li>Insurer accounts are reviewed before activation. We may refuse or suspend an account that does not meet these terms.</li>
            </ul>
        ),
    },
    {
        id: "operators",
        title: "Transport operators",
        body: (
            <ul>
                <li>You must hold a valid LATRA licence for the services you sell through the portal.</li>
                <li>Every vehicle must be registered with its current insurer before tickets are issued for it.</li>
                <li>Ticket, passenger and journey details you submit must match the ticket sold to the passenger.</li>
                <li>Premiums for insured tickets must be paid by the due date through the payment methods offered in the portal.</li>
                <li>API access is for your own booking system. Do not share credentials with third parties.</li>
            </ul>
        ),
    },
    {
        id: "insurers",
        title: "Insurers",
        body: (
            <ul>
                <li>You must be licensed by TIRA to underwrite the cover issued under your name.</li>
                <li>You remain responsible for your policy terms, the handling of claims and payments to policyholders.</li>
                <li>Data you receive through the portal may only be used to administer the policies and claims it relates to.</li>
            </ul>
        ),
    },
    {
        id: "acceptable-use",
        title: "Acceptable use",
        body: (
            <>
                <p>You must not:</p>
                <ul>
                    <li>submit false, misleading or duplicate tickets or vehicles;</li>
                    <li>try to access accounts or data that are not yours, or test the portal&apos;s security without written permission;</li>
                    <li>overload the portal or the API, or collect data from it by automated means other than the published API;</li>
                    <li>use the portal for any unlawful purpose.</li>
                </ul>
            </>
        ),
    },
    {
        id: "availability",
        title: "Availability and changes",
        body: (
            <p>
                We aim to keep the portal available at all times but may need to suspend it for maintenance or reasons outside our control. We
                may change the portal or these terms. When we make significant changes to these terms we will update the date at the top of
                this page and, where appropriate, notify account holders.
            </p>
        ),
    },
    {
        id: "liability",
        title: "Liability",
        body: (
            <p>
                To the extent permitted by law, NPIP is not liable for losses caused by inaccurate information submitted by operators or insurers,
                or by interruptions to the service. Nothing in these terms limits a passenger&apos;s rights under their insurance policy or under
                Tanzanian law.
            </p>
        ),
    },
    {
        id: "suspension",
        title: "Suspension and closure",
        body: (
            <p>
                We may suspend or close an account, or revoke API credentials, if these terms are broken or if required by a regulator. You can
                ask us to close your account at any time; records we must keep by law will be retained as described in the{" "}
                <Link href="/privacy" prefetch={false} className={linkClass}>
                    privacy policy
                </Link>
                .
            </p>
        ),
    },
    {
        id: "law",
        title: "Governing law",
        body: <p>These terms are governed by the laws of the United Republic of Tanzania.</p>,
    },
    {
        id: "contact",
        title: "Contact",
        body: (
            <p>
                Questions about these terms can be sent to{" "}
                <a href={`mailto:${siteContact.email}`} className={linkClass}>
                    {siteContact.email}
                </a>{" "}
                or by phone on {siteContact.phone}.
            </p>
        ),
    },
];

// Ticket verification terms apply only while the public check is switched on.
const sections = features.ticketVerification
    ? [...baseSections.slice(0, 5), verificationSection, ...baseSections.slice(5)]
    : baseSections;

export default function TermsPage() {
    return (
        <LegalPage
            title="Terms and conditions"
            updated="14 December 2026"
            intro="The rules for using NPIP, whether you sell insured tickets as a transport operator or underwrite cover as an insurer."
            sections={sections}
            related={{ label: "Privacy policy", href: "/privacy" }}
        />
    );
}
