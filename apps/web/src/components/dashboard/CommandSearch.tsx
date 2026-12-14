"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { ArrowRightIcon, SearchIcon, VerifyIcon, type IconComponent } from "./icons";
import { features } from "@/lib/site";

export type SearchItem = {
    id: string;
    title: string;
    group: string;
    href: string;
    icon: IconComponent;
    keywords?: string;
};

/**
 * Fuzzy score: every query character must appear in order. Consecutive matches
 * and matches at the start of words score higher. Returns -1 for no match.
 */
export function fuzzyScore(query: string, text: string): { score: number; positions: number[] } {
    const q = query.toLowerCase().replace(/\s+/g, "");
    const t = text.toLowerCase();
    if (!q) return { score: 0, positions: [] };
    let score = 0;
    let ti = 0;
    let prev = -2;
    const positions: number[] = [];
    for (const ch of q) {
        const found = t.indexOf(ch, ti);
        if (found === -1) return { score: -1, positions: [] };
        const wordStart = found === 0 || /[\s\-./]/.test(t[found - 1]);
        score += 1 + (found === prev + 1 ? 3 : 0) + (wordStart ? 4 : 0) - Math.min(found - ti, 5) * 0.2;
        positions.push(found);
        prev = found;
        ti = found + 1;
    }
    // Prefer shorter targets for equal matches.
    return { score: score - t.length * 0.01, positions };
}

function rank(items: SearchItem[], query: string) {
    if (!query.trim()) return items.map((item) => ({ item, positions: [] as number[] }));
    return items
        .map((item) => {
            const title = fuzzyScore(query, item.title);
            const extra = fuzzyScore(query, `${item.group} ${item.keywords ?? ""}`);
            // Title matches are highlighted; keyword-only matches rank lower.
            const score = Math.max(title.score, extra.score >= 0 ? extra.score * 0.6 : -1);
            return { item, score, positions: title.score >= 0 && title.score * 1 >= score ? title.positions : [] };
        })
        .filter((r) => r.score >= 0)
        .sort((a, b) => b.score - a.score);
}

function Highlight({ text, positions }: { text: string; positions: number[] }) {
    if (!positions.length) return <>{text}</>;
    const set = new Set(positions);
    return (
        <>
            {text.split("").map((ch, i) =>
                set.has(i) ? (
                    <mark key={i} className="bg-transparent font-semibold text-[#003459]">
                        {ch}
                    </mark>
                ) : (
                    <span key={i}>{ch}</span>
                )
            )}
        </>
    );
}

/* Ticket / cover note numbers: letters, digits and dashes with at least 5 digits. */
const looksLikeTicket = (q: string) => /^[A-Za-z0-9-]{6,}$/.test(q.trim()) && (q.match(/\d/g)?.length ?? 0) >= 5;

export default function CommandSearch({ items }: { items: SearchItem[] }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const listRef = useRef<HTMLUListElement>(null);

    // ⌘K / Ctrl+K anywhere, or "/" when not typing in a field.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;
            if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
                e.preventDefault();
                setOpen((o) => !o);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    useEffect(() => {
        if (!open) setQuery("");
    }, [open]);

    const results = useMemo(() => {
        const ranked = rank(items, query);
        const q = query.trim();
        if (features.ticketVerification && looksLikeTicket(q)) {
            ranked.unshift({
                item: {
                    id: "verify-query",
                    title: `Verify ticket ${q.toUpperCase()}`,
                    group: "Actions",
                    href: `/check-ticket?query=${encodeURIComponent(q)}`,
                    icon: VerifyIcon,
                },
                positions: [],
            } as any);
        }
        return ranked;
    }, [items, query]);

    useEffect(() => setActive(0), [query]);

    useEffect(() => {
        listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
    }, [active]);

    const go = (href: string) => {
        setOpen(false);
        router.push(href);
    };

    const onInputKey = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => Math.min(i + 1, results.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
        } else if (e.key === "Enter" && results[active]) {
            e.preventDefault();
            go(results[active].item.href);
        }
    };

    // Group results while keeping rank order inside each group.
    const groups: { name: string; rows: { r: (typeof results)[number]; index: number }[] }[] = [];
    results.forEach((r, index) => {
        let g = groups.find((x) => x.name === r.item.group);
        if (!g) groups.push((g = { name: r.item.group, rows: [] }));
        g.rows.push({ r, index });
    });

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-left text-sm text-slate-500 transition-colors hover:border-slate-300 hover:bg-white"
                aria-label="Search"
            >
                <SearchIcon className="h-[18px] w-[18px] shrink-0 text-slate-400" />
                <span className="flex-1 truncate">Search pages and actions</span>
                <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[11px] text-slate-500 sm:inline">
                    ⌘K
                </kbd>
            </button>

            <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
                <DialogPrimitive.Portal>
                    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-900/40 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                    <DialogPrimitive.Content
                        className="fixed left-1/2 top-[12vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
                        aria-describedby={undefined}
                    >
                        <DialogPrimitive.Title className="sr-only">Search</DialogPrimitive.Title>
                        <div className="flex items-center gap-3 border-b border-slate-200 px-4">
                            <SearchIcon className="h-5 w-5 shrink-0 text-slate-400" />
                            <input
                                autoFocus
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={onInputKey}
                                placeholder={features.ticketVerification ? "Search pages, actions or a ticket number" : "Search pages and actions"}
                                className="h-14 w-full bg-transparent text-[15px] text-[#00171F] placeholder:text-slate-400 focus:outline-none"
                                role="combobox"
                                aria-expanded="true"
                                aria-controls="command-results"
                                aria-activedescendant={results[active] ? `cmd-${results[active].item.id}` : undefined}
                            />
                            <kbd className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-500">Esc</kbd>
                        </div>

                        <ul id="command-results" ref={listRef} role="listbox" className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
                            {results.length === 0 && (
                                <li className="px-3 py-10 text-center text-sm text-slate-500">No pages or actions match “{query}”.</li>
                            )}
                            {groups.map((g) => (
                                <li key={g.name} role="presentation">
                                    <p className="px-3 pb-1 pt-3 text-xs font-medium text-slate-500 first:pt-1">{g.name}</p>
                                    <ul role="presentation">
                                        {g.rows.map(({ r, index }) => {
                                            const Icon = r.item.icon;
                                            const selected = index === active;
                                            return (
                                                <li
                                                    key={r.item.id}
                                                    id={`cmd-${r.item.id}`}
                                                    role="option"
                                                    aria-selected={selected}
                                                    data-index={index}
                                                    onMouseMove={() => setActive(index)}
                                                    onClick={() => go(r.item.href)}
                                                    className={cn(
                                                        "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-700",
                                                        selected && "bg-slate-100 text-[#00171F]"
                                                    )}
                                                >
                                                    <Icon className="h-[18px] w-[18px] shrink-0 text-slate-500" />
                                                    <span className="flex-1 truncate">
                                                        <Highlight text={r.item.title} positions={r.positions} />
                                                    </span>
                                                    {selected && <ArrowRightIcon className="h-4 w-4 text-slate-400" />}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </li>
                            ))}
                        </ul>

                        <div className="flex items-center gap-4 border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
                            <span>
                                <kbd className="font-sans">↑</kbd> <kbd className="font-sans">↓</kbd> to move
                            </span>
                            <span>
                                <kbd className="font-sans">Enter</kbd> to open
                            </span>
                        </div>
                    </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
        </>
    );
}
