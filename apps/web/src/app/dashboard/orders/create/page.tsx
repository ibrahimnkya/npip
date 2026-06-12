"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
    Package,
    ArrowRight,
    ArrowLeft,
    Loader2,
    Ship,
    Plane,
    Truck,
    Wallet,
    Globe,
    CheckCircle2,
    Shield,
    MapPin,
    Check,
    Info,
    Calendar,
    FileText,
    AlertCircle,
    Sparkles,
    ChevronRight,
    Building2,
    FileSignature,
    Warehouse,
    ClipboardList,
    User,
    ShoppingCart,
    Users,
    HelpCircle,
    AlertTriangle,
    Anchor,
    Box,
    FileCode,
    Receipt,
    Percent,
    ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import DocumentUploadStep, { ExtractedData } from "./DocumentUploadStep";

// Steps configuration
const STEPS = [
    { title: "Upload Document", icon: FileText, description: "Auto-fill from ticket or manifest" },
    { title: "Insurable Interest", icon: Building2, description: "Your relationship to passenger" },
    { title: "Passenger Details", icon: Package, description: "Describe passenger & trip" },
    { title: "Voyage Details", icon: Globe, description: "Origin, destination & transit" },
    { title: "Conveyance", icon: Ship, description: "Vehicle & carrier details" },
    { title: "Insurance & Value", icon: Shield, description: "Coverage & ticket valuation" },
    { title: "Additional Info", icon: ClipboardList, description: "Baggage & travel history" },
    { title: "Declaration", icon: FileSignature, description: "Review & submit" },
];

const PROPOSER_CAPACITY = [
    { name: "Passenger", icon: User, desc: "Self-insured traveler" },
    { name: "Purchaser", icon: ShoppingCart, desc: "Person buying ticket for passenger" },
    { name: "Operator", icon: Building2, desc: "Transit service provider" },
    { name: "Agent", icon: Users, desc: "Authorized booking representative" },
    { name: "Other", icon: HelpCircle, desc: "Other custom capacity roles" }
];

const INCOTERMS = [
    { name: "Standard", desc: "Single trip passenger coverage" },
    { name: "Return", desc: "Round trip passenger coverage" },
    { name: "Multi-Trip", desc: "Multiple transit coverage within policy duration" },
    { name: "Other", desc: "Other custom travel arrangements" }
];

const CARGO_NATURE_OPTIONS = [
    { name: "Leisure", icon: Box, desc: "Vacation, personal travel" },
    { name: "Business", icon: AlertTriangle, desc: "Corporate transit, work trip" },
    { name: "Student", icon: Calendar, desc: "Educational or student transit" },
    { name: "Medical", icon: AlertCircle, desc: "Medical transit or healthcare travel" },
    { name: "Other", icon: HelpCircle, desc: "Other custom travel purposes" }
];

const PACKAGING_METHODS = [
    { name: "Luggage Only", icon: Box, desc: "Checked bag only" },
    { name: "Hand Luggage", icon: Box, desc: "Carry-on/backpack only" },
    { name: "Heavy Luggage", icon: Warehouse, desc: "Extra baggage/cargo load" },
    { name: "None", icon: Ship, desc: "No baggage transit" },
    { name: "Other", icon: HelpCircle, desc: "Other custom baggage arrangement" }
];

const VALUATION_BASIS = [
    { name: "Ticket Price", desc: "Base ticket fare value only" },
    { name: "Journey Value", desc: "Ticket fare + baggage allowance coverage" },
    { name: "Other", desc: "Other custom valuation basis" }
];

// Defined missing constant to resolve ReferenceError
const TRANSPORT_MODES = ["Bus", "Safari Coach", "Ferry", "Train", "Multimodal"];

