// lib/sessionStorage.ts — CRUD chat sessions ke localStorage

import type { Session, Message } from "@/lib/types";

const STORAGE_KEY = "rag-sessions";
const MAX_SESSIONS = 10;

// ── Helpers ──────────────────────────────────────────────────

export function genId(): string {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function now(): string {
    return new Date().toISOString();
}

// ── Read ─────────────────────────────────────────────────────

export function loadSessions(): Session[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        return JSON.parse(raw) as Session[];
    } catch {
        return [];
    }
}

export function loadSession(id: string): Session | null {
    return loadSessions().find((s) => s.id === id) ?? null;
}

// ── Write ─────────────────────────────────────────────────────

function saveSessions(sessions: Session[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

export function createSession(docNames: string[]): Session {
    const session: Session = {
        id: genId(),
        title: "Sesi baru",
        docNames,
        messages: [],
        createdAt: now(),
        updatedAt: now(),
    };

    const sessions = [session, ...loadSessions()].slice(0, MAX_SESSIONS);
    saveSessions(sessions);
    return session;
}

export function updateSessionMessages(id: string, messages: Message[]) {
    const sessions = loadSessions().map((s) => {
        if (s.id !== id) return s;

        // Auto-set title dari pertanyaan pertama user (max 50 char)
        const firstUserMsg = messages.find((m) => m.role === "user");
        const title =
            s.title === "Sesi baru" && firstUserMsg
                ? firstUserMsg.content.slice(0, 50) + (firstUserMsg.content.length > 50 ? "…" : "")
                : s.title;

        return { ...s, messages, title, updatedAt: now() };
    });

    saveSessions(sessions);
}

export function renameSession(id: string, title: string) {
    const sessions = loadSessions().map((s) =>
        s.id === id ? { ...s, title: title.trim() || "Sesi baru", updatedAt: now() } : s
    );
    saveSessions(sessions);
}

export function deleteSession(id: string) {
    saveSessions(loadSessions().filter((s) => s.id !== id));
}

export function clearAllSessions() {
    localStorage.removeItem(STORAGE_KEY);
}