"use client";

import { useEffect, useState, useRef } from "react";
import { ShieldCheck, Bus, Settings, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";

const stepItems = [
  {
    num: "01",
    title: "Register Operator & Fleet",
    description:
      "Transporters register their accounts, list their fleet vehicles, and designate licensed insurance underwriters by TIN number.",
    icon: Bus,
    processLabel: "What you'll configure",
    processBullets: [
      "Operator company details and TIN",
      "Vehicle plate numbers and makes",
      "Designated insurance underwriters",
    ],
    toolsLabel: "Requirements",
    tools: ["Company TIN Number", "Valid Registration plate", "Active Underwriter link"],
    visual: {
      label: "Fleet directory card",
      bg: "from-[#003459]/5 to-white",
      accent: "bg-white border-[#003459]/10 shadow-sm",
    },
  },
  {
    num: "02",
    title: "Integrate Ticketing API",
    description:
      "Request secure client credentials (Client ID and Secret) to connect your booking application directly to our passenger insurance API.",
    icon: Settings,
    processLabel: "What you'll connect",
    processBullets: [
      "Secure OAuth 2.0 access tokens",
      "RESTful API ticketing endpoints",
      "Automatic payload error checking",
    ],
    toolsLabel: "Developer support",
    tools: ["API Credentials", "Integration Guide", "Live Endpoint Sync"],
    visual: {
      label: "OAuth key generation",
      bg: "from-[#007EA7]/10 to-white",
      accent: "bg-white border-[#003459]/10 shadow-sm",
    },
  },
  {
    num: "03",
    title: "Issue Tickets with Cover",
    description:
      "When customers book travel, your system automatically submits passenger lists and journey details to register insurance coverage.",
    icon: Ticket,
    processLabel: "Flow details",
    processBullets: [
      "Passenger names, seat numbers, emergency contact",
      "Departure, destination, and bus plate",
      "Automatic premium batch payment status",
    ],
    toolsLabel: "Data submitted",
    tools: ["Traveler Information", "Journey Schedule", "Booking Reference"],
    visual: {
      label: "Ticket booking request",
      bg: "from-[#003459]/5 to-white",
      accent: "bg-white border-[#003459]/10 shadow-sm",
    },
  },
  {
    num: "04",
    title: "Instant TIRA Cover Sync",
    description:
      "Every ticket is instantly registered with the Tanzania Insurance Regulatory Authority (TIRA), returning an official digital cover note.",
    icon: ShieldCheck,
    processLabel: "TIRA confirmation",
    processBullets: [
      "Official TIRA cover note ID",
      "Real-time policy cover validation",
      "Immediate audit trail for compliance",
    ],
    toolsLabel: "Registry status",
    tools: ["Instant Sync", "Validated Reference", "Portal Archive"],
    visual: {
      label: "Cover Note generation",
      bg: "from-emerald-50 to-white",
      accent: "bg-emerald-50 border-emerald-200/50 shadow-sm",
    },
  },
];

const benefits = [
  { label: "Fully Digital API Flow", num: "01" },
  { label: "Multiple Licensed Insurers", num: "02" },
  { label: "Instant TIRA Registration", num: "03" },
  { label: "Fleet Compliance Check", num: "04" },
  { label: "Batch Premium Settlement", num: "05" },
  { label: "Designed for Tanzania", num: "06" },
];

export default function Steps() {
  const [visibleSteps, setVisibleSteps] = useState<Set<number>>(new Set());
  const [whyVisible, setWhyVisible] = useState(false);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const whyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute("data-step"));
            setVisibleSteps((prev) => new Set([...prev, index]));
          }
        });
      },
      { threshold: 0.15 }
    );

    stepRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    const whyObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setWhyVisible(true);
      },
      { threshold: 0.1 }
    );
    if (whyRef.current) whyObserver.observe(whyRef.current);

    return () => {
      observer.disconnect();
      whyObserver.disconnect();
    };
  }, []);

  return (
    <section
      id="steps"
      className="relative bg-white text-[#00171F] overflow-hidden font-sans border-b border-[#003459]/10 text-left"
    >
      {/* Subtle grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,52,89,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,52,89,0.05) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Glow */}
      <div className="pointer-events-none absolute top-[-8%] left-[-4%] w-[500px] h-[500px] rounded-full bg-[#007EA7]/[0.03] blur-[140px]" />
      <div className="pointer-events-none absolute bottom-[-8%] right-[-4%] w-[400px] h-[400px] rounded-full bg-[#003459]/[0.03] blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">

        {/* ── Header ─────────────────────────────── */}
        <div className="py-24 lg:py-28 max-w-2xl text-left">
          <p className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#007EA7] mb-4">
            How It Works
          </p>
          <h2 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-black leading-[1.06] tracking-tight text-[#00171F] font-sans">
            A seamless journey,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#007EA7] to-[#003459]">
              from fleet to cover.
            </span>
          </h2>
          <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl font-medium">
            NPIP makes passenger transport insurance fast, transparent, and completely
            programmatic — in four simple steps.
          </p>
        </div>

        {/* ── Step Cards ─────────────────────────── */}
        <div className="space-y-0 text-left">
          {stepItems.map((step, idx) => {
            const Icon = step.icon;
            const isReverse = idx % 2 !== 0;
            const isVisible = visibleSteps.has(idx);

            return (
              <div
                key={idx}
                ref={(el) => { stepRefs.current[idx] = el; }}
                data-step={idx}
                className={cn(
                  "relative border-t border-[#003459]/10 py-16 lg:py-20 transition-all duration-700",
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                )}
              >
                {/* Ghost number watermark */}
                <span
                  className={cn(
                    "pointer-events-none select-none absolute top-6 text-[140px] lg:text-[180px] font-black leading-none text-[#007EA7]/5",
                    isReverse ? "left-0" : "right-0"
                  )}
                >
                  {step.num}
                </span>

                <div
                  className={cn(
                    "relative z-10 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center",
                    isReverse && "lg:[direction:rtl]"
                  )}
                >
                  {/* ── Left / Content ── */}
                  <div className={cn(isReverse && "lg:[direction:ltr]")}>

                    {/* Step badge */}
                    <div className="inline-flex items-center gap-2.5 mb-6 bg-[#003459]/5 border border-[#003459]/10 rounded-full py-1.5 pl-1.5 pr-4">
                      <div className="w-7 h-7 rounded-full bg-white border border-[#003459]/10 flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5 text-[#007EA7]" />
                      </div>
                      <span className="text-[11px] font-extrabold tracking-[0.14em] uppercase text-slate-550">
                        Step {step.num}
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl lg:text-[2rem] font-black tracking-tight text-[#00171F] mb-4 leading-tight">
                      {step.title}
                    </h3>
                    <p className="text-[15px] text-slate-600 leading-relaxed font-medium mb-8 max-w-prose">
                      {step.description}
                    </p>

                    {/* Sub-process bullets */}
                    <div className="mb-8">
                      <p className="text-[10px] font-extrabold tracking-[0.18em] uppercase text-slate-500 mb-3">
                        {step.processLabel}
                      </p>
                      <ul className="space-y-2.5">
                        {step.processBullets.map((bullet, bIdx) => (
                          <li key={bIdx} className="flex items-center gap-3 text-sm text-slate-700 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#007EA7] flex-shrink-0 animate-pulse" />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Tools row */}
                    <div>
                      <p className="text-[10px] font-extrabold tracking-[0.18em] uppercase text-slate-500 mb-3">
                        {step.toolsLabel}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {step.tools.map((tool, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center gap-1.5 bg-[#003459]/5 border border-[#003459]/10 rounded-lg px-3 py-1.5 text-[12px] font-semibold text-[#003459]"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#007EA7] flex-shrink-0" />
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* ── Right / Visual ── */}
                  <div className={cn(isReverse && "lg:[direction:ltr]")}>
                    <div
                      className={cn(
                        "relative rounded-3xl overflow-hidden aspect-[4/3] bg-gradient-to-br border border-[#003459]/10 shadow-sm",
                        step.visual.bg
                      )}
                    >
                      {/* Step pill inside visual */}
                      <div className="absolute top-4 left-4 z-10 bg-[#007EA7] text-white text-[11px] font-extrabold tracking-widest uppercase rounded-full px-3 py-1">
                        Step {step.num}
                      </div>

                      {/* Decorative pattern */}
                      <div
                        className="absolute inset-0 opacity-10"
                        style={{
                          backgroundImage:
                            "radial-gradient(circle, rgba(0,126,167,0.15) 1px, transparent 1px)",
                          backgroundSize: "28px 28px",
                        }}
                      />

                      {/* Center icon illustration */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                        <div
                          className={cn(
                            "w-20 h-20 rounded-2xl flex items-center justify-center shadow-md border",
                            step.visual.accent
                          )}
                        >
                          <Icon className="w-9 h-9 text-[#007EA7]" />
                        </div>
                        <div className="bg-white/90 backdrop-blur-sm border border-[#003459]/10 rounded-xl px-4 py-2 shadow-sm">
                          <span className="text-[13px] font-bold text-slate-600">
                            {step.visual.label}
                          </span>
                        </div>
                      </div>

                      {/* Corner accent */}
                      <div className="absolute bottom-0 right-0 w-32 h-32 rounded-tl-[80px] bg-slate-900/5" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Why Choose NPIP ──────────────────── */}
        <div
          ref={whyRef}
          className={cn(
            "py-20 lg:py-24 border-t border-[#003459]/10 transition-all duration-700 text-left",
            whyVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}
        >
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
            <div>
              <p className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#007EA7] mb-3">
                Why NPIP
              </p>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#00171F] tracking-tight leading-tight">
                Built for Tanzania's
                <br className="hidden sm:block" />
                transit ecosystem.
              </h3>
            </div>
            <p className="text-sm text-slate-600 max-w-sm leading-relaxed font-medium lg:text-right">
              Every feature is designed around how transport operators and local insurers actually
              work in Tanzania — from compliance to cover note registration.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {benefits.map((benefit, idx) => (
              <div
                key={idx}
                className="group flex items-center gap-4 bg-slate-50 border border-[#003459]/10 hover:border-[#007EA7]/45 hover:bg-[#007EA7]/5 hover:shadow-md hover:scale-[1.02] rounded-2xl p-5 transition-all duration-300 cursor-default shadow-sm"
              >
                <span className="text-[10px] font-black text-slate-400 tracking-widest group-hover:text-[#007EA7] transition-colors duration-300 shrink-0">
                  {benefit.num}
                </span>
                <span className="text-sm font-bold text-slate-700 group-hover:text-[#00171F] transition-colors duration-300 leading-snug">
                  {benefit.label}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}