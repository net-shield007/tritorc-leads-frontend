import { COUNTRY_CENTERS } from "./countryCenters";

// Position of a country (ISO code, e.g. "IN") for placing a country-level marker.
// The built-in centres cover every country in the phone field, so Google's Geocoding API (which has to be switched
// on separately in Google Cloud) is not needed. Returns { lat, lng } or null for a country we have no centre for.
export function locateCountry(_maps, iso) {
  return Promise.resolve(COUNTRY_CENTERS[iso] || null);
}
