import { getCountryByIso } from "./countryDial";
import { CONSENT_EVENT, readPrefs, writePrefs } from "./consent";

// Asks the browser for the visitor's location once per visit, in the background. No form
// field is involved: the browser shows its own permission prompt and the answer is kept
// for the session. A lead is never held back waiting for it.
//
// When the visitor allows it, the place name (city, region, country) is looked up from the
// coordinates. If they decline, nothing else happens here: the lead's country then comes
// from the phone number (see lib/phoneCountry.js).
const KEY = "tritorc_geo";
const GEOCODE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";
const GEOCODE_TIMEOUT_MS = 6000;

let state = null; // { status: "granted" | "denied" | "unavailable", latitude?, longitude?, accuracy?, place? }
let asked = false;

// If cookies are allowed after the visitor already answered, remember that answer from now on.
if (typeof window !== "undefined") {
  window.addEventListener(CONSENT_EVENT, () => {
    if (state && (state.status === "granted" || state.status === "denied")) writePrefs({ geo: state.status });
  });
}

function load() {
  if (state) return state;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (raw) state = JSON.parse(raw);
  } catch (e) {
    /* storage unavailable: keep the answer in memory only */
  }
  return state;
}

function save(next) {
  state = next;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch (e) {
    /* ignore */
  }
  // Lets lib/visitPing.js report the answer (granted / denied) for the visit.
  window.dispatchEvent(new Event("tritorc-location-change"));
}

// Coordinates -> { city, region, country, countryCode }, or null if the lookup fails. Only a
// rounded position (about 100 m) is sent, which is plenty to name a city.
async function lookupPlace(latitude, longitude) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEOCODE_TIMEOUT_MS);
  try {
    const url = `${GEOCODE_URL}?latitude=${latitude.toFixed(3)}&longitude=${longitude.toFixed(3)}&localityLanguage=en`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    // Use our own country spelling (the same one the phone field uses) so filters group correctly.
    const known = getCountryByIso(String(data.countryCode || "").toUpperCase());
    const country = known ? known.name : String(data.countryName || "").replace(/\s*\(the\)\s*$/i, "").trim();
    if (!country) return null;
    return {
      city: String(data.city || data.locality || "").trim(),
      region: String(data.principalSubdivision || "").trim(),
      country,
      countryCode: String(data.countryCode || "").toUpperCase(),
    };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function requestLocationOnce() {
  if (typeof window === "undefined" || asked || load()) return;
  asked = true;

  // They said no on an earlier visit (and allowed Preferences cookies): do not ask again.
  if (readPrefs().geo === "denied") {
    save({ status: "denied" });
    return;
  }

  // Browsers only allow location on secure pages.
  if (!("geolocation" in navigator) || !window.isSecureContext) {
    save({ status: "unavailable" });
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const granted = {
        status: "granted",
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
      save(granted);
      writePrefs({ geo: "granted" });
      // The place name follows a moment later; a lead sent before then simply has coordinates only.
      lookupPlace(granted.latitude, granted.longitude).then((place) => {
        if (place && state && state.status === "granted") save({ ...state, place });
      });
    },
    (err) => {
      const denied = err && err.code === 1;
      save({ status: denied ? "denied" : "unavailable" });
      if (denied) writePrefs({ geo: "denied" });
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
  );
}

// Fields sent with a lead. Empty while the visitor has not answered the prompt yet.
export function getLocationFields() {
  const s = typeof window === "undefined" ? null : load();
  if (!s) return {};
  const out = { location_status: s.status };
  if (s.status === "granted") {
    out.latitude = s.latitude;
    out.longitude = s.longitude;
    out.location_accuracy = Math.round(s.accuracy || 0);
    if (s.place) {
      if (s.place.city) out.location_city = s.place.city;
      if (s.place.region) out.location_region = s.place.region;
      out.location_country = s.place.country;
      if (s.place.countryCode) out.location_country_code = s.place.countryCode;
    }
  }
  return out;
}
