import { affiliate, isAffiliateLive } from "@/config/affiliate";
import { tracking } from "@/config/tracking";
import { getAttribution } from "./attribution";
import { cpvOneActive } from "./cpvone";

export type OutboundDestination = "cpvone" | "direct" | "preview";

/**
 * Where the CTA sends this visitor:
 * - "cpvone":  visitor has a CPV One tracking session (cookie) and privacy choices
 *              allow it → CPV One's CTA URL, which forwards to the offer with s2=SubID;
 * - "direct":  everyone else → the affiliate link exactly as configured;
 * - "preview": no live affiliate link → the plain partner site.
 */
export function outboundTarget(): { href: string; destination: OutboundDestination } {
  const live = isAffiliateLive();
  if (live && cpvOneActive()) return { href: tracking.cpvOne.ctaUrl, destination: "cpvone" };
  return { href: directUrl(live), destination: live ? "direct" : "preview" };
}

/** Builds the direct outbound URL from config plus optional sub-ID passthrough. */
function directUrl(live: boolean): string {
  const url = new URL(live ? affiliate.liveUrl : affiliate.previewUrl);

  for (const [k, v] of Object.entries(affiliate.staticParams)) url.searchParams.set(k, v);

  if (live && affiliate.subId.param) {
    const attribution = getAttribution();
    const value = affiliate.subId.fields
      .map((f) => attribution[f])
      .filter(Boolean)
      .join(affiliate.subId.separator)
      .replace(/[^A-Za-z0-9_\-.]/g, "")
      .slice(0, affiliate.subId.maxLength);
    if (value) url.searchParams.set(affiliate.subId.param, value);
  }
  return url.toString();
}
