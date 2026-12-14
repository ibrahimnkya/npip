import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import Link from "@/components/landing/Link";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/** Shared layout for the terms and privacy pages: title, contents list and numbered sections. */
export default function LegalPage({
    title,
    intro,
    updated,
    sections,
    related,
}: {
    title: string;
    intro: React.ReactNode;
    updated: string;
    sections: LegalSection[];
    related: { label: string; href: string };
}) {
    return (
        <div className="min-h-screen bg-white text-[#00171F]">
            <Navbar />

            <header className="border-b border-slate-200">
                <div className="mx-auto max-w-6xl px-6 py-14 sm:py-16">
                    <p className="text-sm text-slate-500">Last updated {updated}</p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
                    <div className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-600">{intro}</div>
                </div>
            </header>

            <div className="mx-auto grid max-w-6xl gap-12 px-6 py-14 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
                <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
                    <p className="text-sm font-semibold">On this page</p>
                    <ol className="mt-3 space-y-2 text-sm">
                        {sections.map((s, i) => (
                            <li key={s.id}>
                                <a href={`#${s.id}`} className="text-slate-600 hover:text-[#007EA7]">
                                    {i + 1}. {s.title}
                                </a>
                            </li>
                        ))}
                    </ol>
                    <p className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-600">
                        See also{" "}
                        <Link href={related.href} prefetch={false} className="font-medium text-[#007EA7] hover:text-[#003459]">
                            {related.label}
                        </Link>
                    </p>
                </nav>

                <article className="max-w-3xl space-y-10">
                    {sections.map((s, i) => (
                        <section key={s.id} id={s.id} className="scroll-mt-24">
                            <h2 className="text-xl font-semibold">
                                {i + 1}. {s.title}
                            </h2>
                            <div className="mt-3 space-y-3 leading-relaxed text-slate-700 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
                                {s.body}
                            </div>
                        </section>
                    ))}
                </article>
            </div>

            <Footer />
        </div>
    );
}
