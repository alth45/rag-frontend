// lib/api/chat.ts — fetch call untuk chat streaming dan reset session

import { API_URL } from "@/lib/constants";
import type { Source } from "@/lib/types";

export type StreamEvent =
    | { type: "token"; content: string }
    | { type: "sources"; content: Source[] }
    | { type: "model"; model: "gemini" | "qwen"; reason: string }
    | { type: "done"; model?: "gemini" | "qwen" }
    | { type: "error"; content: string };

/**
 * Kirim pertanyaan ke backend dan return async generator dari SSE events.
 * Usage:
 *   for await (const event of streamChat(question, sessionId)) { ... }
 */
export async function* streamChat(
    question: string,
    sessionId: string
): AsyncGenerator<StreamEvent> {
    const resp = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, session_id: sessionId }),
    });

    if (!resp.body) throw new Error("Response tidak punya body");

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
                yield JSON.parse(line.slice(6)) as StreamEvent;
            } catch {
                // Skip malformed event
            }
        }
    }
}

export async function resetChatSession(sessionId: string): Promise<void> {
    await fetch(`${API_URL}/chat/reset?session_id=${sessionId}`, {
        method: "POST",
    });
}

export async function fetchSuggestions(
    question: string,
    answer: string
): Promise<string[]> {
    try {
        const res = await fetch(`${API_URL}/chat/suggestions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, answer }),
        });
        if (!res.ok) return [];
        const data = await res.json();
        return data.suggestions ?? [];
    } catch {
        return [];
    }
}