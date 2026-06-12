"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
    Key,
    Copy,
    Check,
    Eye,
    EyeOff,
    Terminal,
    Info,
    ShieldAlert
} from "lucide-react";
import { toast } from "sonner";

export default function VendorCredentialsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [credentials, setCredentials] = useState({
        clientId: "",
        clientSecret: ""
    });
    const [loading, setLoading] = useState(true);
    const [showSecret, setShowSecret] = useState(false);
    const [copiedClient, setCopiedClient] = useState(false);
    const [copiedSecret, setCopiedSecret] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (session && session.user?.role === "VENDOR") {
            fetchCredentials();
        }
    }, [session]);

    const fetchCredentials = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/vendor/stats");
            if (res.ok) {
                const data = await res.json();
                setCredentials({
                    clientId: data.clientId,
                    clientSecret: data.clientSecret
                });
            }
        } catch (error) {
            console.error("Failed to load credentials:", error);
            toast.error("Failed to load API keys");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text: string, type: "client" | "secret") => {
        navigator.clipboard.writeText(text);
        if (type === "client") {
            setCopiedClient(true);
            setTimeout(() => setCopiedClient(false), 2000);
        } else {
            setCopiedSecret(true);
            setTimeout(() => setCopiedSecret(false), 2000);
        }
        toast.success("Copied to clipboard!");
    };

    if (status === "loading" || loading) {
        return (
            <div className="flex items-center justify-center min-h-[80vh] bg-transparent">
                <div className="text-center">
                    <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="absolute inset-0 border-3 border-slate-100 rounded-full"></div>
                        <div className="absolute inset-0 border-3 border-brand-green border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Loading Developer Portal...</p>
                </div>
            </div>
        );
    }

    const curlSnippet = `curl -X POST http://localhost:3001/api/v1/auth/token \\
  -H "Content-Type: application/json" \\
  -d '{
    "grant_type": "client_credentials",
    "client_id": "${credentials.clientId}",
    "client_secret": "${credentials.clientSecret ? credentials.clientSecret.substring(0, 8) + '...' : ''}"
  }'`;

    return (
        <div className="space-y-6 pb-12 font-sans bg-transparent max-w-4xl">
            {/* Header */}
            <div className="border-b border-slate-200/60 pb-5">
                <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Key className="w-5 h-5 text-brand-green" />
                    API Credentials
                </h1>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                    Manage your client credentials to authorize your booking system integrations.
                </p>
            </div>

            {/* Warn box */}
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3 text-amber-800">
                <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <div className="space-y-1">
                    <h4 className="text-xs font-bold">Keep Your Client Secret Private!</h4>
                    <p className="text-[10px] font-semibold leading-relaxed">
                        Do not share this secret key in client-side code, code repositories, or public channels. Anyone with access to this secret can issue ticket insurance policies under your account.
                    </p>
                </div>
            </div>

            {/* Keys Box */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-5">
                {/* Client ID */}
                <div className="space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-450">Client ID</label>
                    <div className="flex items-center gap-2">
                        <div className="bg-slate-50 border border-slate-200/60 px-4 py-3 rounded-xl font-mono text-xs font-bold text-slate-800 flex-1 select-all break-all shadow-inner">
                            {credentials.clientId}
                        </div>
                        <button
                            onClick={() => copyToClipboard(credentials.clientId, "client")}
                            className="w-11 h-11 border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer shadow-sm active:scale-95 transition-all"
                        >
                            {copiedClient ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                {/* Client Secret */}
                <div className="space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-455">Client Secret</label>
                    <div className="flex items-center gap-2">
                        <div className="bg-slate-50 border border-slate-200/60 px-4 py-3 rounded-xl font-mono text-xs font-bold text-slate-800 flex-1 select-all break-all shadow-inner relative overflow-hidden">
                            {showSecret ? credentials.clientSecret : "•".repeat(credentials.clientSecret.length || 24)}
                        </div>
                        <button
                            onClick={() => setShowSecret(!showSecret)}
                            className="w-11 h-11 border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer shadow-sm active:scale-95 transition-all"
                        >
                            {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                            onClick={() => copyToClipboard(credentials.clientSecret, "secret")}
                            className="w-11 h-11 border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer shadow-sm active:scale-95 transition-all"
                        >
                            {copiedSecret ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick integration snippet */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl p-6 text-slate-350 space-y-4">
                <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-brand-green" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Acquire Access Token</span>
                </div>
                <p className="text-[10px] leading-relaxed font-semibold text-slate-400">
                    Use client credentials to obtain a temporary JWT access token before sending vehicles or ticket cover notes.
                </p>
                <div className="relative">
                    <pre className="bg-black/40 border border-slate-950 p-4 rounded-xl text-[10px] font-mono text-slate-250 overflow-x-auto whitespace-pre leading-relaxed select-all">
                        {curlSnippet}
                    </pre>
                </div>
            </div>
        </div>
    );
}
