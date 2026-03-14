// components/ui/IndexingProgress.tsx — progress bar upload+indexing via SSE

"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { API_URL } from "@/lib/constants";

type Step = { message: string; pct: number; event: string };

type Props = {
    file: File;
    onDone: () => void;
    onError: (msg: string) => void;
};

export function IndexingProgress({ file, onDone, onError }: Props) {
    const [step, setStep] = useState<Step>({ message: "Memulai upload…", pct: 0, event: "saving" });
    const [done, setDone] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const formData = new FormData();
        formData.append("file", file);

        const ctrl = new AbortController();

        (async () => {
            try {
                const res = await fetch(`${API_URL}/documents/upload/stream`, {
                    method: "POST",
                    body: formData,
                    signal: ctrl.signal,
                });

                const reader = res.body!.getReader();
                const decoder = new TextDecoder();
                let buf = "";

                while (true) {
                    const { value, done: streamDone } = await reader.read();
                    if (streamDone) break;

                    buf += decoder.decode(value, { stream: true });
                    const parts = buf.split("\n\n");
                    buf = parts.pop() ?? "";

                    for (const part of parts) {
                        const line = part.trim();
                        if (!line.startsWith("data:")) continue;
                        try {
                            const data: Step = JSON.parse(line.slice(5).trim());
                            setStep(data);
                            if (data.event === "done") {
                                setDone(true);
                                setTimeout(onDone, 1200);
                            } else if (data.event === "error") {
                                setError(data.message);
                                onError(data.message);
                            }
                        } catch { }
                    }
                }
            } catch (e: any) {
                if (e.name !== "AbortError") {
                    const msg = "Upload gagal — cek koneksi ke backend";
                    setError(msg);
                    onError(msg);
                }
            }
        })();

        return () => ctrl.abort();
    }, []);

    return (
        <div className="mx-4 mb-3 p-3 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 shadow-sm">
            {/* Status icon + message */}
            <div className="flex items-center gap-2 mb-2">
                {error ? (
                    <XCircle size={14} className="text-red-500 flex-shrink-0" />
                ) : done ? (
                    <CheckCircle size={14} className="text-emerald-500 flex-shrink-0" />
                ) : (
                    <Loader2 size={14} className="text-amber-500 animate-spin flex-shrink-0" />
                )}
                <p className="text-xs text-stone-600 dark:text-stone-300 truncate">
                    {error ?? step.message}
                </p>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 w-full rounded-full bg-stone-100 dark:bg-stone-700 overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-500
            ${error ? "bg-red-400" : done ? "bg-emerald-400" : "bg-amber-400"}`}
                    style={{ width: `${error ? 100 : step.pct}%` }}
                />
            </div>

            {/* Filename */}
            <p className="mt-1.5 text-[10px] text-stone-400 truncate">{file.name}</p>
        </div>
    );
}