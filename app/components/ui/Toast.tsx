// components/ui/Toast.tsx

import { X } from "lucide-react";

type Props = {
    message: string;
    onClose: () => void;
};

export function Toast({ message, onClose }: Props) {
    return (
        <div
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50
        bg-stone-900 text-white text-sm px-4 py-2.5 rounded-2xl shadow-xl
        animate-fade-in-up flex items-center gap-2"
        >
            {message}
            <button onClick={onClose}>
                <X size={14} />
            </button>
        </div>
    );
}