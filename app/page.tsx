"use client";

import { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ChatArea } from "@/components/Chat";
import { Toast } from "@/components/ui/Toast";
import { fetchDocuments, fetchHealth } from "@/lib/api/documents";
import { resetChatSession } from "@/lib/api/chat";
import {
  loadSessions, createSession, renameSession, deleteSession,
} from "@/lib/sessionsStorage";
import { useDarkMode } from "@/lib/userDarkMode";
import type { Document, Session } from "@/lib/types";

export default function Home() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [ragReady, setRagReady] = useState(false);
  const [docCount, setDocCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const { dark, toggle: toggleDark } = useDarkMode();

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;

  const refreshData = useCallback(async () => {
    try {
      const [documents, health] = await Promise.all([fetchDocuments(), fetchHealth()]);
      setDocs(documents);
      setRagReady(health.rag_ready && health.document_count > 0);
      setDocCount(health.document_count);
    } catch { }
  }, []);

  function refreshSessions() {
    setSessions(loadSessions());
  }

  function handleNewSession() {
    const session = createSession(docs.map((d) => d.name));
    refreshSessions();
    setActiveSessionId(session.id);
  }

  function handleSelectSession(id: string) { setActiveSessionId(id); }

  function handleRenameSession(id: string, title: string) {
    renameSession(id, title);
    refreshSessions();
  }

  function handleDeleteSession(id: string) {
    deleteSession(id);
    refreshSessions();
    if (activeSessionId === id) {
      const remaining = loadSessions();
      setActiveSessionId(remaining[0]?.id ?? null);
    }
  }

  async function handleResetMemory() {
    if (!activeSession) return;
    await resetChatSession(activeSession.id);
    handleNewSession();
    showToast("🗑️ Memory chat direset");
  }

  useEffect(() => {
    // Init sessions dari localStorage
    const existing = loadSessions();
    if (existing.length > 0) {
      setSessions(existing);
      setActiveSessionId(existing[0].id);
    } else {
      const session = createSession([]);
      setSessions([session]);
      setActiveSessionId(session.id);
    }

    // Fetch docs + health dari backend — retry sampai berhasil
    // (backend mungkin belum selesai startup saat page pertama load)
    let retries = 0;
    const MAX_RETRIES = 10;

    async function initData() {
      try {
        const [documents, health] = await Promise.all([fetchDocuments(), fetchHealth()]);
        setDocs(documents);
        setRagReady(health.rag_ready && health.document_count > 0);
        setDocCount(health.document_count);
      } catch {
        if (retries < MAX_RETRIES) {
          retries++;
          setTimeout(initData, 1500);   // retry tiap 1.5s sampai backend ready
        }
      }
    }

    initData();
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  return (
    <div className="flex h-screen font-sans overflow-hidden bg-stone-100 dark:bg-stone-950">
      <Sidebar
        docs={docs}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onDocsChange={refreshData}
        onNewSession={handleNewSession}
        onSelectSession={handleSelectSession}
        onRenameSession={handleRenameSession}
        onDeleteSession={handleDeleteSession}
        onResetMemory={handleResetMemory}
        onToast={showToast}
      />
      <ChatArea
        key={activeSessionId ?? "empty"}
        session={activeSession}
        hasDocs={docs.length > 0}
        ragReady={ragReady}
        docCount={docCount}
        dark={dark}
        onToggleDark={toggleDark}
        onToast={showToast}
        onSessionUpdate={refreshSessions}
      />
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}