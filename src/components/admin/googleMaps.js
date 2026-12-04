// Loads the Google Maps JavaScript API once for the dashboard (same key as the office map on the site).
// Rejects when the key is missing or the script cannot load; if Google refuses the key (wrong
// website restriction, API not enabled) it calls window.gm_authFailure, which is turned into a
// "tritorc-maps-auth-failure" event the map screen listens for.
let loading = null;

export function loadGoogleMaps() {
  if (typeof window === "undefined") return Promise.reject(new Error("Maps can only load in the browser"));
  if (window.google && window.google.maps && window.google.maps.Map) return Promise.resolve(window.google.maps);
  if (loading) return loading;

  loading = new Promise((resolve, reject) => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!key) {
      loading = null;
      reject(new Error("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set"));
      return;
    }
    window.gm_authFailure = () => window.dispatchEvent(new Event("tritorc-maps-auth-failure"));
    const script = document.createElement("script");
    // Classic load (no loading=async) so google.maps.Map and Marker exist as soon as the script has loaded.
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}`;
    script.async = true;
    script.onload = () => resolve(window.google.maps);
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("The Google Maps script could not be loaded"));
    };
    document.head.appendChild(script);
  });
  return loading;
}
