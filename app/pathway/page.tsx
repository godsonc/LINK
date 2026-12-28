"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LinkMark } from "@/components/LinkMark";
import { useLink } from "@/lib/link-context";

export default function PathwayHubPage() {
  const router = useRouter();
  const { ready, session, resetResident } = useLink();
  const hasPathway = session.pathway.length > 0;

  if (!ready) {
    return <div className="min-h-target" aria-hidden />;
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-8 text-center sm:px-6 sm:py-10 md:max-w-xl md:py-12">
      <LinkMark />
      <p className="mt-6 text-sm font-medium text-muted">
        Lincolnshire Inclusion &amp; Navigation Network
      </p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
        LINK
      </h1>
      <p className="mt-2 text-base text-ink sm:text-lg md:text-xl">
        From need to opportunity.
      </p>
      <p className="mt-3 max-w-md leading-relaxed text-muted sm:max-w-lg">
        {hasPathway
          ? "Your pathway is ready. Continue to your next step, or start again."
          : "We help you find local support, services and opportunities."}
      </p>
      <Link
        href={hasPathway ? "/pathway/plan" : "/who"}
        className="mt-8 flex min-h-target w-full items-center justify-center rounded-full bg-brand px-6 font-medium text-paper"
      >
        Continue your pathway
      </Link>
      <button
        type="button"
        className="mt-4 min-h-target px-4 py-3 text-sm font-medium text-brand"
        onClick={() => {
          resetResident();
          router.push("/who");
        }}
      >
        Start again
      </button>
    </div>
  );
}
