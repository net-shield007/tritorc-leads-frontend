// Remembers Google Ads details from the landing URL for the rest of the visit, so a
// lead submitted after the visitor clicked around still carries its campaign.
import { campaignFromParams, cleanCampaignId } from "./leadSource";

const KEY = "tritorc_lead_tracking";
const URL_PARAMS = ["gclid", "gbraid", "gad_source"];

function load() {
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function save(data) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    /* storage unavailable: current-URL values are still used */
  }
}

// Call on every page load (see TrackingInit). Never overwrites an earlier value with an empty one.
export function captureTracking() {
  if (typeof window === "undefined") return;
  const stored = load();
  const params = new URLSearchParams(window.location.search);
  let changed = false;

  for (const name of URL_PARAMS) {
    const value = params.get(name);
    if (value && stored[name] !== value) {
      stored[name] = value;
      changed = true;
    }
  }

  // Campaign id: gad_campaignid, or the campaignid / campaign_id a tracking template adds.
  const campaign = campaignFromParams(params);
  if (campaign && stored.campaign_id !== campaign) {
    stored.campaign_id = campaign;
    changed = true;
  }

  // The referrer worth keeping is the one the visit started from, not an internal page.
  if (!stored.referrer && document.referrer) {
    try {
      if (new URL(document.referrer).origin !== window.location.origin) {
        stored.referrer = document.referrer;
        changed = true;
      }
    } catch (e) {
      /* ignore */
    }
  }

  if (changed) save(stored);
}

// Fields sent with every lead.
export function getTracking() {
  if (typeof window === "undefined") return {};
  captureTracking();
  const stored = load();
  const out = {
    page_name: window.location.pathname,
    page_url: window.location.href,
    referrer: stored.referrer || document.referrer || undefined,
    campaign_id: cleanCampaignId(stored.campaign_id || stored.gad_campaignid) || undefined, // older sessions used gad_campaignid
    gclid: stored.gclid || undefined,
    gbraid: stored.gbraid || undefined,
    gad_source: stored.gad_source || undefined,
  };
  Object.keys(out).forEach((k) => out[k] === undefined && delete out[k]);
  return out;
}
