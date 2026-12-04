import { findCountryByPhone, getCountryByIso } from "./countryDial";
import { CONSENT_EVENT, readPrefs, writePrefs } from "./consent";

// The country chosen in a PhoneField, shared by every form on the page and kept for the browser
// session, so sendContact() can attach it to the lead. If the visitor allowed "Preferences" cookies,
// it is also remembered for their next visit (see lib/consent.js).
const KEY = "tritorc_phone_country";
const listeners = new Set();
let selected = null; // ISO code, e.g. "SA"

function read() {
  if (selected || typeof window === "undefined") return selected;
  try {
    const iso = window.sessionStorage.getItem(KEY);
    if (iso && getCountryByIso(iso)) selected = iso;
  } catch (e) {
    /* storage unavailable: keep in memory only */
  }
  if (!selected) {
    const remembered = readPrefs().country;
    if (remembered && getCountryByIso(remembered)) selected = remembered;
  }
  return selected;
}

export function getSelectedIso() {
  return read();
}

export function setSelectedIso(iso) {
  if (!getCountryByIso(iso) || iso === selected) return;
  selected = iso;
  try {
    window.sessionStorage.setItem(KEY, iso);
  } catch (e) {
    /* ignore */
  }
  writePrefs({ country: iso }); // does nothing unless Preferences cookies are allowed
  listeners.forEach((fn) => fn());
}

export function subscribeSelected(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// If cookies are allowed after a country was already picked, remember it from now on.
if (typeof window !== "undefined") {
  window.addEventListener(CONSENT_EVENT, () => {
    if (selected) writePrefs({ country: selected });
  });
}

// Turns what the visitor typed into an international number plus the country.
//  - "+971 50 123 4567" / "00971..." is already international: the country comes from the prefix.
//  - Anything else gets the selected country's dial code in front (one leading 0 is dropped).
export function resolvePhone(raw) {
  const typed = String(raw || "").trim();
  if (!typed) return { phone: typed };

  if (/^(\+|00)/.test(typed)) {
    const phone = typed.replace(/^00/, "+");
    const match = findCountryByPhone(phone);
    return match
      ? { phone, country_code: match.dial, country_name: match.name }
      : { phone };
  }

  const country = getCountryByIso(read());
  if (!country) return { phone: typed };
  const local = country.iso === "IT" ? typed : typed.replace(/^0/, "");
  return { phone: `${country.dial} ${local}`.trim(), country_code: country.dial, country_name: country.name };
}
