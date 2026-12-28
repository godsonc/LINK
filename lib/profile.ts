import { newId } from "./store";

export type ProfileDetails = {
  fullName: string;
  dateOfBirth: string;
  address: string;
  phone: string;
  email: string;
  avatarDataUrl: string;
};

export type ProfilePreferences = {
  email: boolean;
  sms: boolean;
  phone: boolean;
  post: boolean;
  language: string;
  largePrint: boolean;
  easyRead: boolean;
  hearing: boolean;
};

export type ProfileConsent = {
  navigator: boolean;
  reminders: boolean;
};

export type ProfileDocument = {
  id: string;
  name: string;
  addedAt: string;
};

export type ProfileState = {
  details: ProfileDetails;
  preferences: ProfilePreferences;
  consents: ProfileConsent;
  documents: ProfileDocument[];
};

const LEGACY_STORAGE_KEY = "link-profile";

export function profileStorageKey(userId?: string | null, isGuest = false) {
  if (userId) return `${LEGACY_STORAGE_KEY}:${userId}`;
  if (isGuest) return `${LEGACY_STORAGE_KEY}:guest`;
  return LEGACY_STORAGE_KEY;
}

export function emptyProfile(): ProfileState {
  return {
    details: {
      fullName: "",
      dateOfBirth: "",
      address: "",
      phone: "",
      email: "",
      avatarDataUrl: "",
    },
    preferences: {
      email: true,
      sms: false,
      phone: false,
      post: false,
      language: "English",
      largePrint: false,
      easyRead: false,
      hearing: false,
    },
    consents: {
      navigator: false,
      reminders: true,
    },
    documents: [],
  };
}

function parseProfile(raw: string | null): ProfileState {
  const empty = emptyProfile();
  if (!raw) return empty;
  const parsed = JSON.parse(raw) as Partial<ProfileState>;
  return {
    details: { ...empty.details, ...parsed.details },
    preferences: { ...empty.preferences, ...parsed.preferences },
    consents: { ...empty.consents, ...parsed.consents },
    documents: Array.isArray(parsed.documents) ? parsed.documents : [],
  };
}

export function loadProfile(storageKey = LEGACY_STORAGE_KEY): ProfileState {
  if (typeof window === "undefined") return emptyProfile();
  try {
    return parseProfile(window.localStorage.getItem(storageKey));
  } catch {
    return emptyProfile();
  }
}

function withAccountIdentity(
  state: ProfileState,
  input: { email?: string | null; fullName?: string | null },
): ProfileState {
  const details = { ...state.details };
  if (input.email?.trim()) details.email = input.email.trim();
  if (!details.fullName.trim() && input.fullName?.trim()) {
    details.fullName = input.fullName.trim();
  }
  return { ...state, details };
}

export function loadProfileForAccount(input: {
  userId?: string | null;
  email?: string | null;
  fullName?: string | null;
  isGuest?: boolean;
}): ProfileState {
  if (typeof window === "undefined") return emptyProfile();
  const key = profileStorageKey(input.userId, Boolean(input.isGuest && !input.userId));
  try {
    const own = window.localStorage.getItem(key);
    let loaded = own ? parseProfile(own) : emptyProfile();
    if (!own) {
      const legacy = parseProfile(window.localStorage.getItem(LEGACY_STORAGE_KEY));
      const legacyEmail = legacy.details.email.trim().toLowerCase();
      const accountEmail = input.email?.trim().toLowerCase() ?? "";
      if (input.userId && accountEmail && legacyEmail === accountEmail) {
        loaded = legacy;
        saveProfile(legacy, key);
      } else if (!input.userId && input.isGuest && !legacyEmail) {
        loaded = legacy;
        saveProfile(legacy, key);
      }
    }
    return withAccountIdentity(loaded, input);
  } catch {
    return withAccountIdentity(emptyProfile(), input);
  }
}

export function saveProfile(state: ProfileState, storageKey = LEGACY_STORAGE_KEY) {
  window.localStorage.setItem(storageKey, JSON.stringify(state));
}

export function clearProfile(storageKey = LEGACY_STORAGE_KEY) {
  window.localStorage.removeItem(storageKey);
}

export function displayName(input: {
  profileName?: string;
  accountName?: string | null;
  guest?: boolean;
}) {
  return (
    input.profileName?.trim() ||
    input.accountName?.trim() ||
    (input.guest ? "Guest" : "Your profile")
  );
}

export function displayEmail(profileEmail?: string, accountEmail?: string | null) {
  return accountEmail?.trim() || profileEmail?.trim() || "";
}

const UK_POSTCODE = /\b([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\b/i;

export function displayLocation(address?: string) {
  const value = address?.trim() ?? "";
  if (!value) return "";
  const match = value.match(UK_POSTCODE);
  if (!match) return value;
  return match[1].toUpperCase().replace(/\s+/g, " ");
}

export function documentRecord(name: string): ProfileDocument {
  return {
    id: newId("doc"),
    name,
    addedAt: new Date().toISOString(),
  };
}