export default function CreateOrderPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [aiPrefilledFields, setAiPrefilledFields] = useState<string[]>([]);
    const [policies, setPolicies] = useState<any[]>([]);
    const [insurers, setInsurers] = useState<any[]>([]);
    const [selectedInsurerId, setSelectedInsurerId] = useState<string>("");
    const [countries, setCountries] = useState<any[]>([]);
    const [ports, setPorts] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        // A. Insurable Interest
        proposerCapacity: "",
        proposerCapacityOther: "",
        incoterm: "CIF",
        incotermOther: "",

        // B. Description of Goods
        cargoNature: "",
        packagingMethod: "",
        packagingMethodOther: "",
        totalWeight: "",
        weightUnit: "KG",
        cargoDescription: "",

        // C. Voyage Details
        originCountry: "",
        originPort: "",
        destinationCountry: "",
        destinationPort: "",
        transportMode: "Sea",
        dispatchDate: "",
        transShipment: false,
        transShipmentNote: "",

        // D. Conveyance Details
        vesselName: "",
        carrierName: "",

        // E. Sum Insured
        invoiceValue: "",
        currency: "TZS",
        valuationBasis: "Invoice",
        valuationBasisOther: "",
        sumInsured: "",

        // F. Insurance Cover Required
        policyId: "",
        coverType: "ICC(A)",
        additionalCovers: "",

        // G. Storage Details
        storageRequired: false,
        storageLocation: "",
        storageDuration: "",

        // H. Claims History
        claimsHistory: false,
        claimsDetails: "",

        // I. Declaration
        proposerName: "",
        acceptTerms: false,
        declarationDate: typeof window !== "undefined" ? new Date().toISOString().split('T')[0] : "",
    });

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        // Fetch policies
        fetch("/api/policies")
            .then((res) => res.json())
            .then((data) => setPolicies(Array.isArray(data) ? data : []))
            .catch((err) => {
                console.error("Failed to fetch policies:", err);
                setPolicies([]);
            });

        // Fetch insurers
        fetch("/api/insurers?status=APPROVED")
            .then((res) => res.json())
            .then((data) => setInsurers(Array.isArray(data) ? data : []))
            .catch((err) => {
                console.error("Failed to fetch insurers:", err);
                setInsurers([]);
            });

        // Fetch countries
        fetch("/api/countries")
            .then((res) => res.json())
            .then((data) => setCountries(Array.isArray(data) ? data : []))
            .catch((err) => {
                console.error("Failed to fetch countries:", err);
                setCountries([]);
            });

        // Fetch ports
        fetch("/api/ports")
            .then((res) => res.json())
            .then((data) => setPorts(Array.isArray(data) ? data : []))
            .catch((err) => {
                console.error("Failed to fetch ports:", err);
                setPorts([]);
            });
    }, []);

    // Prefill form from Rate Simulator query params
    useEffect(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const cargoVal = params.get("value");
            const mode = params.get("mode");

            if (cargoVal || mode) {
                setFormData(prev => ({
                    ...prev,
                    ...(cargoVal ? { invoiceValue: cargoVal } : {}),
                    ...(mode ? { transportMode: mode.charAt(0).toUpperCase() + mode.slice(1).toLowerCase() } : {})
                }));
            }
        }
    }, []);

    // Auto-calculate Sum Insured based on Policy & Invoice Value
    useEffect(() => {
        if (!formData.invoiceValue || !formData.policyId) return;

        const policy = Array.isArray(policies) ? policies.find(p => p.id === formData.policyId) : null;
        if (!policy) return;

        const val = parseFloat(formData.invoiceValue);
        if (isNaN(val)) return;

        let calculatedSum = val;
        const basis = formData.valuationBasis;
        if (basis === "CIF") {
            calculatedSum = val * 1.1; // 110%
        } else {
            calculatedSum = val;
        }

        setFormData(prev => ({
            ...prev,
            sumInsured: calculatedSum.toFixed(2)
        }));

    }, [formData.invoiceValue, formData.valuationBasis, formData.policyId, policies]);

    const activePolicy = useMemo(() => {
        return Array.isArray(policies) ? policies.find(p => p.id === formData.policyId) : undefined;
    }, [formData.policyId, policies]);

    const activeInsurer = useMemo(() => {
        return Array.isArray(insurers) ? insurers.find(i => i.id === selectedInsurerId) : undefined;
    }, [selectedInsurerId, insurers]);

    // Live billing calculator for side panel preview
    const liveEstimate = useMemo(() => {
        const val = parseFloat(formData.invoiceValue);
        if (isNaN(val) || val <= 0) return null;

        let calculatedSum = val;
        if (formData.valuationBasis === "CIF") {
            calculatedSum = val * 1.1;
        }

        let rate = 1.5; // default Sea premium rate
        if (activePolicy && typeof activePolicy.rate === "number") {
            rate = activePolicy.rate;
        } else {
            const mode = formData.transportMode.toLowerCase();
            if (mode === "sea") rate = 1.5;
            else if (mode === "air") rate = 2.2;
            else if (mode === "road") rate = 1.8;
            else if (mode === "rail") rate = 1.6;
            else if (mode === "multimodal") rate = 2.0;
        }

        let basePremium = (calculatedSum * rate) / 100;
        if (activePolicy && typeof activePolicy.minPremium === "number" && basePremium < activePolicy.minPremium) {
            basePremium = activePolicy.minPremium;
        }

        const vatRate = activePolicy && typeof activePolicy.vat === "number" ? activePolicy.vat : 18;
        const vat = (basePremium * vatRate) / 100;
        const stampDuty = 2000; // Flat stamp duty/fee
        const regulatoryLevy = basePremium * 0.005; // 0.5%
        const total = basePremium + vat + stampDuty + regulatoryLevy;

        return {
            sumInsured: calculatedSum,
            rate,
            basePremium,
            vat,
            stampDuty,
            regulatoryLevy,
            total
        };
    }, [formData.invoiceValue, formData.valuationBasis, formData.transportMode, activePolicy]);

    const filteredOriginPorts = useMemo(() => {
        if (!formData.originCountry || !Array.isArray(ports)) return [];
        const isKenya = formData.originCountry.toLowerCase().includes("kenya");
        const code = isKenya ? "KE" : "TZ";
        return ports.filter(p => p.country === code);
    }, [ports, formData.originCountry]);

    const filteredDestPorts = useMemo(() => {
        if (!formData.destinationCountry || !Array.isArray(ports)) return [];
        const isKenya = formData.destinationCountry.toLowerCase().includes("kenya");
        const code = isKenya ? "KE" : "TZ";
        return ports.filter(p => p.country === code);
    }, [ports, formData.destinationCountry]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;

        if (name === "policyId") {
            const policy = Array.isArray(policies) ? policies.find(p => p.id === value) : null;
            if (policy) {
                setFormData(prev => ({
                    ...prev,
                    policyId: value,
                    valuationBasis: policy.valuationBasis || "Invoice"
                }));
                return;
            }
        }

        if (name === "originCountry") {
            setFormData(prev => ({
                ...prev,
                originCountry: value,
                originPort: ""
            }));
            return;
        }

        if (name === "destinationCountry") {
            setFormData(prev => ({
                ...prev,
                destinationCountry: value,
                destinationPort: ""
            }));
            return;
        }

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
        }));
    };

    const handleExtracted = (data: ExtractedData) => {
        const updatedFields: string[] = [];
        const newFormData = { ...formData };

        if (data.incoterm) {
            newFormData.incoterm = data.incoterm;
            updatedFields.push("incoterm");
        }
        if (data.cargoDescription) {
            newFormData.cargoDescription = data.cargoDescription;
            updatedFields.push("cargoDescription");
        }
        if (data.cargoNature) {
            newFormData.cargoNature = data.cargoNature;
            updatedFields.push("cargoNature");
        }
        if (data.packagingMethod) {
            newFormData.packagingMethod = data.packagingMethod;
            updatedFields.push("packagingMethod");
        }
        if (data.totalWeight) {
            newFormData.totalWeight = data.totalWeight;
            updatedFields.push("totalWeight");
        }
        if (data.weightUnit) {
            newFormData.weightUnit = data.weightUnit;
            updatedFields.push("weightUnit");
        }
        if (data.originCountry) {
            newFormData.originCountry = data.originCountry;
            updatedFields.push("originCountry");
        }
        if (data.originPort) {
            newFormData.originPort = data.originPort;
            updatedFields.push("originPort");
        }
        if (data.destinationCountry) {
            newFormData.destinationCountry = data.destinationCountry;
            updatedFields.push("destinationCountry");
        }
        if (data.destinationPort) {
            newFormData.destinationPort = data.destinationPort;
            updatedFields.push("destinationPort");
        }
        if (data.transportMode) {
            newFormData.transportMode = data.transportMode;
            updatedFields.push("transportMode");
        }
        if (data.dispatchDate) {
            newFormData.dispatchDate = data.dispatchDate;
            updatedFields.push("dispatchDate");
        }
        if (data.vesselName) {
            newFormData.vesselName = data.vesselName;
            updatedFields.push("vesselName");
        }
        if (data.carrierName) {
            newFormData.carrierName = data.carrierName;
            updatedFields.push("carrierName");
        }
        if (data.invoiceValue) {
            newFormData.invoiceValue = data.invoiceValue;
            updatedFields.push("invoiceValue");
        }
        if (data.currency) {
            newFormData.currency = data.currency;
            updatedFields.push("currency");
        }

        setFormData(newFormData);
        setAiPrefilledFields(updatedFields);
        toast.success("Document data applied!", {
            description: `Auto-filled ${updatedFields.length} fields. Please review them.`,
            duration: 4000,
        });

        setCurrentStep(1);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSkipUpload = () => {
        setCurrentStep(1);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const nextStep = () => {
        if (validateCurrentStep()) {
            setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    const prevStep = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 0));
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const validateCurrentStep = () => {
        switch (currentStep) {
            case 0: // Upload Document
                return true;

            case 1: // Insurable Interest
                const capacityValid = formData.proposerCapacity !== "" &&
                    (formData.proposerCapacity !== "Other" || formData.proposerCapacityOther !== "");
                const incotermValid = formData.incoterm !== "" &&
                    (formData.incoterm !== "Other" || formData.incotermOther !== "");
                return capacityValid && incotermValid;

            case 2: // Cargo Details
                return formData.cargoNature !== "" &&
                    formData.packagingMethod !== "" &&
                    (formData.packagingMethod !== "Other" || formData.packagingMethodOther !== "") &&
                    formData.totalWeight !== "" &&
                    formData.cargoDescription !== "";

            case 3: // Voyage Details
                return formData.originCountry !== "" &&
                    formData.originPort !== "" &&
                    formData.destinationCountry !== "" &&
                    formData.destinationPort !== "" &&
                    formData.transportMode !== "" &&
                    formData.dispatchDate !== "" &&
                    (!formData.transShipment || formData.transShipmentNote !== "");

            case 4: // Conveyance Details
                return true;

            case 5: // Insurance & Value
                return formData.invoiceValue !== "" &&
                    formData.valuationBasis !== "" &&
                    (formData.valuationBasis !== "Other" || formData.valuationBasisOther !== "") &&
                    formData.sumInsured !== "" &&
                    selectedInsurerId !== "" &&
                    formData.policyId !== "";

            case 6: // Additional Info
                return (!formData.storageRequired || (formData.storageLocation !== "" && formData.storageDuration !== "")) &&
                    (!formData.claimsHistory || formData.claimsDetails !== "");

            case 7: // Declaration
                return formData.proposerName !== "" && formData.acceptTerms;

            default:
                return true;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (currentStep !== STEPS.length - 1) return;

        setLoading(true);

        try {
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    insurerCompanyId: selectedInsurerId,
                    totalWeight: `${formData.totalWeight} ${formData.weightUnit}`,
                    invoiceValue: parseFloat(formData.invoiceValue),
                    sumInsured: parseFloat(formData.sumInsured),
                }),
            });

            if (res.ok) {
                const result = await res.json();
                toast.success("Order Created Successfully!", {
                    description: result.invoice
                        ? `Invoice has been generated. Total: TZS ${result.invoice.amount?.toLocaleString() || '0'}`
                        : "Your order has been submitted for processing.",
                    duration: 5000,
                });

                setTimeout(() => {
                    router.push("/dashboard/orders");
                }, 1500);
            } else {
                let errMsg = "An unexpected error occurred. Please try again.";
                try {
                    const error = await res.json();
                    errMsg = error.error || error.message || errMsg;
                } catch (e) {
                    try {
                        const errText = await res.text();
                        errMsg = errText.substring(0, 100) || res.statusText || errMsg;
                    } catch (_) {}
                }
                toast.error("Failed to Create Order", {
                    description: errMsg,
                    duration: 4000,
                });
            }
        } catch (error) {
            console.error("Create order error:", error);
            toast.error("Failed to Create Order", {
                description: "An unexpected error occurred. Please try again.",
                duration: 4000,
            });
        } finally {
            setLoading(false);
        }
    };

    if (status === "loading") {
        return (
            <div className="flex items-center justify-center min-h-[80vh] bg-transparent">
                <div className="text-center">
                    <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="absolute inset-0 border-3 border-slate-100 rounded-full"></div>
                        <div className="absolute inset-0 border-3 border-brand-green border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Loading Form Engine...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50 relative overflow-hidden font-sans pb-12">
            {/* Background glowing blurred design layers */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-green/3 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-brand-blue/3 rounded-full blur-3xl pointer-events-none" />

            {/* Header with Glassmorphism */}
            <div className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-30 shadow-sm transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 min-w-0">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-100 active:scale-95 transition-all flex-shrink-0 border border-slate-200/80 bg-white cursor-pointer shadow-sm"
                            >
                                <ArrowLeft className="w-4 h-4 text-slate-700" strokeWidth={2.5} />
                            </button>
                            <div className="min-w-0">
                                <h1 className="text-lg font-bold text-slate-900 tracking-tight truncate">
                                    Insurance Proposal Form
                                </h1>
                                <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 font-medium">
                                    <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
                                    Step {currentStep + 1} of {STEPS.length} &bull; {STEPS[currentStep].title}
                                </p>
                            </div>
                        </div>
                        {/* Progress indicator badge */}
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200/80 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 shadow-sm">
                                <span>Completion:</span>
                                <span className="text-brand-green font-extrabold">{Math.round(((currentStep + 1) / STEPS.length) * 100)}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Layout - Stepper, Form, Live Estimate Sidebar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Left Stepper Column (3 cols) */}
                    <div className="lg:col-span-3 space-y-4">
                        {/* Desktop Progress Stepper */}
                        <div className="hidden lg:block bg-white border border-slate-200/80 shadow-md rounded-2xl p-5 sticky top-24">
                            <h3 className="text-xs font-extrabold tracking-wider text-slate-400 uppercase mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                                <span>Sections Checklist</span>
                                <span className="text-brand-green font-bold">{currentStep + 1}/{STEPS.length}</span>
                            </h3>
                            <div className="space-y-1.5">
                                {STEPS.map((step, index) => {
                                    const isCompleted = index < currentStep;
                                    const isCurrent = index === currentStep;
                                    const StepIcon = step.icon;

                                    return (
                                        <div key={index} className="relative">
                                            <div className={cn(
                                                "flex items-center gap-3 p-3 rounded-xl transition-all duration-200 border",
                                                isCurrent 
                                                    ? "bg-brand-green/5 shadow-inner border-brand-green/20 scale-[1.01]" 
                                                    : "hover:bg-slate-50/50 border-transparent"
                                            )}>
                                                <div className={cn(
                                                    "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 border",
                                                    isCompleted
                                                        ? "bg-brand-green border-brand-green text-white shadow-sm shadow-emerald-50"
                                                        : isCurrent
                                                            ? "bg-brand-green text-white shadow-md shadow-brand-green/25 border-brand-green"
                                                            : "bg-slate-100 border-slate-200 text-slate-400"
                                                )}>
                                                    {isCompleted ? (
                                                        <Check className="w-4 h-4 stroke-[3]" />
                                                    ) : (
                                                        <StepIcon className="w-4 h-4" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className={cn(
                                                        "text-[10px] font-bold tracking-wider uppercase leading-none",
                                                        isCurrent ? "text-brand-green" : isCompleted ? "text-slate-500" : "text-slate-400"
                                                    )}>
                                                        Step 0{index + 1}
                                                    </p>
                                                    <p className={cn(
                                                        "text-xs font-bold truncate mt-1",
                                                        isCurrent ? "text-slate-900 font-extrabold" : isCompleted ? "text-slate-650" : "text-slate-400"
                                                    )}>
                                                        {step.title}
                                                    </p>
                                                </div>
                                            </div>
                                            {index < STEPS.length - 1 && (
                                                <div className="ml-[18px] h-3.5 w-0.5 my-0.5 bg-slate-200 rounded-full" />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Mobile Stepper Card */}
                        <div className="lg:hidden bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-green">
                                    Step {currentStep + 1} of {STEPS.length}
                                </span>
                                <span className="text-xs font-bold text-slate-800">
                                    {STEPS[currentStep].title}
                                </span>
                            </div>
                            <div className="h-1.5 bg-slate-105 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-brand-green transition-all duration-300 ease-out shadow-sm shadow-brand-green/20"
                                    style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
                                />
                            </div>
                            <p className="text-xs text-slate-500 mt-2 font-medium">{STEPS[currentStep].description}</p>
                        </div>
                    </div>

                    {/* Middle Form Column (6 cols) */}
                    <div className="lg:col-span-6 min-w-0 w-full">
                        <div className="bg-white border border-slate-200/80 rounded-3xl shadow-xl shadow-slate-100/40 p-6 sm:p-8 lg:p-10 transition-all duration-500">
                            <form onSubmit={handleSubmit}>
                                
                                {/* Step 0: Document Upload */}
                                {currentStep === 0 && (
                                    <DocumentUploadStep
                                        onExtracted={handleExtracted}
                                        onSkip={handleSkipUpload}
                                    />
                                )}

                                {/* Step 1: Insurable Interest */}
                                {currentStep === 1 && (
                                    <div className="space-y-8">
                                        <div className="border-b border-slate-100 pb-5">
                                            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                                                Insurable Interest
                                             </h2>
                                             <p className="text-sm font-medium text-slate-500 mt-1.5">
                                                 Specify your relationship to the passenger/traveler to establish insurable capacity.
                                             </p>
                                         </div>

                                         <div className="space-y-6">
                                             {/* Capacity of Proposer */}
                                             <div className="space-y-3">
                                                 <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                     Capacity of Proposer <span className="text-rose-500">*</span>
                                                 </label>
                                                 <div className="relative">
                                                     <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                     <select
                                                         name="proposerCapacity"
                                                         value={formData.proposerCapacity}
                                                         onChange={(e) => {
                                                             const val = e.target.value;
                                                             setFormData(prev => ({
                                                                 ...prev,
                                                                 proposerCapacity: val,
                                                                 proposerCapacityOther: val !== "Other" ? "" : prev.proposerCapacityOther
                                                             }));
                                                         }}
                                                         required
                                                         className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                     >
                                                         <option value="">Select Capacity</option>
                                                         {PROPOSER_CAPACITY.map((cap) => (
                                                             <option key={cap.name} value={cap.name}>
                                                                 {cap.name} ({cap.desc})
                                                             </option>
                                                         ))}
                                                     </select>
                                                 </div>
                                                 {formData.proposerCapacity === "Other" && (
                                                     <input
                                                         type="text"
                                                         name="proposerCapacityOther"
                                                         value={formData.proposerCapacityOther}
                                                         onChange={handleChange}
                                                         placeholder="Specify proposer capacity details"
                                                         className="mt-3 w-full px-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold placeholder-slate-450 text-sm shadow-inner"
                                                     />
                                                 )}
                                             </div>

                                             {/* Basis of Travel (Ticket Type) */}
                                             <HighlightedIfAi filled={aiPrefilledFields.includes("incoterm")}>
                                                 <div className="space-y-3">
                                                     <div className="flex items-center justify-between">
                                                         <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                              Basis of Travel (Ticket Type) <span className="text-rose-500">*</span>
                                                         </label>
                                                         {aiPrefilledFields.includes("incoterm") && <AiFilledBadge />}
                                                     </div>
                                                     <div className="relative">
                                                         <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                         <select
                                                             name="incoterm"
                                                             value={formData.incoterm}
                                                             onChange={(e) => {
                                                                 const val = e.target.value;
                                                                 setFormData(prev => ({
                                                                     ...prev,
                                                                     incoterm: val,
                                                                     incotermOther: val !== "Other" ? "" : prev.incotermOther
                                                                 }));
                                                             }}
                                                             required
                                                             className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                         >
                                                             <option value="">Select Ticket Type</option>
                                                             {INCOTERMS.map((term) => (
                                                                 <option key={term.name} value={term.name}>
                                                                     {term.name} - {term.desc}
                                                                 </option>
                                                             ))}
                                                         </select>
                                                     </div>
                                                     {formData.incoterm === "Other" && (
                                                         <input
                                                             type="text"
                                                             name="incotermOther"
                                                             value={formData.incotermOther}
                                                             onChange={handleChange}
                                                             placeholder="Specify travel details"
                                                             className="mt-3 w-full px-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold placeholder-slate-400 text-sm shadow-inner"
                                                         />
                                                     )}
                                                 </div>
                                             </HighlightedIfAi>
                                         </div>

                                         {/* Navigation */}
                                         <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                                             <button
                                                 type="button"
                                                 onClick={prevStep}
                                                 className="px-5 py-3 bg-slate-100 hover:bg-slate-200 hover:text-slate-800 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                             >
                                                 <ArrowLeft className="w-4 h-4" />
                                                 Back
                                             </button>
                                             <button
                                                 type="button"
                                                 onClick={nextStep}
                                                 disabled={!validateCurrentStep()}
                                                 className="px-6 py-3 bg-brand-green text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-emerald-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-brand-green flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                                             >
                                                 Continue
                                                 <ChevronRight className="w-4 h-4" />
                                             </button>
                                         </div>
                                     </div>
                                 )}

                                {/* Step 2: Passenger Details */}
                                {currentStep === 2 && (
                                    <div className="space-y-8">
                                        <div className="border-b border-slate-100 pb-5">
                                            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                                                Passenger & Journey Details
                                            </h2>
                                            <p className="text-sm font-medium text-slate-500 mt-1.5">
                                                Provide specific details regarding the passenger travel purpose, baggage type, and journey description.
                                            </p>
                                        </div>

                                        <div className="space-y-6">
                                            {/* Nature of Cargo */}
                                            <HighlightedIfAi filled={aiPrefilledFields.includes("cargoNature")}>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                            Purpose of Travel <span className="text-rose-500">*</span>
                                                        </label>
                                                        {aiPrefilledFields.includes("cargoNature") && <AiFilledBadge />}
                                                    </div>
                                                    <div className="relative">
                                                        <Box className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                        <select
                                                            name="cargoNature"
                                                            value={formData.cargoNature}
                                                            onChange={handleChange}
                                                            required
                                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                        >
                                                            <option value="">Select Travel Purpose</option>
                                                            {CARGO_NATURE_OPTIONS.map((nature) => (
                                                                 <option key={nature.name} value={nature.name}>
                                                                     {nature.name} - {nature.desc}
                                                                 </option>
                                                             ))}
                                                         </select>
                                                     </div>
                                                 </div>
                                             </HighlightedIfAi>

                                             {/* Baggage Type */}
                                             <HighlightedIfAi filled={aiPrefilledFields.includes("packagingMethod")}>
                                                 <div className="space-y-3">
                                                     <div className="flex items-center justify-between">
                                                         <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                              Baggage Type <span className="text-rose-500">*</span>
                                                         </label>
                                                         {aiPrefilledFields.includes("packagingMethod") && <AiFilledBadge />}
                                                     </div>
                                                     <div className="relative">
                                                         <Warehouse className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                         <select
                                                             name="packagingMethod"
                                                             value={formData.packagingMethod}
                                                             onChange={(e) => {
                                                                 const val = e.target.value;
                                                                 setFormData(prev => ({
                                                                     ...prev,
                                                                     packagingMethod: val,
                                                                     packagingMethodOther: val !== "Other" ? "" : prev.packagingMethodOther
                                                                 }));
                                                             }}
                                                             required
                                                             className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                         >
                                                             <option value="">Select Baggage Type</option>
                                                             {PACKAGING_METHODS.map((method) => (
                                                                 <option key={method.name} value={method.name}>
                                                                     {method.name} - {method.desc}
                                                                 </option>
                                                             ))}
                                                         </select>
                                                     </div>
                                                     {formData.packagingMethod === "Other" && (
                                                         <input
                                                             type="text"
                                                             name="packagingMethodOther"
                                                             value={formData.packagingMethodOther}
                                                             onChange={handleChange}
                                                             placeholder="Specify baggage details"
                                                             className="mt-3 w-full px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold placeholder-slate-400 text-sm shadow-inner"
                                                         />
                                                     )}
                                                 </div>
                                             </HighlightedIfAi>

                                             {/* Total Weight & Quantity */}
                                             <HighlightedIfAi filled={aiPrefilledFields.includes("totalWeight") || aiPrefilledFields.includes("weightUnit")}>
                                                 <div className="space-y-3">
                                                     <div className="flex items-center justify-between">
                                                         <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                             Total Baggage Weight <span className="text-rose-500">*</span>
                                                         </label>
                                                         {(aiPrefilledFields.includes("totalWeight") || aiPrefilledFields.includes("weightUnit")) && <AiFilledBadge />}
                                                     </div>
                                                     <div className="flex gap-2">
                                                         <div className="flex-1">
                                                             <input
                                                                 type="number"
                                                                 name="totalWeight"
                                                                 value={formData.totalWeight}
                                                                 onChange={handleChange}
                                                                 required
                                                                 placeholder="0.00"
                                                                 className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold placeholder-slate-400 text-sm shadow-inner"
                                                             />
                                                         </div>
                                                         <div className="w-28">
                                                             <select
                                                                 name="weightUnit"
                                                                 value={formData.weightUnit}
                                                                 onChange={handleChange}
                                                                 className="w-full px-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                             >
                                                                 <option value="KG">KG</option>
                                                                 <option value="TONS">TONS</option>
                                                             </select>
                                                         </div>
                                                     </div>
                                                 </div>
                                             </HighlightedIfAi>

                                             {/* Detailed Description */}
                                             <HighlightedIfAi filled={aiPrefilledFields.includes("cargoDescription")}>
                                                 <div className="space-y-3">
                                                     <div className="flex items-center justify-between">
                                                         <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                             Detailed Passenger & Journey Description <span className="text-rose-500">*</span>
                                                         </label>
                                                         {aiPrefilledFields.includes("cargoDescription") && <AiFilledBadge />}
                                                     </div>
                                                     <textarea
                                                         name="cargoDescription"
                                                         value={formData.cargoDescription}
                                                         onChange={handleChange}
                                                         rows={4}
                                                         required
                                                         placeholder="Provide traveler details, seat number, and transit details (e.g. John Doe, Seat 12, Dar es Salaam to Zanzibar Ferry, luggage bag)"
                                                         className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold placeholder-slate-400 text-sm shadow-inner resize-none leading-relaxed"
                                                     />
                                                 </div>
                                             </HighlightedIfAi>
                                         </div>

                                         {/* Navigation */}
                                         <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                                             <button
                                                 type="button"
                                                 onClick={prevStep}
                                                 className="px-5 py-3 bg-slate-100 hover:bg-slate-200 hover:text-slate-800 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                             >
                                                 <ArrowLeft className="w-4 h-4" />
                                                 Back
                                             </button>
                                             <button
                                                 type="button"
                                                 onClick={nextStep}
                                                 disabled={!validateCurrentStep()}
                                                 className="px-6 py-3 bg-brand-green text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-emerald-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-brand-green flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                                             >
                                                 Continue
                                                 <ChevronRight className="w-4 h-4" />
                                             </button>
                                         </div>
                                     </div>
                                 )}

                                {/* Step 3: Voyage Details */}
                                {currentStep === 3 && (
                                    <div className="space-y-8">
                                        <div className="border-b border-slate-100 pb-5">
                                            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                                                Voyage Details
                                            </h2>
                                            <p className="text-sm font-medium text-slate-500 mt-1.5">
                                                Shipping route, conveyance mode, and transport timeframes.
                                            </p>
                                        </div>

                                        <div className="space-y-6">
                                            {/* Origin country/port */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <HighlightedIfAi filled={aiPrefilledFields.includes("originCountry")}>
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                                Country of Origin <span className="text-rose-500">*</span>
                                                            </label>
                                                            {aiPrefilledFields.includes("originCountry") && <AiFilledBadge />}
                                                        </div>
                                                        <select
                                                            name="originCountry"
                                                            value={formData.originCountry}
                                                            onChange={handleChange}
                                                            required
                                                            className="w-full px-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                        >
                                                            <option value="" className="text-slate-400">Select Country</option>
                                                            {countries.map((c) => (
                                                                <option key={c.id} value={c.name}>
                                                                    {c.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </HighlightedIfAi>

                                                <HighlightedIfAi filled={aiPrefilledFields.includes("originPort")}>
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                                Departure Terminal / Port <span className="text-rose-500">*</span>
                                                            </label>
                                                            {aiPrefilledFields.includes("originPort") && <AiFilledBadge />}
                                                        </div>
                                                        <div className="relative">
                                                            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                            <select
                                                                name="originPort"
                                                                value={formData.originPort}
                                                                onChange={handleChange}
                                                                required
                                                                disabled={!formData.originCountry}
                                                                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed shadow-sm"
                                                            >
                                                                <option value="" className="text-slate-400">Select Port</option>
                                                                {filteredOriginPorts.map((p) => (
                                                                    <option key={p.id} value={p.name}>
                                                                        {p.name} ({p.code})
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>
                                                </HighlightedIfAi>
                                            </div>

                                            {/* Destination country/port */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <HighlightedIfAi filled={aiPrefilledFields.includes("destinationCountry")}>
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                                Country of Destination <span className="text-rose-500">*</span>
                                                            </label>
                                                            {aiPrefilledFields.includes("destinationCountry") && <AiFilledBadge />}
                                                        </div>
                                                        <select
                                                            name="destinationCountry"
                                                            value={formData.destinationCountry}
                                                            onChange={handleChange}
                                                            required
                                                            className="w-full px-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                        >
                                                            <option value="" className="text-slate-400">Select Country</option>
                                                            {countries.map((c) => (
                                                                <option key={c.id} value={c.name}>
                                                                    {c.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </HighlightedIfAi>

                                                <HighlightedIfAi filled={aiPrefilledFields.includes("destinationPort")}>
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                                Port of Destination <span className="text-rose-500">*</span>
                                                            </label>
                                                            {aiPrefilledFields.includes("destinationPort") && <AiFilledBadge />}
                                                        </div>
                                                        <div className="relative">
                                                            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                            <select
                                                                name="destinationPort"
                                                                value={formData.destinationPort}
                                                                onChange={handleChange}
                                                                required
                                                                disabled={!formData.destinationCountry}
                                                                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed shadow-sm"
                                                            >
                                                                <option value="" className="text-slate-400">Select Port</option>
                                                                {filteredDestPorts.map((p) => (
                                                                    <option key={p.id} value={p.name}>
                                                                        {p.name} ({p.code})
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>
                                                </HighlightedIfAi>
                                            </div>

                                            {/* Mode of Transport */}
                                            <HighlightedIfAi filled={aiPrefilledFields.includes("transportMode")}>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                            Mode of Transport <span className="text-rose-500">*</span>
                                                        </label>
                                                        {aiPrefilledFields.includes("transportMode") && <AiFilledBadge />}
                                                    </div>
                                                    <div className="relative">
                                                        <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                        <select
                                                            name="transportMode"
                                                            value={formData.transportMode}
                                                            onChange={handleChange}
                                                            required
                                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                        >
                                                            <option value="">Select Transport Mode</option>
                                                            {TRANSPORT_MODES.map((mode) => (
                                                                <option key={mode} value={mode}>
                                                                    {mode}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                            </HighlightedIfAi>

                                            {/* Expected Dispatch Date */}
                                            <HighlightedIfAi filled={aiPrefilledFields.includes("dispatchDate")}>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                            Travel Date <span className="text-rose-500">*</span>
                                                        </label>
                                                        {aiPrefilledFields.includes("dispatchDate") && <AiFilledBadge />}
                                                    </div>
                                                    <div className="relative">
                                                        <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450 pointer-events-none" />
                                                        <input
                                                            type="date"
                                                            name="dispatchDate"
                                                            value={formData.dispatchDate}
                                                            onChange={handleChange}
                                                            required
                                                            className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm shadow-inner"
                                                        />
                                                    </div>
                                                </div>
                                            </HighlightedIfAi>

                                            {/* Transshipment involved */}
                                            <div className="pt-2">
                                                <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-4 sm:p-5">
                                                    <div className="flex items-start gap-3.5">
                                                        <input
                                                            type="checkbox"
                                                            id="transShipment"
                                                            name="transShipment"
                                                            checked={formData.transShipment}
                                                            onChange={(e) => setFormData(prev => ({
                                                                ...prev,
                                                                transShipment: e.target.checked,
                                                                transShipmentNote: e.target.checked ? prev.transShipmentNote : ""
                                                            }))}
                                                            className="mt-1 w-4.5 h-4.5 text-brand-green border-slate-300 rounded focus:ring-brand-green cursor-pointer"
                                                        />
                                                        <label htmlFor="transShipment" className="flex-1 text-xs sm:text-sm text-slate-700 cursor-pointer font-bold leading-snug">
                                                            Is Layover / Stopover Involved?
                                                            <p className="text-[10px] text-slate-450 font-medium mt-0.5">Check if the trip involves changing vehicles, layovers, or stopovers during transit.</p>
                                                        </label>
                                                    </div>
                                                </div>

                                                {formData.transShipment && (
                                                    <div className="mt-4 animate-in fade-in duration-250">
                                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                                                            Stopover Details <span className="text-rose-500">*</span>
                                                        </label>
                                                        <textarea
                                                            name="transShipmentNote"
                                                            value={formData.transShipmentNote}
                                                            onChange={handleChange}
                                                            rows={2}
                                                            required
                                                            placeholder="Describe layover hubs, terminals, or routing deviations..."
                                                            className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold placeholder-slate-400 text-sm shadow-inner resize-none leading-relaxed"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Navigation */}
                                        <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={prevStep}
                                                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 hover:text-slate-800 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Back
                                            </button>
                                            <button
                                                type="button"
                                                onClick={nextStep}
                                                disabled={!validateCurrentStep()}
                                                className="px-6 py-3 bg-brand-green text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-emerald-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-brand-green flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                                            >
                                                Continue
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Step 4: Conveyance Details */}
                                {currentStep === 4 && (
                                    <div className="space-y-8">
                                        <div className="border-b border-slate-100 pb-5">
                                            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                                                Conveyance Details
                                            </h2>
                                            <p className="text-sm font-medium text-slate-500 mt-1.5">
                                                Specify vessel names or carrier identifiers for customs clearance (optional).
                                            </p>
                                        </div>

                                        <div className="space-y-6">
                                            <HighlightedIfAi filled={aiPrefilledFields.includes("vesselName")}>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                            Vessel Name
                                                        </label>
                                                        {aiPrefilledFields.includes("vesselName") && <AiFilledBadge />}
                                                    </div>
                                                    <div className="relative">
                                                        <Ship className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                        <input
                                                            type="text"
                                                            name="vesselName"
                                                            value={formData.vesselName}
                                                            onChange={handleChange}
                                                            placeholder="e.g. MV Ever Given"
                                                            className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm shadow-sm"
                                                        />
                                                    </div>
                                                </div>
                                            </HighlightedIfAi>

                                            <HighlightedIfAi filled={aiPrefilledFields.includes("carrierName")}>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                            Carrier / Shipping Line Name
                                                        </label>
                                                        {aiPrefilledFields.includes("carrierName") && <AiFilledBadge />}
                                                    </div>
                                                    <div className="relative">
                                                        <Package className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                        <input
                                                            type="text"
                                                            name="carrierName"
                                                            value={formData.carrierName}
                                                            onChange={handleChange}
                                                            placeholder="e.g. Maersk, MSC, Ocean Network Express"
                                                            className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm shadow-sm"
                                                        />
                                                    </div>
                                                </div>
                                            </HighlightedIfAi>
                                        </div>

                                        {/* Navigation */}
                                        <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={prevStep}
                                                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 hover:text-slate-800 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Back
                                            </button>
                                            <button
                                                type="button"
                                                onClick={nextStep}
                                                className="px-6 py-3 bg-brand-green text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-emerald-600 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                                            >
                                                Continue
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Step 5: Insurance Cover & Valuation */}
                                {currentStep === 5 && (
                                    <div className="space-y-8">
                                        <div className="border-b border-slate-100 pb-5">
                                            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                                                Insurance & Valuation
                                            </h2>
                                            <p className="text-sm font-medium text-slate-500 mt-1.5">
                                                Select active insurers, policies, and specify shipment valuations.
                                            </p>
                                        </div>

                                        <div className="space-y-6">
                                            {/* Insurer Selection */}
                                            <div className="space-y-3">
                                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                    Select Insurer Company <span className="text-rose-500">*</span>
                                                </label>
                                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                    {insurers.map((insurer) => {
                                                        const active = selectedInsurerId === insurer.id;
                                                        return (
                                                            <button
                                                                key={insurer.id}
                                                                type="button"
                                                                onClick={() => {
                                                                    setFormData(prev => ({ ...prev, policyId: "" })); // reset policy
                                                                    setSelectedInsurerId(insurer.id);
                                                                }}
                                                                className={cn(
                                                                    "relative p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-3 text-center cursor-pointer bg-slate-50/50 border-slate-200 hover:bg-white hover:border-slate-300 hover:shadow-sm",
                                                                    active && "border-brand-blue bg-blue-50/5 text-brand-blue ring-1 ring-brand-blue/10 shadow-sm"
                                                                )}
                                                            >
                                                                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-250 flex items-center justify-center font-bold text-slate-500 overflow-hidden shadow-inner flex-shrink-0">
                                                                    {insurer.logoUrl ? (
                                                                        <img src={insurer.logoUrl} alt={insurer.fullName} className="w-full h-full object-cover" />
                                                                    ) : (
                                                                        insurer.fullName?.substring(0, 2).toUpperCase()
                                                                    )}
                                                                </div>
                                                                <span className={cn(
                                                                    "text-xs font-bold leading-tight line-clamp-2",
                                                                    active ? "text-brand-blue" : "text-slate-800"
                                                                )}>
                                                                    {insurer.fullName || "Insurer"}
                                                                </span>
                                                                {active && (
                                                                    <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-brand-blue shadow-[0_0_8px_rgba(30,135,209,0.6)]" />
                                                                )}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* Policy Selection */}
                                            {selectedInsurerId && (
                                                <div className="space-y-3 animate-in fade-in duration-250">
                                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                        Select Insurance Policy <span className="text-rose-500">*</span>
                                                    </label>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                                        {policies.filter(p => p.insurer?.id === selectedInsurerId).map((policy) => {
                                                            const active = formData.policyId === policy.id;
                                                            return (
                                                                <button
                                                                    key={policy.id}
                                                                    type="button"
                                                                    onClick={() => setFormData(prev => ({
                                                                        ...prev,
                                                                        policyId: policy.id,
                                                                        coverType: policy.clauseType,
                                                                        valuationBasis: policy.valuationBasis || prev.valuationBasis
                                                                    }))}
                                                                    className={cn(
                                                                        "relative p-4 rounded-2xl border transition-all duration-300 text-left cursor-pointer bg-slate-50/60 border-slate-200 hover:bg-white hover:border-slate-300 hover:shadow-md flex flex-col justify-between min-h-[110px]",
                                                                        active && "border-brand-green bg-brand-green/5 ring-1 ring-brand-green/10"
                                                                    )}
                                                                >
                                                                    <div className="flex items-start gap-3 mb-2">
                                                                        <div className={cn(
                                                                            "w-8.5 h-8.5 rounded-lg flex items-center justify-center flex-shrink-0 border",
                                                                            active 
                                                                                ? "bg-brand-green border-brand-green text-white shadow-sm"
                                                                                : "bg-slate-100 border-slate-200 text-slate-500"
                                                                        )}>
                                                                            <Shield className="w-4 h-4" />
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                            <h4 className={cn(
                                                                                "text-xs font-bold leading-snug",
                                                                                active ? "text-brand-green font-extrabold" : "text-slate-900"
                                                                            )}>
                                                                                {policy.name}
                                                                            </h4>
                                                                            <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded mt-1">
                                                                                {policy.clauseType}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold border-t border-slate-100 pt-2 mt-2">
                                                                        <span>Premium Rate:</span>
                                                                        <span className="text-slate-700">{policy.rate}%</span>
                                                                    </div>
                                                                    {active && (
                                                                        <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-brand-green" />
                                                                    )}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Value inputs */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-5">
                                                <HighlightedIfAi filled={aiPrefilledFields.includes("invoiceValue") || aiPrefilledFields.includes("currency")}>
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                                Ticket Value / Fare <span className="text-rose-500">*</span>
                                                            </label>
                                                            {(aiPrefilledFields.includes("invoiceValue") || aiPrefilledFields.includes("currency")) && <AiFilledBadge />}
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <div className="flex-1 relative">
                                                                <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                                <input
                                                                    type="number"
                                                                    name="invoiceValue"
                                                                    value={formData.invoiceValue}
                                                                    onChange={handleChange}
                                                                    required
                                                                    placeholder="0.00"
                                                                    className="w-full pl-9 pr-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm shadow-inner"
                                                                />
                                                            </div>
                                                            <div className="w-24">
                                                                <select
                                                                    name="currency"
                                                                    value={formData.currency}
                                                                    onChange={handleChange}
                                                                    className="w-full px-3 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                                >
                                                                    <option value="TZS">TZS</option>
                                                                    <option value="USD">USD</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </HighlightedIfAi>

                                                <div className="space-y-3">
                                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                        Valuation Basis <span className="text-rose-500">*</span>
                                                    </label>
                                                    <select
                                                        name="valuationBasis"
                                                        value={formData.valuationBasis}
                                                        onChange={handleChange}
                                                        className="w-full px-4 py-3 bg-white border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm cursor-pointer shadow-sm"
                                                    >
                                                        {VALUATION_BASIS.map((basis) => (
                                                            <option key={basis.name} value={basis.name}>
                                                                {basis.name} - {basis.name === "CIF" ? "Invoice + 10%" : "Base Invoice"}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Sum Insured Result */}
                                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 flex items-center justify-between">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-brand-green shadow-sm">
                                                        <ShieldCheck className="w-4.5 h-4.5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] text-slate-450 font-bold uppercase tracking-wider leading-none">Calculated Sum Insured</p>
                                                        <p className="text-xs text-slate-500 font-medium mt-1">Automatic assessment based on premium fare basis</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-xs font-bold text-slate-550 mr-1">Tsh</span>
                                                    <span className="text-sm font-black text-slate-850">
                                                        {formData.sumInsured ? parseFloat(formData.sumInsured).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Additional Covers Info */}
                                            <div className="space-y-3">
                                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                    Additional Travel Covers Required
                                                </label>
                                                <textarea
                                                    name="additionalCovers"
                                                    value={formData.additionalCovers}
                                                    onChange={handleChange}
                                                    rows={3}
                                                    placeholder="e.g. Trip cancellation cover, heavy luggage insurance, emergency medical evacuation..."
                                                    className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm resize-none placeholder-slate-400 leading-relaxed"
                                                />
                                                <p className="text-[9px] text-slate-400 font-bold">Optional: Specify custom cover extensions.</p>
                                            </div>
                                        </div>

                                        {/* Navigation */}
                                        <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={prevStep}
                                                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 hover:text-slate-800 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Back
                                            </button>
                                            <button
                                                type="button"
                                                onClick={nextStep}
                                                disabled={!validateCurrentStep()}
                                                className="px-6 py-3 bg-brand-green text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-emerald-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-brand-green flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                                            >
                                                Continue
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Step 6: Storage Details & Claims History */}
                                {currentStep === 6 && (
                                    <div className="space-y-8">
                                        <div className="border-b border-slate-100 pb-5">
                                            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                                                Additional Risk Information
                                            </h2>
                                            <p className="text-sm font-medium text-slate-500 mt-1.5">
                                                Transit warehouse storage details and previous claims records.
                                            </p>
                                        </div>

                                        <div className="space-y-6">
                                            {/* G. Storage Details */}
                                            <div className="space-y-4">
                                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                                    Layover Details
                                                </h3>
                                                
                                                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-4 sm:p-5">
                                                    <div className="flex items-start gap-3.5">
                                                        <input
                                                            type="checkbox"
                                                            id="storageRequired"
                                                            name="storageRequired"
                                                            checked={formData.storageRequired}
                                                            onChange={(e) => setFormData(prev => ({
                                                                ...prev,
                                                                storageRequired: e.target.checked,
                                                                storageLocation: e.target.checked ? prev.storageLocation : "",
                                                                storageDuration: e.target.checked ? prev.storageDuration : ""
                                                            }))}
                                                            className="mt-1 w-4.5 h-4.5 text-brand-green border-slate-300 rounded focus:ring-brand-green cursor-pointer flex-shrink-0"
                                                        />
                                                        <label htmlFor="storageRequired" className="flex-1 text-xs sm:text-sm text-slate-700 cursor-pointer font-bold leading-normal">
                                                            Layover Before or After Transit?
                                                            <p className="text-[10px] text-slate-450 font-medium mt-0.5">Check if the traveler will undergo custom layovers or stay in facilities outside the transit journey.</p>
                                                        </label>
                                                    </div>
                                                </div>

                                                {formData.storageRequired && (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-0 sm:pl-7 animate-in fade-in duration-250">
                                                        <div className="space-y-3">
                                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                                Layover Location <span className="text-rose-500">*</span>
                                                            </label>
                                                            <div className="relative">
                                                                <Warehouse className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                                <input
                                                                    type="text"
                                                                    name="storageLocation"
                                                                    value={formData.storageLocation}
                                                                    onChange={handleChange}
                                                                    placeholder="e.g. Dar es Salaam Terminal Hotel"
                                                                    className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="space-y-3">
                                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                                Layover Duration (Days) <span className="text-rose-500">*</span>
                                                            </label>
                                                            <input
                                                                type="text"
                                                                name="storageDuration"
                                                                value={formData.storageDuration}
                                                                onChange={handleChange}
                                                                placeholder="e.g. 2 Days"
                                                                className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm"
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* H. Claims History */}
                                            <div className="pt-6 border-t border-slate-100 space-y-4">
                                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                                    Prior Claims History
                                                </h3>

                                                <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-4 sm:p-5">
                                                    <div className="flex items-start gap-3.5">
                                                        <input
                                                            type="checkbox"
                                                            id="claimsHistory"
                                                            name="claimsHistory"
                                                            checked={formData.claimsHistory}
                                                            onChange={(e) => setFormData(prev => ({
                                                                ...prev,
                                                                claimsHistory: e.target.checked,
                                                                claimsDetails: e.target.checked ? prev.claimsDetails : ""
                                                            }))}
                                                            className="mt-1 w-4.5 h-4.5 text-brand-green border-slate-300 rounded focus:ring-brand-green cursor-pointer flex-shrink-0"
                                                        />
                                                        <label htmlFor="claimsHistory" className="flex-1 text-xs sm:text-sm text-slate-700 cursor-pointer font-bold leading-normal">
                                                            Any prior marine cargo claims?
                                                            <p className="text-[10px] text-slate-405 font-medium mt-0.5">Check if you have filed any shipping or transit claims in the past 3 years.</p>
                                                        </label>
                                                    </div>
                                                </div>

                                                {formData.claimsHistory && (
                                                    <div className="pl-0 sm:pl-7 animate-in fade-in duration-250 space-y-3">
                                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                            Describe Claims Details <span className="text-rose-500">*</span>
                                                        </label>
                                                        <textarea
                                                            name="claimsDetails"
                                                            value={formData.claimsDetails}
                                                            onChange={handleChange}
                                                            rows={2}
                                                            required
                                                            placeholder="Detail past claims: Date, Insurer, Claim amount, Cause of loss..."
                                                            className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm resize-none placeholder-slate-400 leading-relaxed"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Navigation */}
                                        <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={prevStep}
                                                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 hover:text-slate-800 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Back
                                            </button>
                                            <button
                                                type="button"
                                                onClick={nextStep}
                                                disabled={!validateCurrentStep()}
                                                className="px-6 py-3 bg-brand-green text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-emerald-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-brand-green flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                                            >
                                                Continue
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Step 7: Declaration Review & Submit */}
                                {currentStep === 7 && (
                                    <div className="space-y-8">
                                        <div className="border-b border-slate-100 pb-5">
                                            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                                                Review & Submit Proposal
                                            </h2>
                                            <p className="text-sm font-medium text-slate-500 mt-1.5">
                                                Double-check the declarations and billing estimates before finalizing.
                                            </p>
                                        </div>

                                        <div className="space-y-6">
                                            {/* Summary Docket Receipt */}
                                            <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-5 relative overflow-hidden">
                                                {/* Docket header info */}
                                                <div className="flex items-start justify-between border-b border-slate-200 pb-4 mb-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-brand-green text-white rounded-xl flex items-center justify-center shadow-md shadow-brand-green/10">
                                                            <Receipt className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-sm font-bold text-slate-800">Proposal Summary Docket</h3>
                                                            <p className="text-[10px] text-slate-400 font-bold mt-0.5">NPIP DIGITAL COVER APPLICATION</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-[9px] text-slate-400 font-bold uppercase">Date Created</p>
                                                        <p className="text-xs text-slate-600 font-bold mt-0.5">{formData.declarationDate || "Today"}</p>
                                                    </div>
                                                </div>

                                                {/* Docket Grid Details */}
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                                    <div>
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Declarant Name</span>
                                                        <p className="font-extrabold text-slate-700 mt-0.5">{formData.proposerName || "Not Provided"}</p>
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Capacity / Incoterm</span>
                                                        <p className="font-extrabold text-slate-700 mt-0.5">{formData.proposerCapacity || "Owner"} ({formData.incoterm || "CIF"})</p>
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Travel & Baggage</span>
                                                        <p className="font-extrabold text-slate-700 mt-0.5">{formData.cargoNature || "General"} &bull; {formData.packagingMethod || "Luggage"}</p>
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Total Weight</span>
                                                        <p className="font-extrabold text-slate-700 mt-0.5">{formData.totalWeight ? `${formData.totalWeight} ${formData.weightUnit}` : "—"}</p>
                                                    </div>
                                                    <div className="sm:col-span-2 border-t border-slate-200/60 pt-3 mt-1">
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Transit Route</span>
                                                        <p className="font-extrabold text-slate-800 flex items-center gap-1.5">
                                                            <span>{formData.originPort || "Origin Port"} ({formData.originCountry})</span>
                                                            <span className="text-slate-400 font-medium">&rarr;</span>
                                                            <span>{formData.destinationPort || "Destination Port"} ({formData.destinationCountry})</span>
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Embedded Invoice calculations inside Docket */}
                                                {liveEstimate && (
                                                    <div className="mt-5 pt-4 border-t border-slate-200 bg-slate-100/50 -mx-5 -mb-5 px-5 py-4">
                                                        <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2.5">Application Cost Estimate</h4>
                                                        <div className="space-y-1.5 text-xs">
                                                            <div className="flex justify-between text-slate-500 font-semibold">
                                                                <span>Ticket Value / Fare:</span>
                                                                <span>Tsh {parseFloat(formData.invoiceValue).toLocaleString()}</span>
                                                            </div>
                                                            <div className="flex justify-between text-slate-500 font-semibold">
                                                                <span>Premium Rate:</span>
                                                                <span>{liveEstimate.rate}%</span>
                                                            </div>
                                                            <div className="flex justify-between text-slate-750 font-bold border-t border-dashed border-slate-200 pt-1.5 mt-1.5">
                                                                <span>Estimated Policy Premium:</span>
                                                                <span>Tsh {liveEstimate.total.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Proposer Declarant Input */}
                                            <div className="space-y-3">
                                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                    Name of Proposer / Declarant <span className="text-rose-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="proposerName"
                                                    value={formData.proposerName}
                                                    onChange={handleChange}
                                                    required
                                                    placeholder="Provide full legal name or registered company name"
                                                    className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/10 focus:border-brand-green transition-all duration-300 text-slate-900 font-semibold text-sm shadow-sm"
                                                />
                                            </div>

                                            {/* Declaration Date */}
                                            <div className="space-y-3">
                                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                    Declaration Date
                                                </label>
                                                <div className="relative">
                                                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450 pointer-events-none" />
                                                    <input
                                                        type="date"
                                                        name="declarationDate"
                                                        value={formData.declarationDate}
                                                        onChange={handleChange}
                                                        disabled
                                                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-500 font-semibold text-sm disabled:cursor-not-allowed"
                                                    />
                                                </div>
                                            </div>

                                            {/* Terms of Declaration Checkbox */}
                                            <div className="bg-amber-50/40 border border-amber-200/60 rounded-2xl p-4 sm:p-5">
                                                <div className="flex items-start gap-3.5">
                                                    <input
                                                        type="checkbox"
                                                        id="acceptTerms"
                                                        name="acceptTerms"
                                                        checked={formData.acceptTerms}
                                                        onChange={handleChange}
                                                        required
                                                        className="mt-1 w-5 h-5 text-brand-green border-slate-300 rounded focus:ring-brand-green cursor-pointer flex-shrink-0"
                                                    />
                                                    <label htmlFor="acceptTerms" className="flex-1 text-xs text-slate-605 cursor-pointer font-bold leading-relaxed">
                                                        <span className="text-slate-800 font-extrabold block mb-0.5">Legal Declaration Confirmation</span>
                                                        I/We declare that the information provided is complete and correct to the best of my knowledge. I understand that any false declarations may invalidate this contract and lead to claim rejections.
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Submit / Navigation */}
                                        <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={prevStep}
                                                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 hover:text-slate-800 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Back
                                            </button>
                                            
                                            <button
                                                type="submit"
                                                disabled={loading || !validateCurrentStep()}
                                                className="px-6 py-3 bg-brand-green text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-emerald-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-brand-green flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                                            >
                                                {loading ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        Submitting Proposal...
                                                    </>
                                                ) : (
                                                    <>
                                                        Submit Proposal
                                                        <CheckCircle2 className="w-4 h-4" />
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>

                    {/* Right Live Estimate Panel Column (3 cols) */}
                    <div className="lg:col-span-3 space-y-4">
                        {/* Live Quote Estimate Side Widget */}
                        <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 shadow-sm sticky top-24">
                            <h3 className="text-xs font-extrabold tracking-wider text-slate-450 uppercase mb-4 pb-2 border-b border-slate-200/60 flex items-center gap-2">
                                <Receipt className="w-4 h-4 text-brand-green" />
                                <span>Live Quote Estimate</span>
                            </h3>

                            {liveEstimate ? (
                                <div className="space-y-5">
                                    {/* Selected Carrier / Insurer Badge */}
                                    {activeInsurer && (
                                        <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200/60 shadow-sm animate-in fade-in duration-200">
                                            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center font-bold text-xs text-slate-600 overflow-hidden flex-shrink-0">
                                                {activeInsurer.logoUrl ? (
                                                    <img src={activeInsurer.logoUrl} alt={activeInsurer.fullName} className="w-full h-full object-cover" />
                                                ) : (
                                                    activeInsurer.fullName?.substring(0, 2).toUpperCase()
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] text-slate-400 font-bold uppercase leading-none">Selected Carrier</p>
                                                <p className="text-xs text-slate-800 font-extrabold truncate mt-1">{activeInsurer.fullName}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Dotted Voyage Visualizer */}
                                    {formData.originCountry && formData.destinationCountry && (
                                        <div className="bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-sm space-y-2.5 animate-in fade-in duration-200">
                                            <div className="flex items-center justify-between text-[10px] text-slate-450 font-bold uppercase tracking-wider leading-none">
                                                <span>Origin</span>
                                                <span>Transit</span>
                                                <span>Destination</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-1.5 py-1">
                                                <span className="text-[11px] font-black text-slate-700 bg-slate-100 px-2 py-1 rounded border border-slate-200 max-w-[65px] truncate text-center">
                                                    {formData.originPort ? formData.originPort.substring(0, 4).toUpperCase() : formData.originCountry.substring(0, 3).toUpperCase()}
                                                </span>
                                                <div className="flex-1 relative flex items-center justify-center">
                                                    <div className="absolute left-0 right-0 h-[1.5px] bg-dashed border-t border-dashed border-slate-300" />
                                                    <div className="relative z-10 w-6 h-6 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm animate-bounce duration-1000">
                                                        {formData.transportMode === "Air" ? (
                                                            <Plane className="w-3.5 h-3.5" />
                                                        ) : formData.transportMode === "Road" ? (
                                                            <Truck className="w-3.5 h-3.5" />
                                                        ) : (
                                                            <Ship className="w-3.5 h-3.5" />
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="text-[11px] font-black text-slate-700 bg-slate-100 px-2 py-1 rounded border border-slate-200 max-w-[65px] truncate text-center">
                                                    {formData.destinationPort ? formData.destinationPort.substring(0, 4).toUpperCase() : formData.destinationCountry.substring(0, 3).toUpperCase()}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Cost breakdown */}
                                    <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm text-xs">
                                        <div className="flex justify-between text-slate-500 font-semibold">
                                            <span>Premium Fare Basis:</span>
                                            <span className="text-slate-800 font-bold">{formData.valuationBasis}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-500 font-semibold">
                                            <span>Sum Insured:</span>
                                            <span>Tsh {liveEstimate.sumInsured.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-500 font-semibold">
                                            <span>Base Premium:</span>
                                            <span>Tsh {liveEstimate.basePremium.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-500 font-semibold">
                                            <span>VAT ({activePolicy?.vat ?? 18}%):</span>
                                            <span>Tsh {liveEstimate.vat.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-500 font-semibold">
                                            <span>Stamp Duty & Levy:</span>
                                            <span>Tsh {(liveEstimate.stampDuty + liveEstimate.regulatoryLevy).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="border-t border-slate-200 pt-3 mt-3 flex justify-between items-baseline">
                                            <span className="text-xs font-bold text-slate-900">Total Premium:</span>
                                            <div className="text-right">
                                                <span className="text-[10px] font-bold text-brand-green mr-1 font-sans">Tsh</span>
                                                <span className="text-base font-black text-brand-green">
                                                    {liveEstimate.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <p className="text-[10px] text-slate-450 font-bold leading-normal text-center">
                                        *Estimates are calculated live based on current policy rates.
                                    </p>
                                </div>
                            ) : (
                                <div className="text-center py-8 px-4 bg-white rounded-xl border border-slate-200/50 shadow-inner">
                                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-3">
                                        <Coins className="w-5 h-5 animate-pulse text-slate-300" />
                                    </div>
                                    <h4 className="text-xs font-bold text-slate-700">Calculate Quote Premium</h4>
                                    <p className="text-[11px] text-slate-450 font-semibold leading-normal mt-1.5">
                                        Enter a ticket value and select a policy to view a real-time invoice calculation breakdown here.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

// AI Prefill Helper Components
function AiFilledBadge() {
    return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-805 border border-emerald-200 shadow-sm animate-pulse duration-1000">
            <Sparkles className="w-2.5 h-2.5 text-emerald-700" />
            AI PRE-FILLED
        </span>
    );
}

function HighlightedIfAi({ filled, children }: { filled: boolean; children: React.ReactNode }) {
    return (
        <div className={cn(
            "transition-all duration-300 rounded-2xl",
            filled ? "ring-2 ring-emerald-500/20 bg-emerald-50/10 p-1 -m-1" : ""
        )}>
            {children}
        </div>
    );
}

// Simple Coins fallback icon definition
function Coins({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="8" cy="8" r="6" />
            <circle cx="18" cy="18" r="4" />
            <path d="M12 18a6 6 0 0 0-6-6" />
        </svg>
    );
}