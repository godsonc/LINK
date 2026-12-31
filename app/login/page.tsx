"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  AuthCard,
  Banner,
  TextLink,
} from "@/components/auth/ui";
function GetStarted() {
  const error = useSearchParams().get("error");
  return (
    <AuthCard
      title="Welcome"
      subtitle="LINK is an account to start finding support and opportunities that are right for you."
      footer={
        <p>
          Need help?{" "}
          <TextLink href="/help">Speak to a Community Navigator</TextLink>
        </p>
      }
    >
      <div className="space-y-3">
        {error ? <Banner tone="error" title={error} /> : null}
        <Link
          href="/login/sign-up"
          className="inline-flex min-h-target w-full items-center justify-center rounded-full bg-brand px-5 py-3 font-medium text-paper"
        >
          Create account
        </Link>
        <Link
          href="/login/sign-in"
          className="inline-flex min-h-target w-full items-center justify-center rounded-full border border-line/30 px-5 py-3 font-medium"
        >
          Login
        </Link>
        <Link
          href="/login/guest"
          className="inline-flex min-h-11 w-full items-center justify-center py-3 text-sm font-medium text-muted"
        >
          Continue as guest
        </Link>
      </div>
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <GetStarted />
    </Suspense>
  );
}
