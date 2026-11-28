import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sendChat } from "../utils/api.js";
import { makeTitle, uid } from "../utils/format.js";

const KEY = "aichatbox.chats";

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * All chat state + actions. Conversations are saved automatically to
 * localStorage (swap this for Firebase/MongoDB calls to sync across devices).
 */
export function useChats() {
  const [chats, setChats] = useState(load);
  const [activeId, setActiveId] = useState(null); // null = welcome screen / new chat
  const [loadingId, setLoadingId] = useState(null); // chat currently waiting for AI
  const [error, setError] = useState(null); // { chatId, message }
  const abortRef = useRef(null);

  // Auto-save
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(chats));
    } catch {
      /* quota exceeded – ignore */
    }
  }, [chats]);

  const activeChat = useMemo(() => chats.find((c) => c.id === activeId) || null, [chats, activeId]);
  const sortedChats = useMemo(() => [...chats].sort((a, b) => b.updatedAt - a.updatedAt), [chats]);

  const patchChat = useCallback((id, fn) => {
    setChats((prev) => prev.map((c) => (c.id === id ? fn(c) : c)));
  }, []);

  const request = useCallback(
    async (chatId, history) => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setLoadingId(chatId);
      setError(null);
      try {
        const reply = await sendChat(
          history.map(({ role, content }) => ({ role, content })),
          ctrl.signal
        );
        const msg = { id: uid(), role: "assistant", content: reply, timestamp: Date.now() };
        patchChat(chatId, (c) => ({ ...c, updatedAt: Date.now(), messages: [...c.messages, msg] }));
      } catch (err) {
        if (err.name !== "AbortError") setError({ chatId, message: err.message });
      } finally {
        if (abortRef.current === ctrl) {
          setLoadingId(null);
          abortRef.current = null;
        }
      }
    },
    [patchChat]
  );

  const sendMessage = useCallback(
    (text) => {
      const content = text.trim();
      if (!content || loadingId) return;
      const now = Date.now();
      const userMsg = { id: uid(), role: "user", content, timestamp: now };

      if (!activeChat) {
        const id = uid();
        setChats((prev) => [
          { id, title: makeTitle(content), createdAt: now, updatedAt: now, messages: [userMsg] },
          ...prev,
        ]);
        setActiveId(id);
        request(id, [userMsg]);
      } else {
        const id = activeChat.id;
        const history = [...activeChat.messages, userMsg];
        patchChat(id, (c) => ({
          ...c,
          title: c.messages.length === 0 ? makeTitle(content) : c.title,
          updatedAt: now,
          messages: history,
        }));
        request(id, history);
      }
    },
    [activeChat, loadingId, patchChat, request]
  );

  /** Regenerate the last AI answer – or retry after an error. */
  const regenerate = useCallback(() => {
    if (!activeChat || loadingId) return;
    let history = activeChat.messages;
    if (history.length && history[history.length - 1].role === "assistant") {
      history = history.slice(0, -1);
      patchChat(activeChat.id, (c) => ({ ...c, messages: history }));
    }
    if (history.length === 0) return;
    request(activeChat.id, history);
  }, [activeChat, loadingId, patchChat, request]);

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    setLoadingId(null);
    setError(null);
    setActiveId(null);
  }, []);

  const selectChat = useCallback((id) => {
    setActiveId(id);
    setError(null);
  }, []);

  const deleteChat = useCallback(
    (id) => {
      if (loadingId === id) {
        abortRef.current?.abort();
        setLoadingId(null);
      }
      setChats((prev) => prev.filter((c) => c.id !== id));
      setActiveId((cur) => (cur === id ? null : cur));
      setError((e) => (e?.chatId === id ? null : e));
    },
    [loadingId]
  );

  const clearCurrent = useCallback(() => {
    if (!activeChat) return;
    if (loadingId === activeChat.id) {
      abortRef.current?.abort();
      setLoadingId(null);
    }
    patchChat(activeChat.id, (c) => ({ ...c, title: "New chat", messages: [] }));
    setError(null);
  }, [activeChat, loadingId, patchChat]);

  const clearAll = useCallback(() => {
    abortRef.current?.abort();
    setLoadingId(null);
    setError(null);
    setChats([]);
    setActiveId(null);
  }, []);

  return {
    chats: sortedChats,
    activeChat,
    activeId,
    isLoading: loadingId !== null && loadingId === activeId,
    isBusy: loadingId !== null,
    error: error && error.chatId === activeId ? error.message : null,
    dismissError: () => setError(null),
    sendMessage,
    regenerate,
    newChat,
    selectChat,
    deleteChat,
    clearCurrent,
    clearAll,
  };
}
