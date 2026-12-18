"use client";

import { useEffect, useState } from "react";
import { affiliate, isAffiliateLive } from "@/config/affiliate";
import { track } from "@/lib/analytics";
import { outboundTarget, type OutboundDestination } from "@/lib/outbound";

/** CTA label variants kept here for future A/B tests. */
export const ctaVariants = {
  a: "See How It Works",
  b: "Get Started",
} as const;

export function AffiliateCta({
  variant = "a",
  placement,
}: {
  variant?: keyof typeof ctaVariants;
  placement: string;
}) {
  // Chosen after mount: the CPV One cookie and privacy signals are only readable in the browser.
  const [target, setTarget] = useState<{ href: string; destination: OutboundDestination }>(() =>
    isAffiliateLive() ? { href: affiliate.liveUrl, destination: "direct" } : { href: affiliate.previewUrl, destination: "preview" },
  );
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTarget(outboundTarget());
  }, []);

  return (
    <div>
      <a
        href={target.href}
        target={affiliate.openInNewTab ? "_blank" : undefined}
        rel="sponsored noopener"
        onClick={(e) => {
          // Re-check at click time (e.g. consent given after the page loaded).
          const current = outboundTarget();
          e.currentTarget.href = current.href;
          track("OutboundAffiliateClick", {
            placement,
            cta_variant: variant,
            destination_mode: isAffiliateLive() ? "live" : "preview",
            provider: affiliate.provider,
            destination: current.destination,
          });
        }}
        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-7 py-4 text-lg font-bold text-white shadow-cta transition hover:-translate-y-0.5 hover:bg-accent-dark active:translate-y-0 sm:w-auto"
      >
        {ctaVariants[variant]}
        <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5 transition group-hover:translate-x-0.5">
          <path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {affiliate.openInNewTab && <span className="sr-only">(opens in a new tab)</span>}
      </a>
    </div>
  );
}
