// The "Visitor:" block the backend saves at the end of a lead's message (device, language, time zone,
// when the visit started, pages viewed). Takes it out of the message: { message, visitor }.
// Mirrors the backend parser, so values are checked again here before they are shown.
const MARKER = /^[ \t]*Visitor:[ \t]*$/im;
const LINE = /^[ \t]*(Device|Language|Time zone|First seen|Pages):[ \t]*(.*)$/i;
const DEVICES = ["mobile", "tablet", "desktop"];

export function splitVisitor(message) {
  const text = typeof message === "string" ? message : "";
  const match = MARKER.exec(text);
  if (!match) return { message: text, visitor: null };

  const lines = text.slice(match.index + match[0].length).split(/\r?\n/);
  const found = {};
  let i = lines[0] === "" ? 1 : 0;
  for (; i < lines.length; i++) {
    const m = LINE.exec(lines[i]);
    if (!m) break;
    found[m[1].toLowerCase()] = m[2].trim();
  }
  if (!Object.keys(found).length) return { message: text, visitor: null };

  const visitor = {};
  if (DEVICES.includes(found.device)) visitor.device = found.device;
  if (/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8}){0,3}$/.test(found.language || "")) visitor.language = found.language;
  if (/^[A-Za-z0-9_+\-/]{1,64}$/.test(found["time zone"] || "")) visitor.timeZone = found["time zone"];
  const seen = Date.parse(found["first seen"]);
  if (Number.isFinite(seen)) visitor.firstSeen = new Date(seen).toISOString();
  const pages = Number(found.pages);
  if (Number.isInteger(pages) && pages >= 1 && pages <= 999) visitor.pages = pages;

  return {
    message: `${text.slice(0, match.index)}${lines.slice(i).join("\n")}`.trim(),
    visitor,
  };
}
