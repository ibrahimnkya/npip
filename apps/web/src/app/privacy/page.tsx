import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/legal/LegalPage";
import Link from "@/components/landing/Link";
import { siteContact } from "@/lib/site";

// NOTE: Draft wording. Have it reviewed by NPIP's legal advisers and confirm
// retention periods before launch.

export const metadata: Metadata = {
    title: "Privacy policy",
    description: "How the National Passenger Insurance Portal collects, uses and protects personal data.",
};

const linkClass = "font-medium text-[#007EA7] hover:text-[#003459]";

const sections: LegalSection[] = [
    {
        id: "overview",
        title: "Overview",
        body: (
            <p>
                This policy explains what personal data the National Passenger Insurance Portal (&ldquo;NPIP&rdquo;) handles, why, and the
                choices you have. We process personal data in line with the Personal Data Protection Act, 2022 of Tanzania.
            </p>
        ),
    },
    {
        id: "data",
        title: "Data we collect",
        body: (
            <>
                <p>
                    <strong className="font-semibold text-[#00171F]">Passengers.</strong> When an operator sells an insured ticket, it sends us the
                    passenger&apos;s name, gender, age group, nationality, ID type and number, phone number, emergency contact, seat and journey
                    details.
                </p>
                <p>
                    <strong className="font-semibold text-[#00171F]">Account holders.</strong> For operators and insurers we collect contact names,
                    email addresses, phone numbers, company registration details (TIN and BRELA numbers), addresses and logos.
                </p>
                <p>
                    <strong className="font-semibold text-[#00171F]">Usage data.</strong> We record sign-ins, API requests and basic technical
                    information such as IP address and browser type to keep the portal secure.
                </p>
            </>
        ),
    },
    {
        id: "use",
        title: "How we use it",
        body: (
            <ul>
                <li>to issue cover notes and register them with TIRA;</li>
                <li>to let insurers administer policies, premiums and claims;</li>
                <li>to run accounts, collect premiums and provide support;</li>
                <li>to detect fraud and misuse and keep the portal secure;</li>
                <li>to meet legal and regulatory reporting duties.</li>
            </ul>
        ),
    },
    {
        id: "sharing",
        title: "Who we share it with",
        body: (
            <>
                <ul>
                    <li>the insurer named on the cover note;</li>
                    <li>the transport operator that sold the ticket;</li>
                    <li>TIRA and other authorities where the law requires it;</li>
                    <li>service providers that host the portal or process payments for us, under contracts that protect the data.</li>
                </ul>
                <p>We do not sell personal data or use it for advertising.</p>
            </>
        ),
    },
    {
        id: "retention",
        title: "How long we keep it",
        body: (
            <p>
                Ticket and cover note records are kept for as long as insurance and regulatory rules require, so that claims can be made and
                audited. Account data is kept while the account is open and for a limited period after it closes. Data that is no longer needed is
                deleted or anonymised.
            </p>
        ),
    },
    {
        id: "security",
        title: "Security",
        body: (
            <p>
                Data is encrypted in transit, access is limited to people who need it for their role, and API access uses credentials issued to
                each operator. No system is completely secure; if a breach affects your data we will tell you and the regulator as the law
                requires.
            </p>
        ),
    },
    {
        id: "rights",
        title: "Your rights",
        body: (
            <>
                <p>You can ask us to:</p>
                <ul>
                    <li>tell you what personal data we hold about you and give you a copy;</li>
                    <li>correct data that is wrong or incomplete;</li>
                    <li>delete data we no longer have a reason to keep;</li>
                    <li>stop or limit some uses of your data.</li>
                </ul>
                <p>
                    Some records must be kept for insurance and regulatory purposes even if you ask us to delete them. You can also complain to the
                    Personal Data Protection Commission.
                </p>
            </>
        ),
    },
    {
        id: "cookies",
        title: "Cookies",
        body: (
            <p>
                We use only the cookies needed to keep you signed in and to protect forms against misuse. We do not use advertising or tracking
                cookies.
            </p>
        ),
    },
    {
        id: "changes",
        title: "Changes to this policy",
        body: (
            <p>
                We will update this page when our practices change and show the date of the latest version at the top. See also our{" "}
                <Link href="/terms" prefetch={false} className={linkClass}>
                    terms and conditions
                </Link>
                .
            </p>
        ),
    },
    {
        id: "contact",
        title: "Contact",
        body: (
            <p>
                To exercise your rights or ask about this policy, email{" "}
                <a href={`mailto:${siteContact.email}`} className={linkClass}>
                    {siteContact.email}
                </a>{" "}
                or write to {siteContact.address.join(", ")}.
            </p>
        ),
    },
];

export default function PrivacyPage() {
    return (
        <LegalPage
            title="Privacy policy"
            updated="14 December 2026"
            intro="What personal data NPIP handles for passengers, transport operators and insurers, why we need it, and how you can control it."
            sections={sections}
            related={{ label: "Terms and conditions", href: "/terms" }}
        />
    );
}
