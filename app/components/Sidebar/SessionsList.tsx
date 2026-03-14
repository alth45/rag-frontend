// components/Sidebar/SessionList.tsx — list sesi + search

"use client";

import { useState, useMemo, JSX } from "react";
import { MessageSquare, Pencil, Trash2, Check, X, Plus, Search } from "lucide-react";
import type { Session } from "@/lib/types";

type Props = {
    sessions: Session[];
    activeId: string | null;
    onSelect: (id: string) => void;
    onNew: () => void;
    onRename: (id: string, title: string) => void;
    onDelete: (id: string) => void;
};

export function SessionList({ sessions, activeId, onSelect, onNew, onRename, onDelete }: Props) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingTitle, setEditingTitle] = useState("");
    const [query, setQuery] = useState("");

    // Filter + highlight
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return sessions;
        return sessions.filter(
            (s) =>
                s.title.toLowerCase().includes(q) ||
                s.messages.some((m) => m.content.toLowerCase().includes(q))
        );
    }, [sessions, query]);

    function highlight(text: string): JSX.Element {
        if (!query.trim()) return <>{text}</>;
        const q = query.trim();
        const idx = text.toLowerCase().indexOf(q.toLowerCase());
        if (idx === -1) return <>{text}</>;
        return (
            <>
                {text.slice(0, idx)}
                <mark className="bg-amber-200 dark:bg-amber-700 text-stone-900 dark:text-stone-100 rounded px-0.5">
                    {text.slice(idx, idx + q.length)}
                </mark>
                {text.slice(idx + q.length)}
            </>
        );
    }

    function startEdit(session: Session, e: React.MouseEvent) {
        e.stopPropagation();
        setEditingId(session.id);
        setEditingTitle(session.title);
    }

    function commitEdit(id: string) {
        onRename(id, editingTitle);
        setEditingId(null);
    }

    function cancelEdit() { setEditingId(null); }

    function handleEditKey(e: React.KeyboardEvent, id: string) {
        if (e.key === "Enter") commitEdit(id);
        if (e.key === "Escape") cancelEdit();
    }

    function formatDate(iso: string) {
        return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    }

    return (
        <div className="flex flex-col flex-1 min-h-0">
            {/* Header + New */}
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
                <p className="text-[11px] font-semibold text-stone-400 dark:text-stone-500 uppercase tracking-wider">
                    Riwayat ({sessions.length}/10)
                </p>
                <button
                    onClick={onNew}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium
            text-stone-500 hover:text-stone-800 dark:hover:text-stone-200
            hover:bg-stone-200 dark:hover:bg-stone-700 transition-all"
                >
                    <Plus size={11} /> Baru
                </button>
            </div>

            {/* Search bar */}
            {sessions.length > 0 && (
                <div className="px-4 pb-2">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl
            bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        <Search size={12} className="text-stone-400 flex-shrink-0" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari riwayat…"
                            className="flex-1 text-xs bg-transparent outline-none
                text-stone-700 dark:text-stone-200
                placeholder:text-stone-400 dark:placeholder:text-stone-500"
                        />
                        {query && (
                            <button onClick={() => setQuery("")}>
                                <X size={11} className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-300" />
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* List */}
            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-1">
                {sessions.length === 0 ? (
                    <div className="text-center py-6">
                        <MessageSquare size={24} className="mx-auto text-stone-300 dark:text-stone-600 mb-2" />
                        <p className="text-xs text-stone-400 dark:text-stone-500">Belum ada riwayat chat</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-6">
                        <Search size={20} className="mx-auto text-stone-300 dark:text-stone-600 mb-2" />
                        <p className="text-xs text-stone-400 dark:text-stone-500">
                            Tidak ada hasil untuk <strong>"{query}"</strong>
                        </p>
                    </div>
                ) : (
                    filtered.map((session) => (
                        <div
                            key={session.id}
                            onClick={() => onSelect(session.id)}
                            className={`group relative flex flex-col gap-0.5 px-3 py-2.5 rounded-xl cursor-pointer transition-all
                ${activeId === session.id
                                    ? "bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700"
                                    : "hover:bg-stone-100 dark:hover:bg-stone-800 border border-transparent"
                                }`}
                        >
                            {/* Title */}
                            {editingId === session.id ? (
                                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                    <input
                                        autoFocus
                                        value={editingTitle}
                                        onChange={(e) => setEditingTitle(e.target.value)}
                                        onKeyDown={(e) => handleEditKey(e, session.id)}
                                        className="flex-1 text-xs bg-white dark:bg-stone-700 border border-amber-300 rounded-lg
                      px-2 py-0.5 outline-none text-stone-800 dark:text-stone-100"
                                    />
                                    <button onClick={() => commitEdit(session.id)} className="p-0.5 text-emerald-500 hover:text-emerald-700">
                                        <Check size={13} />
                                    </button>
                                    <button onClick={cancelEdit} className="p-0.5 text-stone-400 hover:text-stone-600">
                                        <X size={13} />
                                    </button>
                                </div>
                            ) : (
                                <p className="text-xs font-medium text-stone-700 dark:text-stone-200 truncate pr-12">
                                    {highlight(session.title)}
                                </p>
                            )}

                            {/* Meta */}
                            <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-stone-400 dark:text-stone-500">
                                    {session.messages.filter((m) => m.role === "user").length} pertanyaan
                                </span>
                                <span className="text-[10px] text-stone-300 dark:text-stone-600">·</span>
                                <span className="text-[10px] text-stone-400 dark:text-stone-500">
                                    {formatDate(session.updatedAt)}
                                </span>
                            </div>

                            {/* Matched message preview kalau search aktif */}
                            {query.trim() && editingId !== session.id && (() => {
                                const match = session.messages.find(
                                    (m) => m.content.toLowerCase().includes(query.toLowerCase())
                                );
                                if (!match) return null;
                                const preview = match.content.slice(0, 80);
                                return (
                                    <p className="text-[10px] text-stone-400 dark:text-stone-500 italic truncate mt-0.5">
                                        {highlight(preview)}{match.content.length > 80 ? "…" : ""}
                                    </p>
                                );
                            })()}

                            {/* Action buttons */}
                            {editingId !== session.id && (
                                <div className="absolute right-2 top-2 flex items-center gap-0.5
                  opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => startEdit(session, e)}
                                        className="p-1 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-700
                      text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
                                    >
                                        <Pencil size={11} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onDelete(session.id); }}
                                        className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30
                      text-stone-400 hover:text-red-500"
                                    >
                                        <Trash2 size={11} />
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}