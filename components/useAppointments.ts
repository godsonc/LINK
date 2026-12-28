"use client";

import { useEffect, useState } from "react";
import {
  type Appointment,
  loadAppointments,
  saveAppointments,
} from "@/lib/appointments";
import { useAuth } from "@/lib/auth-context";
import { pullAppointments, pushAppointments } from "@/lib/resident-cloud";

export function useAppointments() {
  const { ready: authReady, user } = useAuth();
  const [items, setItems] = useState<Appointment[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;

    async function load() {
      const local = loadAppointments();
      if (!cancelled) {
        setItems(local);
        setReady(true);
      }
      if (!user) return;
      const remote = await pullAppointments();
      if (cancelled) return;
      if (remote && remote.length) {
        saveAppointments(remote);
        setItems(remote);
        return;
      }
      if (local.length) await pushAppointments(local);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  function commit(next: Appointment[]) {
    saveAppointments(next);
    setItems(next);
    void pushAppointments(next);
  }

  return { ready, items, commit };
}
