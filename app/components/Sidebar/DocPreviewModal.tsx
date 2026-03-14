// components/Sidebar/DocPreviewModal.tsx — modal preview dokumen PDF

"use client";

import { X, FileText, ExternalLink } from "lucide-react";
import { API_URL } from "@/lib/constants";
import type { Document } from "@/lib/types";

type Props = {
    doc: Document;
    onClose: () => void;
};

export function DocPreviewModal({ doc, onClose }: Props) {
    const pdfUrl = `${API_URL}/documents/file/${encodeURIComponent(doc.name)}`;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-3xl h-[80vh] bg-white dark:bg-stone-900 rounded-2xl
          shadow-2xl flex flex-col overflow-hidden border border-stone-200 dark:border-stone-700"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-stone-200 dark:border-stone-700 flex-shrink-0">
                    <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
                        <FileText size={16} className="text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-stone-800 dark:text-stone-100 truncate">{doc.name}</p>
                        <p className="text-xs text-stone-400">{doc.size_kb} KB</p>
                    </div>
                    <a
                        href={pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-all"
                        title="Buka di tab baru"
                    >
                        <ExternalLink size={15} />
                    </a>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-all"
                    >
                        <X size={15} />
                    </button>
                </div>

                {/* PDF iframe */}
                <iframe
                    src={pdfUrl}
                    className="flex-1 w-full"
                    title={doc.name}
                />
            </div>
        </div>
    );
}