"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  type ProfileConsent,
  type ProfileDetails,
  type ProfileDocument,
  type ProfilePreferences,
  type ProfileState,
  emptyProfile,
  loadProfileForAccount,
  profileStorageKey,
  saveProfile,
} from "@/lib/profile";

export function useProfile() {
  const { ready: authReady, user, isGuest } = useAuth();
  const [state, setState] = useState<ProfileState>(emptyProfile);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const storageKey = profileStorageKey(user?.id, isGuest && !user);

  const reload = useCallback(() => {
    if (!authReady) return;
    try {
      setState(
        loadProfileForAccount({
          userId: user?.id,
          email: user?.email,
          fullName: user?.fullName,
          isGuest,
        }),
      );
      setError(false);
    } catch {
      setError(true);
    } finally {
      setReady(true);
    }
  }, [authReady, isGuest, user?.email, user?.fullName, user?.id]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === storageKey || event.key === "link-profile") reload();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [reload, storageKey]);

  const persist = useCallback(
    (next: ProfileState) => {
      saveProfile(next, storageKey);
      setState(next);
    },
    [storageKey],
  );

  const saveDetails = useCallback(
    (details: ProfileDetails) => {
      persist({ ...state, details });
    },
    [persist, state],
  );

  const savePreferences = useCallback(
    (preferences: ProfilePreferences) => {
      persist({ ...state, preferences });
    },
    [persist, state],
  );

  const saveConsents = useCallback(
    (consents: ProfileConsent) => {
      persist({ ...state, consents });
    },
    [persist, state],
  );

  const saveDocuments = useCallback(
    (documents: ProfileDocument[]) => {
      persist({ ...state, documents });
    },
    [persist, state],
  );

  return {
    ready: authReady && ready,
    error,
    reload,
    storageKey,
    ...state,
    saveDetails,
    savePreferences,
    saveConsents,
    saveDocuments,
  };
}
