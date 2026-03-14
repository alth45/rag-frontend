// components/Sidebar/DocStatsModal.tsx — modal statistik dokumen

"use client";

import { useEffect, useState } from "react";
import { X, FileText, Layers, Hash, Type, HardDrive, AlertCircle, Loader2 } from "lucide-react";
import { fetchDocumentStats } from "@/lib/api/documents";
import type { StatsResponse } from "@/lib/api/documents";

type Props = { onClose: () => void };

function StatPill({
    icon: Icon,
    label,
    value,
    color,
}: {
    icon: any;
    label: string;
    value: string | number;
    color: string;
}) {
    return (
        <div className={`flex flex-col gap-1 p-3 rounded-xl ${color}`}>
            <div className="flex items-center gap-1.5">
                <Icon size={13} className="opacity-70" />
                <span className="text-[11px] font-medium opacity-70">{label}</span>
            </div>
            <span className="text-lg font-bold tracking-tight">{value}</span>
        </div>
    );
}

function fmt(n: number): string {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
    if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
    return String(n);
}

export function DocStatsModal({ onClose }: Props) {
    const [data, setData] = useState<StatsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchDocumentStats()
            .then(setData)
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-2xl shadow-2xl
          border border-stone-200 dark:border-stone-700 overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 dark:border-stone-700">
                    <div>
                        <h2 className="font-bold text-stone-900 dark:text-stone-100 text-sm">Statistik Dokumen</h2>
                        <p className="text-xs text-stone-400 dark:text-stone-500 mt-0.5">Analisis semua PDF yang terindeks</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800
              text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-all"
                    >
                        <X size={15} />
                    </button>
                </div>

                <div className="p-5 max-h-[70vh] overflow-y-auto space-y-5">
                    {loading && (
                        <div className="flex items-center justify-center py-10 gap-2 text-stone-400">
                            <Loader2 size={18} className="animate-spin" />
                            <span className="text-sm">Menghitung statistik…</span>
                        </div>
                    )}

                    {error && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
                            <AlertCircle size={15} />
                            {error}
                        </div>
                    )}

                    {data && (
                        <>
                            {/* Total summary */}
                            <div>
                                <p className="text-[11px] font-semibold text-stone-400 dark:text-stone-500 uppercase tracking-wider mb-3">
                                    Total Keseluruhan
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <StatPill icon={FileText} label="Dokumen" value={data.total.files} color="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200" />
                                    <StatPill icon={HardDrive} label="Ukuran" value={`${data.total.size_kb} KB`} color="bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300" />
                                    <StatPill icon={Layers} label="Chunk" value={fmt(data.total.chunks)} color="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200" />
                                    <StatPill icon={Hash} label="Est. Token" value={fmt(data.total.est_tokens)} color="bg-violet-50 dark:bg-violet-900/20 text-violet-800 dark:text-violet-200" />
                                </div>
                            </div>

                            {/* Per-doc breakdown */}
                            <div>
                                <p className="text-[11px] font-semibold text-stone-400 dark:text-stone-500 uppercase tracking-wider mb-3">
                                    Per Dokumen
                                </p>
                                <div className="space-y-2">
                                    {data.docs.map((doc) => (
                                        <div
                                            key={doc.name}
                                            className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800
                        border border-stone-100 dark:border-stone-700"
                                        >
                                            {/* Doc name */}
                                            <div className="flex items-center gap-2 mb-2.5">
                                                <div className="w-7 h-7 rounded-lg bg-red-50 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                                                    <FileText size={12} className="text-red-400" />
                                                </div>
                                                <p className="text-xs font-semibold text-stone-700 dark:text-stone-200 truncate">
                                                    {doc.name}
                                                </p>
                                                <span className="ml-auto text-[10px] text-stone-400 flex-shrink-0">
                                                    {doc.size_kb} KB
                                                </span>
                                            </div>

                                            {doc.error ? (
                                                <p className="text-xs text-red-500">⚠️ {doc.error}</p>
                                            ) : (
                                                <div className="grid grid-cols-4 gap-1.5">
                                                    {[
                                                        { label: "Halaman", value: doc.pages, icon: "📄" },
                                                        { label: "Chunk", value: doc.chunks, icon: "🧩" },
                                                        { label: "Token", value: fmt(doc.est_tokens ?? 0), icon: "#" },
                                                        { label: "Karakter", value: fmt(doc.chars ?? 0), icon: "Aa" },
                                                    ].map((s) => (
                                                        <div
                                                            key={s.label}
                                                            className="flex flex-col items-center py-1.5 px-1 rounded-lg
                                bg-white dark:bg-stone-900 border border-stone-100 dark:border-stone-700"
                                                        >
                                                            <span className="text-[10px] text-stone-400 dark:text-stone-500">{s.label}</span>
                                                            <span className="text-sm font-bold text-stone-700 dark:text-stone-200 mt-0.5">{s.value}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Context window note */}
                            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                                <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed">
                                    💡 <strong>Estimasi token</strong> dihitung dengan ~4 karakter/token.
                                    Context window Gemini 2.5 Flash ~1M token — total lo masih jauh di bawah itu.
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}