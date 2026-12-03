import { deleteCookie, getCookie, setCookie } from "./cookies";

// Cookie consent, kept in one small first-party cookie for 90 days, e.g. "p1a0m1":
//   p = preferences  -> the visitor's choices (phone country, location answer) are remembered in a cookie
//   a = analytics    -> Google Consent Mode analytics_storage is granted
//   m = marketing    -> Google Consent Mode ad_* is granted and the LinkedIn tag loads
// Without a choice, or when a category is off, none of that happens: choices last for the browser tab
// only, Google tags run in Consent Mode "denied" and the LinkedIn tag does not load.
// (app/layout.jsx reads the same cookie to set the Consent Mode defaults before Google's tag starts.)
const CONSENT_COOKIE = "tritorc_consent";
const PREFS_COOKIE = "tritorc_prefs";
const LEGACY_KEY = "tritorc-cookie-consent"; // the old banner kept its answer here
const DAYS = 90;
export const CONSENT_EVENT = "tritorc-consent-change";
export const OPEN_CONSENT_EVENT = "tritorc-open-consent";

const flag = (on) => (on ? "1" : "0");

function encode(c) {
  return `p${flag(c.preferences)}a${flag(c.analytics)}m${flag(c.marketing)}`;
}

// { preferences, analytics, marketing } or null when the visitor has not chosen yet.
export function getConsent() {
  const m = /^p([01])a([01])m([01])$/.exec(getCookie(CONSENT_COOKIE) || "");
  if (m) return { preferences: m[1] === "1", analytics: m[2] === "1", marketing: m[3] === "1" };

  // A choice made on the old banner is carried over once.
  try {
    const raw = window.localStorage.getItem(LEGACY_KEY);
    if (raw) {
      const old = JSON.parse(raw);
      const carried = { preferences: !!old.analytics, analytics: !!old.analytics, marketing: !!old.marketing };
      setCookie(CONSENT_COOKIE, encode(carried), DAYS);
      window.localStorage.removeItem(LEGACY_KEY);
      return carried;
    }
  } catch (e) {
    /* storage unavailable or unreadable: treated as no choice yet */
  }
  return null;
}

// Remembered choices ({ country: "SA", geo: "granted" | "denied" }); empty unless preferences are allowed.
export function readPrefs() {
  const consent = getConsent();
  if (!consent || !consent.preferences) return {};
  try {
    return JSON.parse(getCookie(PREFS_COOKIE) || "{}") || {};
  } catch (e) {
    return {};
  }
}

export function writePrefs(patch) {
  const consent = getConsent();
  if (!consent || !consent.preferences) return;
  setCookie(PREFS_COOKIE, JSON.stringify({ ...readPrefs(), ...patch }), DAYS);
}

function updateGoogleConsent(consent) {
  window.dataLayer = window.dataLayer || [];
  // Google's tag reads the arguments object, not an array, so this must be a regular function.
  function gtag() {
    window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
  }
  const analytics = consent.analytics ? "granted" : "denied";
  const marketing = consent.marketing ? "granted" : "denied";
  gtag("consent", "update", {
    analytics_storage: analytics,
    ad_storage: marketing,
    ad_user_data: marketing,
    ad_personalization: marketing,
  });
}

let linkedInLoaded = false;

// The LinkedIn Insight tag only loads once marketing cookies are allowed.
export function loadLinkedIn() {
  if (typeof window === "undefined" || linkedInLoaded) return;
  linkedInLoaded = true;
  window._linkedin_partner_id = "8987961";
  window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
  window._linkedin_data_partner_ids.push(window._linkedin_partner_id);
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
  document.head.appendChild(script);
}

// Call on page load: applies a choice made earlier (the tags then follow it).
export function applyStoredConsent() {
  const consent = getConsent();
  if (consent && consent.marketing) loadLinkedIn();
  return consent;
}

export function setConsent(consent) {
  const next = { preferences: !!consent.preferences, analytics: !!consent.analytics, marketing: !!consent.marketing };
  setCookie(CONSENT_COOKIE, encode(next), DAYS);
  if (!next.preferences) deleteCookie(PREFS_COOKIE); // forget what was remembered
  updateGoogleConsent(next);
  if (next.marketing) loadLinkedIn();
  window.dispatchEvent(new Event(CONSENT_EVENT));
  return next;
}
