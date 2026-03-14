// components/Chat/MessageList.tsx — scrollable list of messages

import { useEffect, useRef } from "react";
import { ChatBubble } from "./ChatBubble";
import { EmptyState } from "./EmptyState";
import type { Message } from "@/lib/types";

type Props = {
    messages: Message[];
    hasDocs: boolean;
    onSelectSuggestion: (text: string) => void;
};

export function MessageList({ messages, hasDocs, onSelectSuggestion }: Props) {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    return (
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
            {messages.length === 0 ? (
                <EmptyState hasDocs={hasDocs} onSelectSuggestion={onSelectSuggestion} />
            ) : (
                messages.map((msg) => (
                    <ChatBubble
                        key={msg.id}
                        msg={msg}
                        onSelectSuggestion={onSelectSuggestion}
                    />
                ))
            )}
            <div ref={bottomRef} />
        </div>
    );
}