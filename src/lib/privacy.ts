import { tracking } from "@/config/tracking";
import { readJson, writeJson } from "./storage";

export type Consent = "granted" | "denied";
const CONSENT_KEY = "cpp_consent_v1";

export function getConsent(): Consent | null {
  return readJson<Consent>("local", CONSENT_KEY);
}

export function storeConsent(value: Consent): void {
  writeJson("local", CONSENT_KEY, value);
}

export function gpcEnabled(): boolean {
  return (
    tracking.honorGlobalPrivacyControl &&
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  );
}

/**
 * The visitor's privacy choices allow analytics / advertising tools: no Global
 * Privacy Control signal and, when the banner is required, an explicit "Accept".
 */
export function privacyAllowsTracking(): boolean {
  if (typeof window === "undefined" || gpcEnabled()) return false;
  return !tracking.requireConsent || getConsent() === "granted";
}
