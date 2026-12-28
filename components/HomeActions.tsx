"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLink } from "@/lib/link-context";

export function HomeActions() {
  const router = useRouter();
  const { ready, user, isGuest } = useAuth();
  const { ready: sessionReady, session, resetResident } = useLink();
  const signedIn = Boolean(user) || isGuest;
  const hasPathway = session.pathway.length > 0;

  if (!ready || !sessionReady) {
    return <div className="mt-8 min-h-target" aria-hidden />;
  }

  if (!signedIn && !hasPathway) {
    return (
      <Link
        href="/login"
        className="mt-8 flex min-h-target w-full items-center justify-center rounded-full bg-brand px-6 font-medium text-paper"
      >
        Get started
      </Link>
    );
  }

  if (!signedIn && hasPathway) {
    return (
      <>
        <Link
          href="/login/sign-up"
          className="mt-8 flex min-h-target w-full items-center justify-center rounded-full bg-brand px-6 font-medium text-paper"
        >
          Create account
        </Link>
        <Link
          href="/login/sign-in"
          className="mt-3 flex min-h-target w-full items-center justify-center rounded-full border border-line/30 px-6 font-medium"
        >
          Login
        </Link>
        <Link
          href="/login/guest"
          className="mt-3 min-h-target px-4 py-3 text-sm font-medium text-brand"
        >
          Continue as guest
        </Link>
      </>
    );
  }

  function startAgain() {
    resetResident();
    router.push("/who");
  }

  return (
    <>
      <Link
        href={hasPathway ? "/pathway/plan" : "/who"}
        className="mt-8 flex min-h-target w-full items-center justify-center rounded-full bg-brand px-6 font-medium text-paper"
      >
        Continue your pathway
      </Link>
      <button
        type="button"
        className="mt-4 min-h-target px-4 py-3 text-sm font-medium text-brand"
        onClick={startAgain}
      >
        Start again
      </button>
    </>
  );
}
