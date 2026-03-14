// components/ui/SourceTooltip.tsx — source badge dengan tooltip teks asli

"use client";

import { useState, useRef, useEffect } from "react";
import { FileText, Quote } from "lucide-react";
import type { Source } from "@/lib/types";

type Props = {
    source: Source;
};

export function SourceTooltip({ source }: Props) {
    const [open, setOpen] = useState(false);
    const [above, setAbove] = useState(false);
    const badgeRef = useRef<HTMLSpanElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);

    // Kalkulasi apakah tooltip harus muncul di atas atau bawah
    useEffect(() => {
        if (!open || !badgeRef.current) return;
        const rect = badgeRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        setAbove(spaceBelow < 220);
    }, [open]);

    // Tutup tooltip saat klik di luar
    useEffect(() => {
        if (!open) return;
        function handleClick(e: MouseEvent) {
            if (
                !badgeRef.current?.contains(e.target as Node) &&
                !tooltipRef.current?.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [open]);

    return (
        <span className="relative inline-flex">
            {/* Badge */}
            <span
                ref={badgeRef}
                onClick={() => setOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px]
          font-medium border cursor-pointer select-none transition-all
          ${open
                        ? "bg-amber-200 border-amber-400 text-amber-900"
                        : "bg-amber-100 border-amber-200 text-amber-800 hover:bg-amber-200 hover:border-amber-300"
                    }`}
            >
                <FileText size={10} />
                {source.file} · hal. {source.page}
            </span>

            {/* Tooltip */}
            {open && source.snippet && (
                <div
                    ref={tooltipRef}
                    className={`absolute z-50 left-0 w-72 rounded-2xl bg-white border border-stone-200
            shadow-xl p-3.5 flex flex-col gap-2
            ${above ? "bottom-full mb-2" : "top-full mt-2"}`}
                >
                    {/* Header */}
                    <div className="flex items-center gap-1.5">
                        <Quote size={12} className="text-amber-500 flex-shrink-0" />
                        <span className="text-[11px] font-semibold text-stone-500 truncate">
                            {source.file} — halaman {source.page}
                        </span>
                    </div>

                    {/* Snippet text */}
                    <p className="text-xs text-stone-700 leading-relaxed line-clamp-6 border-l-2 border-amber-300 pl-2.5 italic">
                        {source.snippet}
                    </p>

                    {/* Arrow indicator */}
                    <div
                        className={`absolute left-4 w-2.5 h-2.5 bg-white border-stone-200 rotate-45
              ${above
                                ? "bottom-[-6px] border-b border-r"
                                : "top-[-6px] border-t border-l"
                            }`}
                    />
                </div>
            )}
        </span>
    );
}