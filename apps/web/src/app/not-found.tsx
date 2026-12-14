import Link from "next/link";

export default function NotFound() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
            <div className="max-w-md text-center">
                <img src="/logo.svg" alt="NPIP" className="mx-auto h-12 w-12" />
                <p className="mt-8 text-sm font-medium text-[#007EA7]">Page not available</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#00171F]">We can&apos;t show this page</h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    The address may be wrong, or this part of NPIP isn&apos;t available yet.
                </p>
                <div className="mt-8 flex justify-center gap-3">
                    <Link href="/" className="rounded-md bg-[#003459] px-4 py-2 text-sm font-medium text-white hover:bg-[#00284a]">
                        Go to the home page
                    </Link>
                    <Link href="/contact" className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#003459] hover:bg-slate-50">
                        Contact support
                    </Link>
                </div>
            </div>
        </main>
    );
}
