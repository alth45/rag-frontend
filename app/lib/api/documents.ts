// lib/api/documents.ts — semua fetch call yang berkaitan dengan dokumen PDF

import { API_URL } from "@/lib/constants";
import type { Document, HealthStatus } from "@/lib/types";

export async function fetchDocuments(): Promise<Document[]> {
    const res = await fetch(`${API_URL}/documents`);
    if (!res.ok) throw new Error("Gagal mengambil daftar dokumen");
    const data = await res.json();

    // Deduplicate by name (safety net)
    const seen = new Set<string>();
    return (data.documents as Document[]).filter((doc) => {
        if (seen.has(doc.name)) return false;
        seen.add(doc.name);
        return true;
    });
}

export async function fetchHealth(): Promise<HealthStatus> {
    const res = await fetch(`${API_URL}/health`);
    if (!res.ok) throw new Error("Gagal mengambil status health");
    return res.json();
}

export async function uploadDocument(file: File): Promise<void> {
    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch(`${API_URL}/documents/upload`, {
        method: "POST",
        body: fd,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.detail ?? "Gagal mengupload dokumen");
}

export async function deleteDocument(filename: string): Promise<void> {
    const res = await fetch(
        `${API_URL}/documents/${encodeURIComponent(filename)}`,
        { method: "DELETE" }
    );
    if (!res.ok) throw new Error("Gagal menghapus dokumen");
}


export type DocStat = {
    name: string;
    size_kb: number;
    pages?: number;
    chunks?: number;
    est_tokens?: number;
    chars?: number;
    error?: string;
};

export type StatsResponse = {
    docs: DocStat[];
    total: {
        files: number;
        pages: number;
        chunks: number;
        est_tokens: number;
        size_kb: number;
    };
};

export async function fetchDocumentStats(): Promise<StatsResponse> {
    const res = await fetch(`${API_URL}/documents/stats`);
    if (!res.ok) throw new Error("Gagal mengambil statistik dokumen");
    return res.json();
}