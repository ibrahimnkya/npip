"use client";

import { useState, useRef, useCallback } from "react";
import {
    FileText,
    Upload,
    X,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Sparkles,
    ChevronRight,
    FileImage,
    Ship,
    Receipt,
    Package,
    SkipForward,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────

export interface ExtractedData {
    // Insurable Interest
    incoterm?: string;

    // Cargo
    cargoDescription?: string;
    cargoNature?: string;
    packagingMethod?: string;
    totalWeight?: string;
    weightUnit?: string;

    // Voyage
    originCountry?: string;
    originPort?: string;
    destinationCountry?: string;
    destinationPort?: string;
    transportMode?: string;
    dispatchDate?: string;

    // Conveyance
    vesselName?: string;
    carrierName?: string;

    // Value
    invoiceValue?: string;
    currency?: string;
}

interface DocumentUploadStepProps {
    onExtracted: (data: ExtractedData) => void;
    onSkip: () => void;
}

// ─── Supported document types ─────────────────────────────────────

const DOC_TYPES = [
    {
        id: "ticket",
        label: "Travel Ticket",
        icon: Receipt,
        color: "text-emerald-600",
        bg: "bg-emerald-50",
        border: "border-emerald-200",
        desc: "Extracts ticket price, passenger info, transport operator",
    },
    {
        id: "manifest",
        label: "Passenger Manifest",
        icon: Ship,
        color: "text-blue-600",
        bg: "bg-blue-50",
        border: "border-blue-200",
        desc: "Extracts names, IDs, vehicle details, travel date",
    },
    {
        id: "id",
        label: "National ID / Passport",
        icon: Package,
        color: "text-violet-600",
        bg: "bg-violet-50",
        border: "border-violet-200",
        desc: "Extracts full name, nationality, age group, gender",
    },
];

const ACCEPTED_MIME = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
];

// ─── Extraction prompt ────────────────────────────────────────────

function buildPrompt(docType: string): string {
    return `You are an expert passenger travel insurance document parser. Extract structured data from the attached passenger document (${docType}).

Return ONLY a valid JSON object with these exact keys (omit any key you cannot find):

{
  "incoterm": "Standard | Return | Multi-Trip | Other — ticket class/type",
  "cargoDescription": "string — passenger name, emergency contact, or transit route details",
  "cargoNature": "Leisure | Business | Student | Medical | Other — travel purpose",
  "packagingMethod": "Luggage Only | Hand Luggage | Heavy Luggage | None | Other — baggage type",
  "totalWeight": "numeric string only, no units — baggage weight if any",
  "weightUnit": "KG | TONS",
  "originCountry": "full country name",
  "originPort": "origin station or city",
  "destinationCountry": "full country name",
  "destinationPort": "destination station or city",
  "transportMode": "Bus | Safari Coach | Ferry | Train | Multimodal",
  "dispatchDate": "YYYY-MM-DD format if found — travel date",
  "vesselName": "vehicle plate number or carrier code",
  "carrierName": "transporter company name",
  "invoiceValue": "numeric string only, no currency symbols — ticket fare",
  "currency": "TZS | USD | EUR — ticket currency"
}

Rules:
- Return ONLY the JSON. No markdown fences, no explanation, no preamble.
- If a field is ambiguous or not present, omit it entirely.
- Normalise cargoNature and packagingMethod to the exact enum values above.
- For transportMode, infer from document context if not explicit.`;
}

// ─── Main Component ───────────────────────────────────────────────

