import type { QrDesign } from "./design";

export type Warning =
  | "low_contrast"
  | "inverted"
  | "transparent_bg"
  | "big_logo"
  | "logo_low_ecc"
  | "small_margin"
  | "long_payload";

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Heuristic warnings. They never block a download; they tell users what may hurt scanning. */
export function readabilityWarnings(d: QrDesign, payloadLength: number): Warning[] {
  const w: Warning[] = [];
  if (d.bg === "transparent") w.push("transparent_bg");
  else {
    if (contrastRatio(d.fg, d.bg) < 4) w.push("low_contrast");
    if (lum(d.fg) > lum(d.bg)) w.push("inverted");
  }
  if (d.logoDataUrl) {
    if (d.logoScale > 0.25) w.push("big_logo");
    if (d.ecc === "L" || d.ecc === "M") w.push("logo_low_ecc");
  }
  if (d.margin < 4) w.push("small_margin");
  if (payloadLength > 600) w.push("long_payload");
  return w;
}
