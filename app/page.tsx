"use client";

import { HomeDashboard } from "@/components/HomeDashboard";
import { HomeSplash } from "@/components/HomeSplash";
import { useAuth } from "@/lib/auth-context";

export default function HomePage() {
  const { ready, user, isGuest } = useAuth();

  if (!ready) {
    return <div className="min-h-target" aria-hidden />;
  }

  if (user || isGuest) {
    return <HomeDashboard />;
  }

  return <HomeSplash />;
}
