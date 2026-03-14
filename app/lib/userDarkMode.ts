// lib/useDarkMode.ts — dark mode toggle, simpan ke localStorage

import { useState, useEffect } from "react";

export function useDarkMode() {
    const [dark, setDark] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem("rag-dark-mode");
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const initial = saved !== null ? saved === "true" : prefersDark;
        setDark(initial);
        document.documentElement.classList.toggle("dark", initial);
    }, []);

    function toggle() {
        setDark((prev) => {
            const next = !prev;
            localStorage.setItem("rag-dark-mode", String(next));
            document.documentElement.classList.toggle("dark", next);
            return next;
        });
    }

    return { dark, toggle };
}