import { HomeActions } from "@/components/HomeActions";
import { LinkMark } from "@/components/LinkMark";

export function HomeSplash() {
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
        We help you find local support, services and opportunities.
      </p>
      <HomeActions />
    </div>
  );
}
