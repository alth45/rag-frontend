// components/Chat/ChatBubble.tsx

"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check, Terminal, Zap, Sparkles } from "lucide-react";
import { TypingDots } from "@/components/ui/TypingDots";
import { SourceTooltip } from "@/components/ui/SourceTooltip";
import { SuggestionChips } from "./SuggestionChips";
import type { Message } from "@/lib/types";

// ── Code block component (karbon-style) ─────────────────────
function CodeBlock({
    language,
    code,
}: {
    language: string;
    code: string;
}) {
    const [copied, setCopied] = useState(false);

    async function handleCopy() {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    const lang = language || "text";

    return (
        <div className="my-3 rounded-xl overflow-hidden border border-stone-700 shadow-lg text-left not-prose">
            {/* Header bar */}
            <div className="flex items-center justify-between px-4 py-2 bg-[#1e1e1e]">
                <div className="flex items-center gap-2">
                    {/* Traffic lights */}
                    <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                    <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
                    <span className="w-3 h-3 rounded-full bg-[#28c840]" />
                    <div className="flex items-center gap-1.5 ml-2">
                        <Terminal size={11} className="text-stone-400" />
                        <span className="text-[11px] font-mono text-stone-400 lowercase">{lang}</span>
                    </div>
                </div>
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium
            bg-stone-700 hover:bg-stone-600 text-stone-300 hover:text-white transition-all"
                >
                    {copied
                        ? <><Check size={11} className="text-emerald-400" /> Tersalin!</>
                        : <><Copy size={11} /> Salin</>
                    }
                </button>
            </div>

            {/* Code */}
            <SyntaxHighlighter
                language={lang}
                style={vscDarkPlus}
                showLineNumbers
                wrapLongLines={false}
                customStyle={{
                    margin: 0,
                    borderRadius: 0,
                    fontSize: "0.8rem",
                    lineHeight: "1.6",
                    padding: "1rem 1.25rem",
                    background: "#1e1e1e",
                    maxHeight: "500px",
                    overflowY: "auto",
                }}
                lineNumberStyle={{
                    minWidth: "2.5em",
                    paddingRight: "1em",
                    color: "#4a4a4a",
                    userSelect: "none",
                }}
            >
                {code.trimEnd()}
            </SyntaxHighlighter>
        </div>
    );
}

// ── Main bubble ───────────────────────────────────────────────
type Props = {
    msg: Message;
    onSelectSuggestion: (text: string) => void;
};

export function ChatBubble({ msg, onSelectSuggestion }: Props) {
    const isUser = msg.role === "user";
    const [copied, setCopied] = useState(false);

    async function handleCopy() {
        await navigator.clipboard.writeText(msg.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    return (
        <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} group`}>
            {/* Avatar */}
            <div
                className={`w-8 h-8 rounded-2xl flex-shrink-0 flex items-center justify-center text-sm font-bold shadow-sm
          ${isUser
                        ? "bg-stone-800 dark:bg-stone-600 text-stone-100"
                        : "bg-amber-400 text-stone-900"
                    }`}
            >
                {isUser ? "U" : "AI"}
            </div>

            {/* Bubble + Sources */}
            <div className={`max-w-[80%] space-y-2 flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                <div className="relative w-full">
                    <div
                        className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm w-full
              ${isUser
                                ? "bg-stone-800 dark:bg-stone-700 text-stone-100 rounded-tr-sm"
                                : "bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 border border-stone-100 dark:border-stone-700 rounded-tl-sm"
                            }`}
                    >
                        {msg.streaming && !msg.content ? (
                            <TypingDots />
                        ) : isUser ? (
                            <span className="whitespace-pre-wrap">{msg.content}</span>
                        ) : (
                            <div className="prose prose-sm prose-stone dark:prose-invert max-w-none
                  prose-p:my-1.5 prose-p:leading-relaxed
                  prose-strong:font-semibold
                  prose-ul:my-1 prose-ul:pl-4
                  prose-ol:my-1 prose-ol:pl-4
                  prose-li:my-0.5
                  prose-headings:font-bold
                  prose-h1:text-base prose-h2:text-sm prose-h3:text-sm
                  prose-code:bg-stone-100 dark:prose-code:bg-stone-700
                  prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
                  prose-code:text-[0.78rem] prose-code:font-mono
                  prose-code:text-rose-600 dark:prose-code:text-rose-400
                  prose-pre:p-0 prose-pre:bg-transparent prose-pre:rounded-none">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        code({ node, className, children, ...props }: any) {
                                            const match = /language-(\w+)/.exec(className || "");
                                            const isBlock = !props.inline && (match || String(children).includes("\n"));

                                            if (isBlock) {
                                                return (
                                                    <CodeBlock
                                                        language={match ? match[1] : ""}
                                                        code={String(children).replace(/\n$/, "")}
                                                    />
                                                );
                                            }

                                            // Inline code
                                            return (
                                                <code
                                                    className="bg-stone-100 dark:bg-stone-700 px-1.5 py-0.5 rounded
                            text-[0.78rem] font-mono text-rose-600 dark:text-rose-400"
                                                    {...props}
                                                >
                                                    {children}
                                                </code>
                                            );
                                        },
                                    }}
                                >
                                    {msg.content}
                                </ReactMarkdown>
                            </div>
                        )}
                        {msg.streaming && msg.content && (
                            <span className="inline-block w-0.5 h-4 bg-amber-500 animate-pulse ml-0.5 align-middle" />
                        )}
                    </div>

                    {/* Copy button bubble */}
                    {!isUser && !msg.streaming && msg.content && (
                        <button
                            onClick={handleCopy}
                            className="absolute -top-2 -right-2 p-1.5 rounded-xl bg-white dark:bg-stone-700
                border border-stone-200 dark:border-stone-600 shadow-sm
                opacity-0 group-hover:opacity-100 transition-all
                text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                            title="Salin semua teks"
                        >
                            {copied ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                        </button>
                    )}
                </div>

                {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1 px-1">
                        {msg.sources.map((s, i) => (
                            <SourceTooltip key={i} source={s} />
                        ))}
                    </div>
                )}

                {/* Model badge — tampil kalau bukan Gemini atau kalau perlu info */}
                {!isUser && !msg.streaming && msg.model && (
                    <div className="px-1">
                        {msg.model === "qwen" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                text-[10px] font-semibold
                bg-violet-100 dark:bg-violet-900/30
                text-violet-700 dark:text-violet-300
                border border-violet-200 dark:border-violet-700">
                                <Zap size={9} className="fill-current" />
                                Qwen2.5-7B · Fallback
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                text-[10px] font-semibold
                bg-blue-50 dark:bg-blue-900/30
                text-blue-600 dark:text-blue-300
                border border-blue-100 dark:border-blue-800">
                                <Sparkles size={9} />
                                Gemini 2.5 Flash
                            </span>
                        )}
                    </div>
                )}

                {!isUser && msg.suggestions && (
                    <SuggestionChips
                        suggestions={msg.suggestions}
                        onSelect={onSelectSuggestion}
                    />
                )}
            </div>
        </div>
    );
}