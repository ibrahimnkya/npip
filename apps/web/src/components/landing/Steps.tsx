const steps = [
    {
        title: "Get registered by NPIP",
        description:
            "Contact NPIP with your company details and LATRA licence. We register your company and issue API credentials for your booking system.",
    },
    {
        title: "Register your vehicles",
        description:
            "Your system submits each vehicle by plate number together with the TIN of the licensed insurer that covers it.",
    },
    {
        title: "Sell tickets as usual",
        description:
            "Your system sends passenger and journey details with each booking. No extra step is needed at the counter or online.",
    },
    {
        title: "Cover note issued",
        description:
            "Each ticket is registered with TIRA and your system receives the cover note number to print on the ticket.",
    },
];

const paymentMethods = [
    { name: "M-Pesa", logo: "/payment-icons/mpesa.jpg" },
    { name: "Mixx by Yas", logo: "/payment-icons/mixx.jpg" },
    { name: "Airtel Money", logo: "/payment-icons/airtelmoney.jpg" },
    { name: "HaloPesa", logo: "/payment-icons/halopesa.png" },
    { name: "AzamPesa", logo: "/payment-icons/azampesa.png" },
];

export default function Steps() {
    return (
        <section id="how-it-works" className="border-b border-slate-200 bg-slate-50">
            <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
                <div className="max-w-2xl">
                    <h2 className="text-3xl font-bold tracking-tight text-[#00171F]">How it works</h2>
                    <p className="mt-4 text-lg leading-relaxed text-slate-600">
                        For transport operators, getting started takes four steps.
                    </p>
                </div>

                <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                    {steps.map((step, idx) => (
                        <li key={step.title} className="border-t-2 border-[#003459] pt-6">
                            <span className="text-sm font-semibold text-[#007EA7]">Step {idx + 1}</span>
                            <h3 className="mt-2 text-base font-semibold text-[#00171F]">{step.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                        </li>
                    ))}
                </ol>

                <div className="mt-16 flex flex-col gap-6 border-t border-slate-200 pt-10 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h3 className="text-base font-semibold text-[#00171F]">Premium payments</h3>
                        <p className="mt-1 text-sm text-slate-600">
                            Operators settle premiums by mobile money.
                        </p>
                    </div>
                    <ul className="flex flex-wrap items-center gap-3" aria-label="Supported payment methods">
                        {paymentMethods.map((method) => (
                            <li key={method.name} title={method.name}>
                                <img
                                    src={method.logo}
                                    alt={method.name}
                                    className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
