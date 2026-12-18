import { tracking } from "@/config/tracking";
import { privacyAllowsTracking } from "./privacy";

declare global {
  interface Window {
    clpconfig?: { clroot: string; engsec: string; clcsr: string };
  }
}

/**
 * CPV One's internal SubID for this visitor, read the same way the official
 * landing.js does (`GetSubIDValue`): from the `cpvlabsubid` cookie that the
 * Campaign URL (base.php) sets on .ccwpermitpro.com. Empty for anyone who did
 * not arrive through a CPV One campaign. This is never the ad network's click ID.
 */
function cpvSubId(): string {
  if (typeof document === "undefined") return "";
  const name = tracking.cpvOne.subIdCookie;
  for (const part of document.cookie.split("; ")) {
    if (part.startsWith(`${name}=`)) {
      try {
        return decodeURIComponent(part.slice(name.length + 1));
      } catch {
        return "";
      }
    }
  }
  return "";
}

/**
 * True when the visitor has a CPV One tracking session and their privacy
 * choices (GPC, consent) allow advertising measurement.
 */
export function cpvOneActive(): boolean {
  return tracking.cpvOne.enabled && privacyAllowsTracking() && cpvSubId() !== "";
}

let loaded = false;

/** Loads CPV One's official landing.js with its generated config, once. */
export function loadCpvOne(): void {
  if (loaded || !cpvOneActive()) return;
  loaded = true;
  const { root, engsec, clcsr } = tracking.cpvOne;
  window.clpconfig = { clroot: root, engsec, clcsr };
  const s = document.createElement("script");
  s.src = `${root}landing.js`;
  document.head.appendChild(s);
}
