// components/Chat/index.tsx

"use client";

import { useState, useEffect } from "react";
import { Download, Moon, Sun } from "lucide-react";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { streamChat, fetchSuggestions } from "@/lib/api/chat";
import { updateSessionMessages } from "@/lib/sessionsStorage";
import { exportChat } from "@/lib/export";
import type { Message, Session } from "@/lib/types";

const uid = () => Math.random().toString(36).slice(2);

type Props = {
    session: Session | null;
    hasDocs: boolean;
    ragReady: boolean;
    docCount: number;
    dark: boolean;
    onToggleDark: () => void;
    onToast: (msg: string) => void;
    onSessionUpdate: () => void;
};

export function ChatArea({
    session, hasDocs, ragReady, docCount,
    dark, onToggleDark, onToast, onSessionUpdate,
}: Props) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [showExport, setShowExport] = useState(false);

    useEffect(() => {
        setMessages(session?.messages ?? []);
        setInput("");
    }, [session?.id]);

    useEffect(() => {
        if (!session || messages.length === 0) return;
        if (messages.some((m) => m.streaming)) return;
        updateSessionMessages(session.id, messages);
        onSessionUpdate();
    }, [messages]);

    function handleSelectSuggestion(text: string) {
        setInput(text);
        setTimeout(() => document.querySelector("textarea")?.focus(), 50);
    }

    function handleExport(format: "md" | "txt") {
        if (!session) return;
        exportChat({ ...session, messages }, format);
        setShowExport(false);
        onToast(`📥 Diekspor sebagai .${format}`);
    }

    async function handleSend() {
        const q = input.trim();
        if (!q || loading || !session) return;

        setInput("");
        setLoading(true);

        const userMsg: Message = { id: uid(), role: "user", content: q };
        const aiMsg: Message = { id: uid(), role: "assistant", content: "", streaming: true };

        setMessages((prev) => [...prev, userMsg, aiMsg]);

        let fullAnswer = "";

        try {
            for await (const event of streamChat(q, session.id)) {
                if (event.type === "token") {
                    fullAnswer += event.content;
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === aiMsg.id ? { ...m, content: m.content + event.content } : m
                        )
                    );
                } else if (event.type === "sources") {
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === aiMsg.id ? { ...m, sources: event.content, streaming: false } : m
                        )
                    );
                } else if (event.type === "done") {
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === aiMsg.id ? { ...m, streaming: false } : m
                        )
                    );
                    fetchSuggestions(q, fullAnswer).then((suggestions) => {
                        if (suggestions.length > 0) {
                            setMessages((prev) =>
                                prev.map((m) =>
                                    m.id === aiMsg.id ? { ...m, suggestions } : m
                                )
                            );
                        }
                    });
                } else if (event.type === "error") {
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === aiMsg.id
                                ? { ...m, content: `❌ Error: ${event.content}`, streaming: false }
                                : m
                        )
                    );
                }
            }
        } catch {
            setMessages((prev) =>
                prev.map((m) =>
                    m.id === aiMsg.id
                        ? { ...m, content: "❌ Gagal konek ke server. Pastikan backend jalan.", streaming: false }
                        : m
                )
            );
        } finally {
            setLoading(false);
        }
    }

    const hasMessages = messages.length > 0;

    return (
        <main className="flex-1 flex flex-col min-w-0 bg-stone-100 dark:bg-stone-950">
            {/* Header */}
            <header className="bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-700
        px-6 py-3.5 flex items-center justify-between flex-shrink-0">
                <div>
                    <h1 className="font-bold text-stone-900 dark:text-stone-100 text-base truncate max-w-xs">
                        {session?.title ?? "Obrolan"}
                    </h1>
                    <p className="text-xs text-stone-400 dark:text-stone-500">Tanya apa saja dari dokumen lo</p>
                </div>

                <div className="flex items-center gap-2">
                    {/* Export dropdown */}
                    {hasMessages && (
                        <div className="relative">
                            <button
                                onClick={() => setShowExport((v) => !v)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium
                  border border-stone-200 dark:border-stone-700
                  hover:bg-stone-50 dark:hover:bg-stone-800
                  text-stone-500 dark:text-stone-400 transition-all"
                            >
                                <Download size={13} />
                                Export
                            </button>
                            {showExport && (
                                <div className="absolute right-0 top-full mt-1 bg-white dark:bg-stone-800
                  border border-stone-200 dark:border-stone-700 rounded-xl shadow-lg z-10 overflow-hidden min-w-[120px]">
                                    {(["md", "txt"] as const).map((fmt) => (
                                        <button
                                            key={fmt}
                                            onClick={() => handleExport(fmt)}
                                            className="w-full px-4 py-2.5 text-left text-xs hover:bg-stone-50
                        dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition-all"
                                        >
                                            .{fmt} {fmt === "md" ? "(Markdown)" : "(Plain text)"}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Dark mode toggle */}
                    <button
                        onClick={onToggleDark}
                        className="p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800
              text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-all"
                        title={dark ? "Mode terang" : "Mode gelap"}
                    >
                        {dark ? <Sun size={16} /> : <Moon size={16} />}
                    </button>

                    <StatusBadge ragReady={ragReady} docCount={docCount} />
                </div>
            </header>

            <MessageList
                messages={messages}
                hasDocs={hasDocs}
                onSelectSuggestion={handleSelectSuggestion}
            />

            <ChatInput
                value={input}
                onChange={setInput}
                onSend={handleSend}
                disabled={loading || !session}
                hasDocs={hasDocs}
            />
        </main>
    );
}