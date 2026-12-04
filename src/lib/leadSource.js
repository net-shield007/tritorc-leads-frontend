// Separates the "Lead Source:" block (appended to lead messages) from what the
// visitor wrote. Mirrors the backend parser so older leads still display cleanly.
const MARKER = /^[ \t]*Lead Source:[ \t]*$/im;
const SOURCE_LINE = /^[ \t]*(Page|URL|Referrer):[ \t]*(.*)$/i;

export function parseLeadSource(message) {
  const text = typeof message === "string" ? message : "";
  const match = MARKER.exec(text);
  if (!match) return { message: text, source: {} };

  const lines = text.slice(match.index + match[0].length).split(/\r?\n/);
  const found = {};
  let i = lines[0] === "" ? 1 : 0;
  for (; i < lines.length; i++) {
    const m = SOURCE_LINE.exec(lines[i]);
    if (!m) break;
    found[m[1].toLowerCase()] = m[2].trim();
  }

  return {
    message: `${text.slice(0, match.index)}${lines.slice(i).join("\n")}`.trim(),
    source: { page_name: found.page, page_url: found.url, referrer: found.referrer },
  };
}

// Campaign ids are short plain values. An unfilled Google tracking template such as "{campaignid}"
// (or anything with odd characters) counts as missing.
export function cleanCampaignId(value) {
  const v = String(value === undefined || value === null ? "" : value).trim();
  return /^[A-Za-z0-9_.-]{1,50}$/.test(v) ? v : "";
}

// Google sends the campaign as gad_campaignid; a ValueTrack tracking template usually adds campaignid.
const CAMPAIGN_PARAMS = ["gad_campaignid", "campaignid", "campaign_id"];

export function campaignFromParams(params) {
  for (const name of CAMPAIGN_PARAMS) {
    const id = cleanCampaignId(params.get(name));
    if (id) return id;
  }
  return "";
}

// Campaign id in a landing URL, for leads saved before it had its own column.
export function campaignFromUrl(url) {
  try {
    return campaignFromParams(new URL(url).searchParams);
  } catch (e) {
    return "";
  }
}

// The "GPS Location:" block the backend saves at the end of a message when the visitor
// shared their location. Returns the message without it, plus { status, latitude, longitude, accuracy }.
const GPS_MARKER = /^[ \t]*GPS Location:[ \t]*$/im;
const GPS_LINE = /^[ \t]*(Coordinates|Accuracy|Status|City|Region|Country code|Country):[ \t]*(.*)$/i;

export function splitLocation(message) {
  const text = typeof message === "string" ? message : "";
  const match = GPS_MARKER.exec(text);
  if (!match) return { message: text, location: null };

  const lines = text.slice(match.index + match[0].length).split(/\r?\n/);
  const found = {};
  let i = lines[0] === "" ? 1 : 0;
  for (; i < lines.length; i++) {
    const m = GPS_LINE.exec(lines[i]);
    if (!m) break;
    found[m[1].toLowerCase()] = m[2].trim();
  }
  if (!found.coordinates && !found.status) return { message: text, location: null };

  const location = { status: found.status || "granted" };
  if (found.coordinates) {
    const [lat, lng] = found.coordinates.split(",").map((p) => Number(p.trim()));
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      location.latitude = lat;
      location.longitude = lng;
    } else {
      location.status = "unavailable";
    }
  }
  const accuracy = Number(String(found.accuracy || "").replace(/\s*m$/i, ""));
  if (found.accuracy && Number.isFinite(accuracy)) location.accuracy = accuracy;
  // Place name looked up from the coordinates (only meaningful with valid coordinates).
  if (location.latitude !== undefined) {
    if (found.city) location.city = found.city;
    if (found.region) location.region = found.region;
    if (found.country) location.country = found.country;
    if (found["country code"]) location.countryCode = found["country code"];
  }

  return {
    message: `${text.slice(0, match.index)}${lines.slice(i).join("\n")}`.trim(),
    location,
  };
}
