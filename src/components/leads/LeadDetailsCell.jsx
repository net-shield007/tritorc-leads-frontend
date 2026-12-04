"use client";

import { Globe, Mail, MailCheck, Package, Phone, MapPin } from "lucide-react";
import { findCountryByPhone } from "@/lib/countryDial";

// Extra facts about a lead for the table, shown only when the lead has them:
// the country (worked out from the phone number), the product asked about, the region of interest,
// how they prefer to be contacted and whether they joined the newsletter.
export default function LeadDetailsCell({ lead }) {
  const country = findCountryByPhone(lead.phone);
  const rows = [
    lead.product_name && { Icon: Package, text: lead.product_name, strong: true },
    lead.region_of_interest && { Icon: MapPin, text: lead.region_of_interest },
    country && { Icon: Globe, text: country.name },
    lead.location && lead.location !== "Not Specified" && { Icon: MapPin, text: lead.location },
    lead.preferred_contact_method && {
      Icon: lead.preferred_contact_method === "phone" ? Phone : Mail,
      text: `Prefers ${lead.preferred_contact_method}`,
    },
    lead.subscribe_newsletter && { Icon: MailCheck, text: "Newsletter" },
  ].filter(Boolean);

  if (rows.length === 0) return <span className="text-gray-400">—</span>;

  return (
    <ul className="max-w-[14rem] space-y-1">
      {rows.map(({ Icon, text, strong }, i) => (
        <li key={i} className={`flex items-center gap-1.5 text-sm ${strong ? "font-medium text-gray-900" : "text-gray-600"}`}>
          <Icon size={14} className="shrink-0 text-gray-400" />
          <span className="truncate" title={text}>{text}</span>
        </li>
      ))}
    </ul>
  );
}
