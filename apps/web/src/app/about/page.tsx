import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import Link from "@/components/landing/Link";

const parties = [
    {
        name: "Passengers",
        role: "Receive cover with every ticket and can check it online using the ticket or cover note number.",
    },
    {
        name: "Transport operators",
        role: "LATRA-licensed carriers register their fleet and connect their ticketing systems. Cover is added to each ticket they sell.",
    },
    {
        name: "Insurers",
        role: "Licensed insurers underwrite the policies issued through the portal and handle claims linked to them.",
    },
    {
        name: "TIRA",
        role: "Every cover note is registered with the Tanzania Insurance Regulatory Authority, giving a single verifiable record.",
    },
];

const principles = [
    {
        title: "Cover at the point of sale",
        description:
            "Insurance is issued when the ticket is sold, not afterwards. Passengers do not need to buy or request it separately.",
    },
    {
        title: "One record for everyone",
        description:
            "Operators, insurers and regulators see the same ticket and cover note data, which reduces disputes and manual reconciliation.",
    },
    {
        title: "Clear premiums",
        description:
            "Operators can see the premium for each ticket and the total they owe before they pay.",
    },
    {
        title: "Built for local systems",
        description:
            "The portal works with the ticketing platforms and mobile money services operators already use in Tanzania.",
    },
];

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-white text-[#00171F]">
            <Navbar />

            <main>
                <section className="border-b border-slate-200">
                    <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
                        <p className="text-sm font-medium text-[#007EA7]">About NPIP</p>
                        <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                            Making passenger insurance automatic in Tanzania
                        </h1>
                        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
                            The National Passenger Insurance Portal (NPIP) connects transport operators,
                            their ticketing systems and licensed insurers. Each ticket sold by a registered
                            operator is issued with a cover note that is registered with TIRA, so passengers
                            are covered without any extra step.
                        </p>
                    </div>
                </section>

                <section className="border-b border-slate-200 bg-slate-50">
                    <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1fr_2fr] lg:py-24">
                        <div>
                            <h2 className="text-3xl font-bold tracking-tight">Who takes part</h2>
                            <p className="mt-4 text-slate-600">
                                NPIP sits between the parties involved in every insured journey.
                            </p>
                        </div>
                        <dl className="divide-y divide-slate-200 border-y border-slate-200">
                            {parties.map((party) => (
                                <div key={party.name} className="grid gap-2 py-6 sm:grid-cols-[180px_1fr] sm:gap-8">
                                    <dt className="font-semibold">{party.name}</dt>
                                    <dd className="text-sm leading-relaxed text-slate-600">{party.role}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section className="border-b border-slate-200">
                    <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
                        <h2 className="text-3xl font-bold tracking-tight">How we work</h2>
                        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                            {principles.map((item) => (
                                <div key={item.title} className="border-t-2 border-[#003459] pt-6">
                                    <h3 className="text-base font-semibold">{item.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="bg-[#003459]">
                    <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-14 md:flex-row md:items-center">
                        <div>
                            <h2 className="text-2xl font-semibold text-white">Register your transport company</h2>
                            <p className="mt-2 max-w-xl text-slate-300">
                                Set up your operator account and start issuing insured tickets.
                            </p>
                        </div>
                        <div className="flex shrink-0 gap-3">
                            <Link
                                href="/register"
                                prefetch={false}
                                className="rounded-md bg-white px-5 py-2.5 text-sm font-medium text-[#003459] transition-colors hover:bg-slate-100"
                            >
                                Register
                            </Link>
                            <Link
                                href="/contact"
                                prefetch={false}
                                className="rounded-md border border-white/40 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                            >
                                Contact us
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
