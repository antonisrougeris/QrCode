/**
 * Pure payload builders for static QR codes. Static QR codes encode the real
 * destination: no redirect service, no tracking parameters, no branding.
 */
export type Result<T> = { ok: true; value: T } | { ok: false; error: string };
const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const fail = (error: string): Result<never> => ({ ok: false, error });

const SAFE_SCHEMES = ["http:", "https:"];

/** Normalises user input into a safe http(s) URL. Rejects javascript:, data:, file: etc. */
export function buildUrl(input: string): Result<string> {
  const raw = input.trim();
  if (!raw) return fail("empty");
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw);
  // "example.com:8080/x" looks like a scheme; treat host:port as a host.
  const looksHostPort = /^[^/\s:]+:\d+(\/|$)/.test(raw);
  const candidate = hasScheme && !looksHostPort ? raw : `https://${raw}`;
  let u: URL;
  try {
    u = new URL(candidate);
  } catch {
    return fail("invalid_url");
  }
  if (!SAFE_SCHEMES.includes(u.protocol)) return fail("unsafe_scheme");
  if (!u.hostname.includes(".") && u.hostname !== "localhost") return fail("invalid_url");
  return ok(u.toString());
}

export const buildText = (t: string): Result<string> => (t.trim() ? ok(t) : fail("empty"));

export function buildEmail(p: { to: string; subject?: string; body?: string }): Result<string> {
  const to = p.to.trim();
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to)) return fail("invalid_email");
  const q = new URLSearchParams();
  if (p.subject) q.set("subject", p.subject);
  if (p.body) q.set("body", p.body);
  const qs = q.toString().replace(/\+/g, "%20");
  return ok(`mailto:${to}${qs ? `?${qs}` : ""}`);
}

const cleanPhone = (s: string) => s.replace(/[\s().-]/g, "");
const PHONE_RE = /^\+?\d{4,15}$/;

export function buildPhone(phone: string): Result<string> {
  const n = cleanPhone(phone);
  return PHONE_RE.test(n) ? ok(`tel:${n}`) : fail("invalid_phone");
}

export function buildSms(p: { phone: string; message?: string }): Result<string> {
  const n = cleanPhone(p.phone);
  if (!PHONE_RE.test(n)) return fail("invalid_phone");
  return ok(`SMSTO:${n}:${p.message ?? ""}`);
}

/** Escapes the characters that are special in the WIFI: payload grammar. */
const wifiEscape = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");

export function buildWifi(p: {
  ssid: string;
  password?: string;
  security: "WPA" | "WEP" | "nopass";
  hidden?: boolean;
}): Result<string> {
  if (!p.ssid) return fail("empty_ssid");
  if (p.security !== "nopass" && !p.password) return fail("empty_password");
  const pass = p.security === "nopass" ? "" : `P:${wifiEscape(p.password ?? "")};`;
  return ok(`WIFI:T:${p.security};S:${wifiEscape(p.ssid)};${pass}${p.hidden ? "H:true;" : ""};`);
}

const vEscape = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");

export function buildVCard(p: {
  firstName: string;
  lastName?: string;
  org?: string;
  title?: string;
  phone?: string;
  email?: string;
  url?: string;
  address?: string;
}): Result<string> {
  if (!p.firstName.trim()) return fail("empty_name");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${vEscape(p.lastName ?? "")};${vEscape(p.firstName)};;;`,
    `FN:${vEscape([p.firstName, p.lastName].filter(Boolean).join(" "))}`,
  ];
  if (p.org) lines.push(`ORG:${vEscape(p.org)}`);
  if (p.title) lines.push(`TITLE:${vEscape(p.title)}`);
  if (p.phone) {
    const n = cleanPhone(p.phone);
    if (!PHONE_RE.test(n)) return fail("invalid_phone");
    lines.push(`TEL;TYPE=CELL:${n}`);
  }
  if (p.email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) return fail("invalid_email");
    lines.push(`EMAIL:${p.email}`);
  }
  if (p.url) {
    const u = buildUrl(p.url);
    if (!u.ok) return u;
    lines.push(`URL:${u.value}`);
  }
  if (p.address) lines.push(`ADR:;;${vEscape(p.address)};;;;`);
  lines.push("END:VCARD");
  return ok(lines.join("\r\n"));
}

export function buildWhatsApp(p: { phone: string; message?: string }): Result<string> {
  const n = cleanPhone(p.phone).replace(/^\+/, "");
  if (!/^\d{6,15}$/.test(n)) return fail("invalid_phone");
  const q = p.message ? `?text=${encodeURIComponent(p.message)}` : "";
  return ok(`https://wa.me/${n}${q}`);
}

const HANDLE_RE = /^[A-Za-z0-9._-]{1,50}$/;
const stripAt = (s: string) => s.trim().replace(/^@/, "");

export type SocialNetwork = "instagram" | "facebook" | "tiktok" | "telegram" | "linkedin" | "youtube";

/** Accepts either a full profile URL on the expected domain or a bare handle. */
export function buildSocial(network: SocialNetwork, input: string): Result<string> {
  const v = input.trim();
  if (!v) return fail("empty");
  const domains: Record<SocialNetwork, string[]> = {
    instagram: ["instagram.com"],
    facebook: ["facebook.com", "fb.com"],
    tiktok: ["tiktok.com"],
    telegram: ["t.me", "telegram.me"],
    linkedin: ["linkedin.com"],
    youtube: ["youtube.com", "youtu.be"],
  };
  if (/^(https?:\/\/|[\w-]+\.[\w.-]+\/)/i.test(v)) {
    const u = buildUrl(v);
    if (!u.ok) return u;
    const host = new URL(u.value).hostname.replace(/^(www|m)\./, "");
    return domains[network].some((d) => host === d || host.endsWith(`.${d}`))
      ? u
      : fail("wrong_domain");
  }
  const h = stripAt(v);
  if (!HANDLE_RE.test(h)) return fail("invalid_handle");
  const base: Record<SocialNetwork, string> = {
    instagram: `https://instagram.com/${h}`,
    facebook: `https://facebook.com/${h}`,
    tiktok: `https://tiktok.com/@${h}`,
    telegram: `https://t.me/${h}`,
    linkedin: `https://linkedin.com/in/${h}`,
    youtube: `https://youtube.com/@${h}`,
  };
  return ok(base[network]);
}

export function buildLocation(p: { lat: number; lng: number }): Result<string> {
  if (!(p.lat >= -90 && p.lat <= 90 && p.lng >= -180 && p.lng <= 180)) return fail("invalid_coordinates");
  return ok(`geo:${p.lat},${p.lng}`);
}

const icsDate = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function buildCalendarEvent(p: {
  title: string;
  start: Date;
  end: Date;
  location?: string;
  description?: string;
}): Result<string> {
  if (!p.title.trim()) return fail("empty_title");
  if (!(p.end > p.start)) return fail("invalid_range");
  const lines = [
    "BEGIN:VEVENT",
    `SUMMARY:${vEscape(p.title)}`,
    `DTSTART:${icsDate(p.start)}`,
    `DTEND:${icsDate(p.end)}`,
  ];
  if (p.location) lines.push(`LOCATION:${vEscape(p.location)}`);
  if (p.description) lines.push(`DESCRIPTION:${vEscape(p.description)}`);
  lines.push("END:VEVENT");
  return ok(lines.join("\r\n"));
}
