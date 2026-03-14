// components/ui/StatusBadge.tsx — indikator status RAG di header

type Props = {
    ragReady: boolean;
    docCount: number;
};

export function StatusBadge({ ragReady, docCount }: Props) {
    const label = ragReady
        ? "RAG Aktif"
        : docCount === 0
            ? "Belum Ada Dokumen"
            : "RAG Belum Siap";

    return (
        <div className="flex items-center gap-2">
            <span
                className={`w-2 h-2 rounded-full animate-pulse ${ragReady ? "bg-emerald-400" : "bg-red-400"
                    }`}
            />
            <span className="text-xs text-stone-500">{label}</span>
        </div>
    );
}