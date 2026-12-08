import { describe, it, expect } from "vitest";
import * as P from "@/lib/qr/payloads";

describe("buildUrl", () => {
  it("adds https to bare domains", () => {
    expect(P.buildUrl("example.com/a")).toEqual({ ok: true, value: "https://example.com/a" });
  });
  it("keeps host:port as a host", () => {
    const r = P.buildUrl("localhost:3000/x");
    expect(r.ok && r.value).toBe("https://localhost:3000/x");
  });
  it.each(["javascript:alert(1)", "data:text/html,<script>", "file:///etc/passwd", "ftp://x.com"])(
    "rejects unsafe scheme %s",
    (u) => expect(P.buildUrl(u)).toEqual({ ok: false, error: "unsafe_scheme" }),
  );
  it("rejects empty and hostless input", () => {
    expect(P.buildUrl("  ").ok).toBe(false);
    expect(P.buildUrl("notaurl").ok).toBe(false);
  });
});

describe("buildWifi", () => {
  it("escapes special characters", () => {
    const r = P.buildWifi({ ssid: 'a;b:"c"', password: "p\\w,d", security: "WPA" });
    expect(r).toEqual({ ok: true, value: 'WIFI:T:WPA;S:a\\;b\\:\\"c\\";P:p\\\\w\\,d;;' });
  });
  it("supports open networks and hidden flag", () => {
    const r = P.buildWifi({ ssid: "cafe", security: "nopass", hidden: true });
    expect(r).toEqual({ ok: true, value: "WIFI:T:nopass;S:cafe;H:true;;" });
  });
  it("requires a password for secured networks", () => {
    expect(P.buildWifi({ ssid: "x", security: "WPA" }).ok).toBe(false);
  });
});

describe("buildVCard", () => {
  it("builds a vCard 3.0 with escaping", () => {
    const r = P.buildVCard({ firstName: "Ana", lastName: "K;s", phone: "+30 210 123 4567", email: "a@b.gr" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toContain("BEGIN:VCARD\r\nVERSION:3.0");
      expect(r.value).toContain("N:K\\;s;Ana;;;");
      expect(r.value).toContain("TEL;TYPE=CELL:+302101234567");
      expect(r.value.endsWith("END:VCARD")).toBe(true);
    }
  });
  it("rejects bad phone", () => {
    expect(P.buildVCard({ firstName: "A", phone: "abc" }).ok).toBe(false);
  });
});

describe("other payloads", () => {
  it("email", () => {
    expect(P.buildEmail({ to: "a@b.co", subject: "Hi there" })).toEqual({ ok: true, value: "mailto:a@b.co?subject=Hi%20there" });
    expect(P.buildEmail({ to: "nope" }).ok).toBe(false);
  });
  it("sms and phone", () => {
    expect(P.buildSms({ phone: "+30 697 000 0000", message: "hi" })).toEqual({ ok: true, value: "SMSTO:+306970000000:hi" });
    expect(P.buildPhone("12").ok).toBe(false);
  });
  it("whatsapp", () => {
    expect(P.buildWhatsApp({ phone: "+30 697 000 0000", message: "a b" })).toEqual({ ok: true, value: "https://wa.me/306970000000?text=a%20b" });
  });
  it("social handles and urls", () => {
    expect(P.buildSocial("instagram", "@some.one")).toEqual({ ok: true, value: "https://instagram.com/some.one" });
    expect(P.buildSocial("tiktok", "@x")).toEqual({ ok: true, value: "https://tiktok.com/@x" });
    expect(P.buildSocial("instagram", "https://www.instagram.com/x/").ok).toBe(true);
    expect(P.buildSocial("instagram", "https://evil.com/x")).toEqual({ ok: false, error: "wrong_domain" });
  });
  it("location", () => {
    expect(P.buildLocation({ lat: 37.98, lng: 23.72 })).toEqual({ ok: true, value: "geo:37.98,23.72" });
    expect(P.buildLocation({ lat: 91, lng: 0 }).ok).toBe(false);
  });
  it("calendar", () => {
    const r = P.buildCalendarEvent({ title: "Party", start: new Date("2027-01-01T18:00:00Z"), end: new Date("2027-01-01T20:00:00Z") });
    expect(r.ok && r.value).toContain("DTSTART:20270101T180000Z");
    expect(P.buildCalendarEvent({ title: "x", start: new Date(2), end: new Date(1) }).ok).toBe(false);
  });
});
