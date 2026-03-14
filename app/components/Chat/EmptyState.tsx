// components/Chat/EmptyState.tsx — tampilan awal saat belum ada pesan

import { SUGGESTION_PROMPTS } from "@/lib/constants";

type Props = {
    hasDocs: boolean;
    onSelectSuggestion: (text: string) => void;
};

export function EmptyState({ hasDocs, onSelectSuggestion }: Props) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center pb-16">
            <div className="w-16 h-16 rounded-3xl bg-amber-400 flex items-center justify-center mb-4 shadow-lg">
                <span className="text-2xl font-black text-stone-900">R</span>
            </div>
            <h2 className="text-xl font-bold text-stone-800 mb-1">Halo! Mau tanya apa?</h2>
            <p className="text-sm text-stone-400 max-w-xs">
                Upload PDF dulu di sidebar kiri, lalu tanya apa saja dari isi dokumen lo.
            </p>

            {hasDocs && (
                <div className="mt-4 flex flex-wrap gap-2 justify-center max-w-sm">
                    {SUGGESTION_PROMPTS.map((s) => (
                        <button
                            key={s}
                            onClick={() => onSelectSuggestion(s)}
                            className="px-3 py-1.5 text-xs rounded-full border border-stone-200 bg-white
                hover:bg-stone-50 text-stone-600 transition-all"
                        >
                            {s}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}