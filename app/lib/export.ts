// lib/export.ts — export percakapan ke file .md atau .txt

import type { Message, Session } from "@/lib/types";

function formatMessages(messages: Message[], format: "md" | "txt"): string {
    const lines: string[] = [];

    for (const msg of messages) {
        if (msg.streaming) continue;

        if (format === "md") {
            const role = msg.role === "user" ? "**Kamu**" : "**AI**";
            lines.push(`### ${role}\n`);
            lines.push(msg.content);
            if (msg.sources?.length) {
                const srcs = msg.sources
                    .map((s) => `- ${s.file} hal. ${s.page}`)
                    .join("\n");
                lines.push(`\n*Sumber:*\n${srcs}`);
            }
            lines.push("\n---\n");
        } else {
            const role = msg.role === "user" ? "Kamu" : "AI";
            lines.push(`[${role}]`);
            lines.push(msg.content);
            if (msg.sources?.length) {
                const srcs = msg.sources.map((s) => `  - ${s.file} hal. ${s.page}`).join("\n");
                lines.push(`Sumber:\n${srcs}`);
            }
            lines.push("");
        }
    }

    return lines.join("\n");
}

export function exportChat(session: Session, format: "md" | "txt") {
    const header =
        format === "md"
            ? `# ${session.title}\n\n*Diekspor: ${new Date().toLocaleString("id-ID")}*\n\n---\n\n`
            : `${session.title}\nDiekspor: ${new Date().toLocaleString("id-ID")}\n${"=".repeat(40)}\n\n`;

    const body = formatMessages(session.messages, format);
    const content = header + body;
    const mime = format === "md" ? "text/markdown" : "text/plain";
    const ext = format === "md" ? ".md" : ".txt";

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${session.title.replace(/[^a-zA-Z0-9\s]/g, "").trim() || "chat"}${ext}`;
    a.click();
    URL.revokeObjectURL(url);
}