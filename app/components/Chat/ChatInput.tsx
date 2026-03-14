// components/Chat/ChatInput.tsx — textarea + tombol kirim

import { useEffect, useRef } from "react";
import { Send } from "lucide-react";

type Props = {
    value: string;
    onChange: (val: string) => void;
    onSend: () => void;
    disabled: boolean;
    hasDocs: boolean;
};

export function ChatInput({ value, onChange, onSend, disabled, hasDocs }: Props) {
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.style.height = "auto";
            inputRef.current.style.height =
                Math.min(inputRef.current.scrollHeight, 120) + "px";
        }
    }, [value]);

    // Expose focus untuk dipakai parent (setelah send)
    useEffect(() => {
        if (!disabled) inputRef.current?.focus();
    }, [disabled]);

    function handleKey(e: React.KeyboardEvent) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSend();
        }
    }

    return (
        <div className="bg-white border-t border-stone-200 px-6 py-4 flex-shrink-0">
            <div className="flex items-end gap-3 max-w-3xl mx-auto">
                <textarea
                    ref={inputRef}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyDown={handleKey}
                    placeholder={
                        !hasDocs
                            ? "Upload dokumen dulu ya..."
                            : "Ketik pertanyaan lo... (Enter untuk kirim)"
                    }
                    disabled={disabled || !hasDocs}
                    rows={1}
                    className="flex-1 resize-none rounded-2xl border border-stone-200 bg-stone-50
            px-4 py-3 text-sm text-stone-800 placeholder:text-stone-400
            focus:outline-none focus:border-amber-400 focus:bg-white transition-all
            disabled:opacity-50 disabled:cursor-not-allowed leading-relaxed"
                    style={{ minHeight: "44px", maxHeight: "120px" }}
                />
                <button
                    onClick={onSend}
                    disabled={disabled || !value.trim() || !hasDocs}
                    className="w-11 h-11 rounded-2xl bg-stone-800 hover:bg-stone-700 active:bg-stone-900
            flex items-center justify-center flex-shrink-0 transition-all
            disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                >
                    <Send size={16} className="text-white" />
                </button>
            </div>
            <p className="text-[10px] text-stone-400 text-center mt-2">
                Shift+Enter untuk baris baru · Enter untuk kirim
            </p>
        </div>
    );
}