"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useProfile } from "@/components/useProfile";
import { useAuth } from "@/lib/auth-context";
import { displayEmail, displayName } from "@/lib/identity-display";

function initial(fullName: string | null, email: string | null) {
  const source = fullName?.trim() || email?.trim() || "";
  return source ? source.charAt(0).toUpperCase() : "?";
}

export function UserMenu() {
  const router = useRouter();
  const { user, isGuest, clearGuest, signOut } = useAuth();
  const profile = useProfile();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const guestOnly = isGuest && !user;
  const label = displayName({
    profileName: profile.details.fullName,
    accountName: user?.fullName,
    guest: guestOnly,
  });
  const email = displayEmail(profile.details.email, user?.email);
  const letter = guestOnly ? "G" : initial(label === "Your profile" ? "" : label, email);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  async function handleLeave() {
    setOpen(false);
    if (guestOnly) {
      clearGuest();
      router.push("/login");
      router.refresh();
      return;
    }
    await signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-lg font-semibold text-paper"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${label} account menu`}
        onClick={() => setOpen((value) => !value)}
      >
        {letter}
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-2xl border border-line/15 bg-paper py-1 shadow-card"
        >
          <div className="border-b border-line/10 px-4 py-2">
            <p className="truncate text-sm font-medium">{label}</p>
            {guestOnly ? (
              <p className="truncate text-xs text-muted">This device only</p>
            ) : email ? (
              <p className="truncate text-xs text-muted">{email}</p>
            ) : null}
          </div>
          <Link
            role="menuitem"
            href="/profile"
            className="block px-4 py-2.5 text-sm font-medium hover:bg-field"
            onClick={() => setOpen(false)}
          >
            Profile
          </Link>
          <Link
            role="menuitem"
            href="/settings"
            className="block px-4 py-2.5 text-sm font-medium hover:bg-field"
            onClick={() => setOpen(false)}
          >
            Settings
          </Link>
          {guestOnly ? (
            <>
              <Link
                role="menuitem"
                href="/login/sign-in"
                className="block px-4 py-2.5 text-sm font-medium text-brand hover:bg-field"
                onClick={() => setOpen(false)}
              >
                Login
              </Link>
              <Link
                role="menuitem"
                href="/login/sign-up"
                className="block px-4 py-2.5 text-sm font-medium hover:bg-field"
                onClick={() => setOpen(false)}
              >
                Create account
              </Link>
            </>
          ) : null}
          <button
            type="button"
            role="menuitem"
            className="block w-full px-4 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-field"
            onClick={handleLeave}
          >
            {guestOnly ? "Leave guest mode" : "Logout"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
