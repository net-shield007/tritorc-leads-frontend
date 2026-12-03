// Visitor details sent with every lead: the kind of device and browser, and how the visit went
// (when it started and how many pages were viewed). Kept for this browser tab only; no cookie.
const KEY = "tritorc_visit";

function load() {
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY) || "null");
  } catch (e) {
    return null;
  }
}

// Call once per page view (see TrackingInit).
export function recordPageView() {
  if (typeof window === "undefined") return;
  const visit = load() || { firstSeen: new Date().toISOString(), pages: 0 };
  visit.pages += 1;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(visit));
  } catch (e) {
    /* storage unavailable: the other details are still sent */
  }
}

function deviceType() {
  const ua = navigator.userAgent || "";
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua)) return "tablet";
  if ((navigator.userAgentData && navigator.userAgentData.mobile) || /Mobi|iPhone|iPod|Windows Phone/i.test(ua)) return "mobile";
  // iPads report themselves as a Mac, but have a touch screen.
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return "tablet";
  return "desktop";
}

export function getVisitorFields() {
  if (typeof window === "undefined") return {};
  const visit = load();
  const out = {
    device_type: deviceType(),
    browser_language: navigator.language || undefined,
    time_zone: (Intl.DateTimeFormat().resolvedOptions().timeZone) || undefined,
  };
  if (visit) {
    out.visit_started_at = visit.firstSeen;
    out.pages_viewed = visit.pages;
  }
  Object.keys(out).forEach((k) => out[k] === undefined && delete out[k]);
  return out;
}
