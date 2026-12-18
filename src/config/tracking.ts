/**
 * Analytics providers. Leave an ID empty to disable that provider.
 *
 * Traffic comes from native ad networks (NewsBreak, Revcontent). Their pixels
 * are added as tags inside Google Tag Manager, triggered by the dataLayer
 * events this site pushes (e.g. `OutboundAffiliateClick` as the on-site
 * conversion). Affiliate sales themselves are reported back to the networks
 * by server-to-server postback from the affiliate network, not by this site.
 *
 * Use EITHER `gtmId` (and configure GA4 inside GTM) OR `ga4Id` directly —
 * enabling both with the same GA4 property double-counts events.
 */
export const tracking = {
  ga4Id: "",
  gtmId: "",

  /**
   * CPV One click tracker (campaign 40: NewsBreak → landing page 1 → offer 1001).
   * NewsBreak ads point at the CPV One Campaign URL on `root` (base.php), which sets
   * the `cpvlabsubid` cookie on .ccwpermitpro.com and redirects to this site.
   * Only visitors who arrive with that cookie get the official landing.js and a CTA
   * through `ctaUrl` (base2.php → offer URL with s2={!subid!}); everyone else keeps
   * the direct affiliate link. Values come from the tracking code CPV One generated.
   * Set `enabled: false` to switch CPV One off entirely.
   */
  cpvOne: {
    enabled: true,
    root: "https://go.ccwpermitpro.com/",
    engsec: "5",
    clcsr: "1",
    ctaUrl: "https://go.ccwpermitpro.com/base2.php",
    subIdCookie: "cpvlabsubid",
  },

  /**
   * When true, no tracking script loads until the visitor accepts the cookie
   * banner. The banner is only shown when at least one provider is enabled.
   * Off for US traffic; turn on if targeting the EU/UK.
   */
  requireConsent: false,

  /** Skip all tracking for browsers sending Global Privacy Control (required in California). */
  honorGlobalPrivacyControl: true,

  /** URL / campaign parameters captured on landing and attached to events. */
  attributionParams: [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    // Generic campaign / click ids — map the network's macros onto these in the ad URL.
    "campaign_id",
    "ad_id",
    "click_id",
    "placement",
    // Revcontent macros: ?boost_id={boost_id}&widget_id={widget_id}&content_id={content_id}&rc_uuid={uuid}
    "boost_id",
    "widget_id",
    "content_id",
    "rc_uuid",
  ],
} as const;

/** Analytics providers fed by `track()` (GTM / GA4). */
export function hasAnyTracking(): boolean {
  return Boolean(tracking.ga4Id || tracking.gtmId);
}

/** Any tool covered by the consent banner, including the CPV One tracker. */
export function hasConsentScopedTools(): boolean {
  return hasAnyTracking() || tracking.cpvOne.enabled;
}
