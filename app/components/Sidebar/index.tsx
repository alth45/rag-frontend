// components/Sidebar/index.tsx

"use client";

import { useState } from "react";
import { RotateCcw, BarChart2 } from "lucide-react";
import { UploadButton } from "./UploadButton";
import { DocumentList } from "./DocumentList";
import { SessionList } from "./SessionsList";
import { DocStatsModal } from "./DocStatsModal";
import { IndexingProgress } from "@/components/ui/IndexingProgress";
import { deleteDocument } from "@/lib/api/documents";
import { resetChatSession } from "@/lib/api/chat";
import type { Document, Session } from "@/lib/types";

type Props = {
    docs: Document[];
    sessions: Session[];
    activeSessionId: string | null;
    onDocsChange: () => void;
    onNewSession: () => void;
    onSelectSession: (id: string) => void;
    onRenameSession: (id: string, title: string) => void;
    onDeleteSession: (id: string) => void;
    onResetMemory: () => void;
    onToast: (msg: string) => void;
};

type Tab = "docs" | "history";

export function Sidebar({
    docs, sessions, activeSessionId,
    onDocsChange, onNewSession, onSelectSession,
    onRenameSession, onDeleteSession, onResetMemory, onToast,
}: Props) {
    const [tab, setTab] = useState<Tab>("docs");
    const [uploadingFile, setUploadingFile] = useState<File | null>(null);
    const [showStats, setShowStats] = useState(false);

    function handleUpload(file: File) { setUploadingFile(file); }

    function handleIndexingDone() {
        setUploadingFile(null);
        onDocsChange();
        onToast("✅ Dokumen berhasil diindeks!");
    }

    function handleIndexingError(msg: string) {
        setUploadingFile(null);
        onToast(`❌ ${msg}`);
    }

    async function handleDelete(name: string) {
        try {
            await deleteDocument(name);
            onToast(`🗑️ ${name} dihapus`);
            onDocsChange();
        } catch {
            onToast("❌ Gagal menghapus dokumen");
        }
    }

    function handleResetMemory() {
        onResetMemory();
        onToast("🗑️ Memory chat direset");
    }

    return (
        <>
            <aside className="w-72 flex-shrink-0 bg-stone-50 dark:bg-stone-900 border-r border-stone-200 dark:border-stone-700 flex flex-col h-full">
                {/* Branding */}
                <div className="p-5 border-b border-stone-200 dark:border-stone-700">
                    <div className="flex items-center gap-2.5 mb-1">
                        <div className="w-7 h-7 rounded-xl bg-amber-400 flex items-center justify-center">
                            <span className="text-xs font-black text-stone-900">R</span>
                        </div>
                        <span className="font-bold text-stone-900 dark:text-stone-100 tracking-tight text-lg">RAG Chat</span>
                    </div>
                    <p className="text-xs text-stone-400 dark:text-stone-500 ml-9">Powered by Gemini + LangChain</p>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-stone-200 dark:border-stone-700">
                    {(["docs", "history"] as Tab[]).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={`flex-1 py-2.5 text-xs font-semibold transition-all
                ${tab === t
                                    ? "text-stone-900 dark:text-stone-100 border-b-2 border-amber-400 bg-white dark:bg-stone-800"
                                    : "text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
                                }`}
                        >
                            {t === "docs" ? "📄 Dokumen" : "🕘 Riwayat"}
                        </button>
                    ))}
                </div>

                {/* Tab content */}
                {tab === "docs" ? (
                    <>
                        <UploadButton onUpload={handleUpload} uploading={!!uploadingFile} />
                        {uploadingFile && (
                            <IndexingProgress
                                file={uploadingFile}
                                onDone={handleIndexingDone}
                                onError={handleIndexingError}
                            />
                        )}
                        <DocumentList docs={docs} onDelete={handleDelete} />
                        <div className="p-4 border-t border-stone-200 dark:border-stone-700 space-y-2">
                            {/* Stats button */}
                            {docs.length > 0 && (
                                <button
                                    onClick={() => setShowStats(true)}
                                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl
                    border border-stone-200 dark:border-stone-700
                    hover:bg-stone-100 dark:hover:bg-stone-800
                    text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200
                    text-xs font-medium transition-all"
                                >
                                    <BarChart2 size={13} />
                                    Statistik Dokumen
                                </button>
                            )}
                            <button
                                onClick={handleResetMemory}
                                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl
                  border border-stone-200 dark:border-stone-700
                  hover:bg-stone-100 dark:hover:bg-stone-800
                  text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200
                  text-xs font-medium transition-all"
                            >
                                <RotateCcw size={13} />
                                Reset Memory Chat
                            </button>
                        </div>
                    </>
                ) : (
                    <SessionList
                        sessions={sessions}
                        activeId={activeSessionId}
                        onSelect={onSelectSession}
                        onNew={onNewSession}
                        onRename={onRenameSession}
                        onDelete={onDeleteSession}
                    />
                )}
            </aside>

            {showStats && <DocStatsModal onClose={() => setShowStats(false)} />}
        </>
    );
}