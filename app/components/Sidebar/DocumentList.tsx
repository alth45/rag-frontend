// components/Sidebar/DocumentList.tsx — list dokumen + tombol hapus + preview

"use client";

import { useState } from "react";
import { FileText, Trash2, Eye } from "lucide-react";
import { DocPreviewModal } from "./DocPreviewModal";
import type { Document } from "@/lib/types";

type Props = {
    docs: Document[];
    onDelete: (name: string) => void;
};

export function DocumentList({ docs, onDelete }: Props) {
    const [preview, setPreview] = useState<Document | null>(null);

    return (
        <>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <p className="text-[11px] font-semibold text-stone-400 dark:text-stone-500 uppercase tracking-wider mb-3">
                    Dokumen ({docs.length})
                </p>

                {docs.length === 0 ? (
                    <div className="text-center py-8">
                        <FileText size={28} className="mx-auto text-stone-300 dark:text-stone-600 mb-2" />
                        <p className="text-xs text-stone-400 dark:text-stone-500">Belum ada dokumen</p>
                        <p className="text-xs text-stone-400 dark:text-stone-500">Upload PDF dulu ya!</p>
                    </div>
                ) : (
                    docs.map((doc, idx) => (
                        <div
                            key={`${doc.name}-${idx}`}
                            className="flex items-center gap-2.5 p-2.5 rounded-xl
                bg-white dark:bg-stone-800 border border-stone-100 dark:border-stone-700
                hover:border-stone-200 dark:hover:border-stone-600 group transition-all"
                        >
                            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                                <FileText size={14} className="text-red-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-stone-700 dark:text-stone-200 truncate">{doc.name}</p>
                                <p className="text-[10px] text-stone-400 dark:text-stone-500">{doc.size_kb} KB</p>
                            </div>
                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all">
                                <button
                                    onClick={() => setPreview(doc)}
                                    className="p-1 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30
                    text-stone-400 hover:text-blue-500 transition-all"
                                    title="Preview"
                                >
                                    <Eye size={13} />
                                </button>
                                <button
                                    onClick={() => onDelete(doc.name)}
                                    className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30
                    text-stone-400 hover:text-red-500 transition-all"
                                    title="Hapus"
                                >
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {preview && (
                <DocPreviewModal doc={preview} onClose={() => setPreview(null)} />
            )}
        </>
    );
}