export default function DocumentUploadStep({
    onExtracted,
    onSkip,
}: DocumentUploadStepProps) {
    const [selectedDocType, setSelectedDocType] = useState<string>("ticket");
    const [file, setFile] = useState<File | null>(null);
    const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [extracting, setExtracting] = useState(false);
    const [extractionStage, setExtractionStage] = useState<string>("");
    const [extracted, setExtracted] = useState<ExtractedData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // ── File handling ──────────────────────────────────────────────

    const handleFile = useCallback((incoming: File | null) => {
        if (!incoming) return;

        if (!ACCEPTED_MIME.includes(incoming.type)) {
            setError("Unsupported file type. Please upload a PDF, JPG, PNG, or WebP.");
            return;
        }
        if (incoming.size > 20 * 1024 * 1024) {
            setError("File is too large. Maximum size is 20 MB.");
            return;
        }

        setError(null);
        setExtracted(null);
        setFile(incoming);

        if (incoming.type.startsWith("image/")) {
            setFilePreviewUrl(URL.createObjectURL(incoming));
        } else {
            setFilePreviewUrl(null);
        }
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files[0] ?? null);
        },
        [handleFile]
    );

    const clearFile = () => {
        setFile(null);
        setFilePreviewUrl(null);
        setExtracted(null);
        setError(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    // ── Claude extraction ──────────────────────────────────────────

    const extractData = async () => {
        if (!file) return;

        setExtracting(true);
        setError(null);
        setExtracted(null);

        try {
            // Convert file to base64
            setExtractionStage("Reading document...");
            const base64 = await fileToBase64(file);
            const mediaType = file.type as
                | "application/pdf"
                | "image/jpeg"
                | "image/png"
                | "image/webp"
                | "image/gif";

            const docTypeLabel =
                DOC_TYPES.find((d) => d.id === selectedDocType)?.label ??
                "shipping document";

            // Build message content
            const contentBlock =
                mediaType === "application/pdf"
                    ? {
                          type: "document",
                          source: { type: "base64", media_type: mediaType, data: base64 },
                      }
                    : {
                          type: "image",
                          source: { type: "base64", media_type: mediaType, data: base64 },
                      };

            setExtractionStage("Analysing with AI...");

            const response = await fetch("/api/extract-document", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "claude-3-5-sonnet-latest",
                    max_tokens: 1000,
                    messages: [
                        {
                            role: "user",
                            content: [
                                contentBlock,
                                { type: "text", text: buildPrompt(docTypeLabel) },
                            ],
                        },
                    ],
                }),
            });

            if (!response.ok) {
                const errBody = await response.json().catch(() => ({}));
                throw new Error(
                    errBody?.error?.message ?? `API error ${response.status}`
                );
            }

            setExtractionStage("Mapping fields...");
            const data = await response.json();
            const raw = data.content?.find((b: any) => b.type === "text")?.text ?? "{}";

            // Strip any accidental markdown fences
            const clean = raw.replace(/```json|```/gi, "").trim();
            const parsed: ExtractedData = JSON.parse(clean);

            setExtracted(parsed);
        } catch (err: any) {
            console.error("Extraction error:", err);
            setError(
                err.message?.includes("API key")
                    ? "API key not configured on the server."
                    : err.message ?? "Extraction failed. You can skip and fill in manually."
            );
        } finally {
            setExtracting(false);
            setExtractionStage("");
        }
    };

    // ── Helpers ────────────────────────────────────────────────────

    const filledFieldCount = extracted
        ? Object.values(extracted).filter(Boolean).length
        : 0;

    // ── Render ─────────────────────────────────────────────────────

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="border-b border-slate-100 pb-5">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-brand-green" />
                    Auto-fill from Travel Document
                </h2>
                <p className="text-sm font-medium text-slate-500 mt-1.5">
                    Upload your travel ticket, manifest, or passport ID and we'll extract the details for you.
                    You can review and edit everything before submitting.
                </p>
            </div>

            {/* Document type selector */}
            <div className="space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Document Type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {DOC_TYPES.map((dt) => {
                        const Icon = dt.icon;
                        const active = selectedDocType === dt.id;
                        return (
                            <button
                                key={dt.id}
                                type="button"
                                onClick={() => setSelectedDocType(dt.id)}
                                className={cn(
                                    "relative p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer",
                                    active
                                        ? `${dt.bg} ${dt.border} ring-1 ring-offset-0 shadow-sm`
                                        : "bg-slate-50/60 border-slate-200 hover:bg-white hover:border-slate-300 hover:shadow-sm"
                                )}
                            >
                                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 border", active ? `${dt.bg} ${dt.border}` : "bg-white border-slate-200")}>
                                    <Icon className={cn("w-4 h-4", active ? dt.color : "text-slate-400")} />
                                </div>
                                <p className={cn("text-xs font-bold leading-snug", active ? dt.color : "text-slate-700")}>
                                    {dt.label}
                                </p>
                                <p className="text-[10px] text-slate-400 font-medium mt-1 leading-snug">
                                    {dt.desc}
                                </p>
                                {active && (
                                    <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-brand-green shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Drop zone */}
            {!file ? (
                <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                        "relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300 group",
                        isDragging
                            ? "border-brand-green bg-brand-green/5 scale-[1.01]"
                            : "border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-white"
                    )}
                >
                    <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-300",
                        isDragging ? "bg-brand-green/10 border-brand-green/30 text-brand-green" : "bg-white border-slate-200 text-slate-400 group-hover:border-slate-300 group-hover:text-slate-500"
                    )}>
                        <Upload className="w-6 h-6" />
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-bold text-slate-700">
                            Drop your document here
                        </p>
                        <p className="text-xs text-slate-400 font-medium mt-1">
                            or <span className="text-brand-green font-bold underline underline-offset-2">browse files</span>
                            {" "}— PDF, JPG, PNG, WebP up to 20 MB
                        </p>
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        className="hidden"
                        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                    />
                </div>
            ) : (
                /* File preview card */
                <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-sm">
                    {/* Scanning animation overlay when extracting */}
                    <div className="relative">
                        {filePreviewUrl ? (
                            <div className="relative h-48 overflow-hidden bg-slate-100">
                                <img
                                    src={filePreviewUrl}
                                    alt="Document preview"
                                    className="w-full h-full object-cover object-top"
                                />
                                {extracting && <ScanOverlay stage={extractionStage} />}
                                {extracted && !extracting && (
                                    <div className="absolute inset-0 bg-brand-green/10 flex items-center justify-center">
                                        <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl flex items-center gap-2 shadow-md">
                                            <CheckCircle2 className="w-4 h-4 text-brand-green" />
                                            <span className="text-xs font-bold text-brand-green">
                                                {filledFieldCount} fields extracted
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="relative h-28 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                                <div className="flex items-center gap-3">
                                    <FileImage className="w-8 h-8 text-slate-400" />
                                    <div>
                                        <p className="text-xs font-bold text-slate-600 truncate max-w-[200px]">
                                            {file.name}
                                        </p>
                                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                                            {(file.size / 1024).toFixed(0)} KB • PDF Document
                                        </p>
                                    </div>
                                </div>
                                {extracting && <ScanOverlay stage={extractionStage} />}
                                {extracted && !extracting && (
                                    <div className="absolute inset-0 bg-brand-green/10 flex items-center justify-center">
                                        <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl flex items-center gap-2 shadow-md">
                                            <CheckCircle2 className="w-4 h-4 text-brand-green" />
                                            <span className="text-xs font-bold text-brand-green">
                                                {filledFieldCount} fields extracted
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* File meta + actions */}
                    <div className="p-4 flex items-center justify-between gap-3 border-t border-slate-100">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0">
                                <FileText className="w-4 h-4 text-slate-500" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-800 truncate">{file.name}</p>
                                <p className="text-[10px] text-slate-400 font-medium">
                                    {(file.size / 1024).toFixed(0)} KB
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={clearFile}
                            disabled={extracting}
                            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-650 transition-all disabled:opacity-40 flex-shrink-0"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="flex items-start gap-3 p-4 bg-rose-50 border border-rose-200/60 rounded-2xl">
                    <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs font-bold text-rose-700 leading-snug">{error}</p>
                </div>
            )}

            {/* Extracted fields preview */}
            {extracted && !extracting && (
                <ExtractedPreview data={extracted} />
            )}

            {/* Actions */}
            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={onSkip}
                    className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-650 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center gap-2 cursor-pointer"
                >
                    <SkipForward className="w-4 h-4" />
                    Skip, fill manually
                </button>

                <div className="flex items-center gap-2.5">
                    {file && !extracted && (
                        <button
                            type="button"
                            onClick={extractData}
                            disabled={extracting}
                            className="px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-sm"
                        >
                            {extracting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    {extractionStage || "Extracting..."}
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4" />
                                    Extract with AI
                                </>
                            )}
                        </button>
                    )}

                    {extracted && (
                        <button
                            type="button"
                            onClick={() => onExtracted(extracted)}
                            className="px-6 py-3 bg-brand-green text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-emerald-600 transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-sm hover:shadow-md"
                        >
                            Use extracted data
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─── Scan overlay animation ────────────────────────────────────────

function ScanOverlay({ stage }: { stage: string }) {
    return (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px] flex flex-col items-center justify-center gap-3">
            {/* Scanning line */}
            <div className="relative w-48 h-[2px] bg-white/20 rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-1/2 bg-brand-green rounded-full animate-[scan_1.4s_ease-in-out_infinite]" />
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl">
                <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                <span className="text-[11px] font-bold text-white">{stage}</span>
            </div>
            {/* Inject scan keyframe once */}
            <style>{`
                @keyframes scan {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(300%); }
                }
            `}</style>
        </div>
    );
}

// ─── Extracted fields preview ──────────────────────────────────────

const FIELD_LABELS: Record<keyof ExtractedData, string> = {
    incoterm: "Ticket Type",
    cargoDescription: "Passenger & Trip Details",
    cargoNature: "Travel Purpose",
    packagingMethod: "Baggage Type",
    totalWeight: "Baggage Weight",
    weightUnit: "Weight Unit",
    originCountry: "Origin Country",
    originPort: "Departure Terminal/Port",
    destinationCountry: "Destination Country",
    destinationPort: "Arrival Terminal/Port",
    transportMode: "Transport Mode",
    dispatchDate: "Travel Date",
    vesselName: "Vehicle Plate / Ferry Name",
    carrierName: "Carrier / Operator",
    invoiceValue: "Ticket Value/Fare",
    currency: "Currency",
};

function ExtractedPreview({ data }: { data: ExtractedData }) {
    const entries = Object.entries(data).filter(([, v]) => v) as [
        keyof ExtractedData,
        string
    ][];

    return (
        <div className="bg-emerald-50/60 border border-emerald-200/60 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-brand-green flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                </div>
                <div>
                    <p className="text-xs font-extrabold text-emerald-800">
                        Extraction complete — {entries.length} fields found
                    </p>
                    <p className="text-[10px] text-emerald-600 font-medium mt-0.5">
                        Review below, then click "Use extracted data" to auto-fill the form.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                {entries.map(([key, value]) => (
                    <div key={key} className="min-w-0">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-600/70 block leading-none">
                            {FIELD_LABELS[key] ?? key}
                        </span>
                        <p className="text-xs font-bold text-slate-800 mt-0.5 truncate">
                            {value}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Base64 helper ─────────────────────────────────────────────────

function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(",")[1]); // strip data URL prefix
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
    });
}
