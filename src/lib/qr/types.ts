import * as P from "./payloads";

export type FieldKind = "text" | "url" | "email" | "tel" | "password" | "textarea" | "select" | "number" | "datetime-local" | "checkbox";
export interface FieldDef { name: string; kind: FieldKind; options?: string[]; required?: boolean; defaultValue?: string }
export type Values = Record<string, string>;
export interface QrTypeDef { id: string; fields: FieldDef[]; build: (v: Values) => P.Result<string> }

const num = (s: string | undefined) => (s && s.trim() !== "" ? Number(s) : NaN);
const social = (n: P.SocialNetwork): QrTypeDef => ({
  id: n,
  fields: [{ name: "profile", kind: "text", required: true }],
  build: (v) => P.buildSocial(n, v.profile ?? ""),
});

export const qrTypes: QrTypeDef[] = [
  { id: "url", fields: [{ name: "url", kind: "text", required: true }], build: (v) => P.buildUrl(v.url ?? "") },
  { id: "text", fields: [{ name: "text", kind: "textarea", required: true }], build: (v) => P.buildText(v.text ?? "") },
  {
    id: "email",
    fields: [
      { name: "to", kind: "email", required: true },
      { name: "subject", kind: "text" },
      { name: "body", kind: "textarea" },
    ],
    build: (v) => P.buildEmail({ to: v.to ?? "", subject: v.subject, body: v.body }),
  },
  { id: "phone", fields: [{ name: "phone", kind: "tel", required: true }], build: (v) => P.buildPhone(v.phone ?? "") },
  {
    id: "sms",
    fields: [{ name: "phone", kind: "tel", required: true }, { name: "message", kind: "textarea" }],
    build: (v) => P.buildSms({ phone: v.phone ?? "", message: v.message }),
  },
  {
    id: "wifi",
    fields: [
      { name: "ssid", kind: "text", required: true },
      { name: "security", kind: "select", options: ["WPA", "WEP", "nopass"], defaultValue: "WPA" },
      { name: "password", kind: "password" },
      { name: "hidden", kind: "checkbox" },
    ],
    build: (v) =>
      P.buildWifi({
        ssid: v.ssid ?? "",
        password: v.password,
        security: (v.security as "WPA" | "WEP" | "nopass") || "WPA",
        hidden: v.hidden === "true",
      }),
  },
  {
    id: "vcard",
    fields: [
      { name: "firstName", kind: "text", required: true },
      { name: "lastName", kind: "text" },
      { name: "org", kind: "text" },
      { name: "title", kind: "text" },
      { name: "phone", kind: "tel" },
      { name: "email", kind: "email" },
      { name: "website", kind: "text" },
      { name: "address", kind: "text" },
    ],
    build: (v) => P.buildVCard({ firstName: v.firstName ?? "", lastName: v.lastName, org: v.org, title: v.title, phone: v.phone, email: v.email, url: v.website, address: v.address }),
  },
  {
    id: "whatsapp",
    fields: [{ name: "phone", kind: "tel", required: true }, { name: "message", kind: "textarea" }],
    build: (v) => P.buildWhatsApp({ phone: v.phone ?? "", message: v.message }),
  },
  social("instagram"),
  social("facebook"),
  social("tiktok"),
  social("youtube"),
  social("linkedin"),
  social("telegram"),
  {
    id: "location",
    fields: [{ name: "lat", kind: "number", required: true }, { name: "lng", kind: "number", required: true }],
    build: (v) => {
      const lat = num(v.lat), lng = num(v.lng);
      return Number.isFinite(lat) && Number.isFinite(lng) ? P.buildLocation({ lat, lng }) : { ok: false, error: "invalid_coordinates" };
    },
  },
  {
    id: "event",
    fields: [
      { name: "summary", kind: "text", required: true },
      { name: "start", kind: "datetime-local", required: true },
      { name: "end", kind: "datetime-local", required: true },
      { name: "location", kind: "text" },
      { name: "description", kind: "textarea" },
    ],
    build: (v) => {
      const start = new Date(v.start ?? ""), end = new Date(v.end ?? "");
      if (isNaN(start.getTime()) || isNaN(end.getTime())) return { ok: false, error: "invalid_range" };
      return P.buildCalendarEvent({ title: v.summary ?? "", start, end, location: v.location, description: v.description });
    },
  },
];

export const qrTypeById = (id: string) => qrTypes.find((t) => t.id === id) ?? qrTypes[0]!;
