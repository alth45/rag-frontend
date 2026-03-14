// components/Chat/SuggestionChips.tsx — follow-up question chips di bawah bubble AI

import { Sparkles } from "lucide-react";

type Props = {
    suggestions: string[];
    onSelect: (text: string) => void;
};

export function SuggestionChips({ suggestions, onSelect }: Props) {
    if (!suggestions || suggestions.length === 0) return null;

    return (
        <div className="flex flex-col gap-1.5 px-1 mt-1">
            <span className="inline-flex items-center gap-1 text-[10px] text-stone-400 font-medium">
                <Sparkles size={10} />
                Pertanyaan lanjutan
            </span>
            <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s, i) => (
                    <button
                        key={i}
                        onClick={() => onSelect(s)}
                        className="px-3 py-1.5 text-xs rounded-full border border-stone-200 bg-white
              hover:bg-amber-50 hover:border-amber-300 hover:text-amber-900
              text-stone-600 transition-all duration-150 text-left leading-snug"
                    >
                        {s}
                    </button>
                ))}
            </div>
        </div>
    );
}