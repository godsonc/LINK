"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

export function GuestBanner({ className = "" }: { className?: string }) {
  const { ready, user, isGuest } = useAuth();
  if (!ready || user || !isGuest) return null;

  return (
    <aside
      className={`rounded-card border border-brand/20 bg-brand/10 p-4 text-sm ${className}`}
    >
      <p className="font-medium">You’re browsing as a guest</p>
      <p className="mt-1 text-muted">
        Your pathway and bookings stay on this device until you create an
        account. Then they are kept with your login so you can pick up on another
        device.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href="/login/sign-in"
          className="inline-flex min-h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-paper"
        >
          Login
        </Link>
        <Link
          href="/login/sign-up"
          className="inline-flex min-h-11 items-center rounded-full border border-line/30 bg-paper px-4 text-sm font-semibold"
        >
          Create account
        </Link>
      </div>
    </aside>
  );
}
