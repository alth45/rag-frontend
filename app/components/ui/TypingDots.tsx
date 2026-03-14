// components/ui/TypingDots.tsx

export function TypingDots() {
    return (
        <span className="inline-flex gap-1 items-center h-4">
            {[0, 1, 2].map((i) => (
                <span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-current animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.8s" }}
                />
            ))}
        </span>
    );
}