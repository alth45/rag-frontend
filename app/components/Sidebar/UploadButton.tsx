// components/Sidebar/UploadButton.tsx — tombol upload PDF

import { useRef } from "react";
import { Upload } from "lucide-react";

type Props = {
    onUpload: (file: File) => void;
    uploading: boolean;
};

export function UploadButton({ onUpload, uploading }: Props) {
    const fileRef = useRef<HTMLInputElement>(null);

    return (
        <div className="p-4 border-b border-stone-200">
            <input
                ref={fileRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                        onUpload(file);
                        e.target.value = ""; // reset supaya file yang sama bisa diupload lagi
                    }
                }}
            />
            <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl
          bg-amber-400 hover:bg-amber-500 active:bg-amber-600 text-stone-900 font-semibold
          text-sm transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
                <Upload size={15} />
                {uploading ? "Mengupload..." : "Upload PDF"}
            </button>
        </div>
    );
}