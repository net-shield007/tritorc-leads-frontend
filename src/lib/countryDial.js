// Countries offered in the phone field, with their international dial codes.
// Order matters for shared codes: the first entry wins when a number is matched
// by prefix (+7 resolves to Kazakhstan, +1 to the United States).
export const COUNTRIES = [
  { iso: "SA", name: "Saudi Arabia", dial: "+966" },
  { iso: "AE", name: "United Arab Emirates", dial: "+971" },
  { iso: "QA", name: "Qatar", dial: "+974" },
  { iso: "KW", name: "Kuwait", dial: "+965" },
  { iso: "OM", name: "Oman", dial: "+968" },
  { iso: "BH", name: "Bahrain", dial: "+973" },
  { iso: "IN", name: "India", dial: "+91" },
  { iso: "PK", name: "Pakistan", dial: "+92" },
  { iso: "BD", name: "Bangladesh", dial: "+880" },
  { iso: "LK", name: "Sri Lanka", dial: "+94" },
  { iso: "NP", name: "Nepal", dial: "+977" },
  { iso: "EG", name: "Egypt", dial: "+20" },
  { iso: "JO", name: "Jordan", dial: "+962" },
  { iso: "LB", name: "Lebanon", dial: "+961" },
  { iso: "IQ", name: "Iraq", dial: "+964" },
  { iso: "IR", name: "Iran", dial: "+98" },
  { iso: "IL", name: "Israel", dial: "+972" },
  { iso: "TR", name: "Türkiye", dial: "+90" },
  { iso: "YE", name: "Yemen", dial: "+967" },
  { iso: "SY", name: "Syria", dial: "+963" },
  { iso: "LY", name: "Libya", dial: "+218" },
  { iso: "DZ", name: "Algeria", dial: "+213" },
  { iso: "MA", name: "Morocco", dial: "+212" },
  { iso: "TN", name: "Tunisia", dial: "+216" },
  { iso: "SD", name: "Sudan", dial: "+249" },
  { iso: "NG", name: "Nigeria", dial: "+234" },
  { iso: "GH", name: "Ghana", dial: "+233" },
  { iso: "KE", name: "Kenya", dial: "+254" },
  { iso: "ZA", name: "South Africa", dial: "+27" },
  { iso: "TZ", name: "Tanzania", dial: "+255" },
  { iso: "UG", name: "Uganda", dial: "+256" },
  { iso: "ET", name: "Ethiopia", dial: "+251" },
  { iso: "AO", name: "Angola", dial: "+244" },
  { iso: "MZ", name: "Mozambique", dial: "+258" },
  { iso: "KZ", name: "Kazakhstan", dial: "+7" },
  { iso: "RU", name: "Russia", dial: "+7" },
  { iso: "AZ", name: "Azerbaijan", dial: "+994" },
  { iso: "TM", name: "Turkmenistan", dial: "+993" },
  { iso: "UZ", name: "Uzbekistan", dial: "+998" },
  { iso: "GE", name: "Georgia", dial: "+995" },
  { iso: "AM", name: "Armenia", dial: "+374" },
  { iso: "CN", name: "China", dial: "+86" },
  { iso: "JP", name: "Japan", dial: "+81" },
  { iso: "KR", name: "South Korea", dial: "+82" },
  { iso: "SG", name: "Singapore", dial: "+65" },
  { iso: "MY", name: "Malaysia", dial: "+60" },
  { iso: "ID", name: "Indonesia", dial: "+62" },
  { iso: "TH", name: "Thailand", dial: "+66" },
  { iso: "VN", name: "Vietnam", dial: "+84" },
  { iso: "PH", name: "Philippines", dial: "+63" },
  { iso: "HK", name: "Hong Kong", dial: "+852" },
  { iso: "TW", name: "Taiwan", dial: "+886" },
  { iso: "AU", name: "Australia", dial: "+61" },
  { iso: "NZ", name: "New Zealand", dial: "+64" },
  { iso: "GB", name: "United Kingdom", dial: "+44" },
  { iso: "DE", name: "Germany", dial: "+49" },
  { iso: "FR", name: "France", dial: "+33" },
  { iso: "IT", name: "Italy", dial: "+39" },
  { iso: "ES", name: "Spain", dial: "+34" },
  { iso: "NL", name: "Netherlands", dial: "+31" },
  { iso: "BE", name: "Belgium", dial: "+32" },
  { iso: "SE", name: "Sweden", dial: "+46" },
  { iso: "NO", name: "Norway", dial: "+47" },
  { iso: "DK", name: "Denmark", dial: "+45" },
  { iso: "FI", name: "Finland", dial: "+358" },
  { iso: "PL", name: "Poland", dial: "+48" },
  { iso: "PT", name: "Portugal", dial: "+351" },
  { iso: "GR", name: "Greece", dial: "+30" },
  { iso: "CH", name: "Switzerland", dial: "+41" },
  { iso: "AT", name: "Austria", dial: "+43" },
  { iso: "IE", name: "Ireland", dial: "+353" },
  { iso: "RO", name: "Romania", dial: "+40" },
  { iso: "US", name: "United States", dial: "+1" },
  { iso: "CA", name: "Canada", dial: "+1" },
  { iso: "MX", name: "Mexico", dial: "+52" },
  { iso: "BR", name: "Brazil", dial: "+55" },
  { iso: "AR", name: "Argentina", dial: "+54" },
  { iso: "CL", name: "Chile", dial: "+56" },
  { iso: "CO", name: "Colombia", dial: "+57" },
  { iso: "PE", name: "Peru", dial: "+51" },
  { iso: "VE", name: "Venezuela", dial: "+58" },
];

export function getCountryByIso(iso) {
  return COUNTRIES.find((c) => c.iso === iso) || null;
}

// "+966 54 439 3052" or "00966544393052" -> Saudi Arabia. Longest dial code wins.
export function findCountryByPhone(phone) {
  const raw = String(phone || "").trim();
  if (!/^(\+|00)/.test(raw)) return null;
  const digits = raw.replace(/^(\+|00)/, "").replace(/\D/g, "");
  let best = null;
  for (const c of COUNTRIES) {
    const code = c.dial.slice(1);
    if (digits.startsWith(code) && (!best || code.length > best.dial.length - 1)) best = c;
  }
  return best;
}

// Country pre-selected in the phone field, from the page the visitor is on.
const PATH_COUNTRY = { gcc: "SA", "en-gcc": "SA", casp: "KZ", "en-casp": "KZ", uk: "GB" };

export function defaultIsoForPath(pathname) {
  const first = String(pathname || "").split("/").filter(Boolean)[0] || "";
  const key = first.toLowerCase();
  if (PATH_COUNTRY[key]) return PATH_COUNTRY[key];
  if (key.length === 2 && getCountryByIso(key.toUpperCase())) return key.toUpperCase();
  return "IN";
}
