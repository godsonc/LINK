"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  MESSAGES_CHANGE_EVENT,
  type MessageThread,
  loadMessages,
  applyMessagesLocal,
} from "@/lib/messages";
import { pullMessages, pushMessages } from "@/lib/resident-cloud";

export function useMessages() {
  const { ready: authReady, user } = useAuth();
  const [items, setItems] = useState<MessageThread[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;

    function refreshLocal() {
      setItems(loadMessages());
      setReady(true);
    }

    async function load() {
      refreshLocal();
      if (!user) return;
      const remote = await pullMessages();
      if (cancelled) return;
      if (remote && remote.length) {
        applyMessagesLocal(remote);
        setItems(remote);
        return;
      }
      const local = loadMessages();
      if (local.length) await pushMessages(local);
    }

    void load();
    window.addEventListener(MESSAGES_CHANGE_EVENT, refreshLocal);
    window.addEventListener("storage", refreshLocal);
    return () => {
      cancelled = true;
      window.removeEventListener(MESSAGES_CHANGE_EVENT, refreshLocal);
      window.removeEventListener("storage", refreshLocal);
    };
  }, [authReady, user]);

  return { ready, items };
}
