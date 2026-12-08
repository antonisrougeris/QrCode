/**
 * Temporary brand identity. Every user-visible name, domain and color
 * comes from here so the final brand can be swapped in one place.
 */
export const brand = {
  name: "QRlytic",
  shortName: "QRlytic",
  tagline: "Free QR codes. Smart features. No hidden subscriptions.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  shortLinkBase: process.env.NEXT_PUBLIC_SHORT_LINK_BASE ?? "http://localhost:3000/s",
  supportEmail: "support@example.com",
  colors: { primary: "#0f766e", primaryInk: "#ffffff" },
} as const;
