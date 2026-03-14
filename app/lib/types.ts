// lib/types.ts — semua TypeScript types di satu tempat

export type Source = {
    file: string;
    page: number;
    snippet?: string;
};

export type Message = {
    id: string;
    role: "user" | "assistant";
    content: string;
    sources?: Source[];
    streaming?: boolean;
    model?: string;
    suggestions?: string[];  // follow-up question suggestions
};

export type Document = {
    name: string;
    size_kb: number;
};

export type HealthStatus = {
    status: string;
    rag_ready: boolean;
    document_count: number;
};

export type Session = {
    id: string;
    title: string;           // auto dari pertanyaan pertama, bisa di-rename
    docNames: string[];      // dokumen aktif saat sesi dibuat
    messages: Message[];
    createdAt: string;       // ISO string
    updatedAt: string;       // ISO string
};