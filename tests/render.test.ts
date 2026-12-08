import { describe, it, expect } from "vitest";
import { Resvg } from "@resvg/resvg-js";
import jsQR from "jsqr";
import { renderQrSvg } from "@/lib/qr/render";
import { readabilityWarnings, contrastRatio } from "@/lib/qr/readability";
import { defaultDesign } from "@/lib/qr/design";
import { buildWifi, buildVCard } from "@/lib/qr/payloads";

/** Rasterises the real exported SVG, then decodes it, like a phone camera would. */
function decode(svg: string, width = 900): string | null {
  const png = new Resvg(svg, { fitTo: { mode: "width", value: width }, background: "white" }).render();
  const code = jsQR(new Uint8ClampedArray(png.pixels), png.width, png.height);
  return code?.data ?? null;
}

const payload = "https://example.com/hello?x=1";

describe("exported SVG decodes", () => {
  const styles = [
    { dotStyle: "square", cornerStyle: "square" },
    { dotStyle: "rounded", cornerStyle: "rounded" },
    { dotStyle: "dots", cornerStyle: "dot" },
  ] as const;
  it.each(styles)("style %o", (s) => {
    expect(decode(renderQrSvg(payload, s))).toBe(payload);
  });
  it("custom colours", () => {
    expect(decode(renderQrSvg(payload, { fg: "#0f766e", bg: "#fff7ed" }))).toBe(payload);
  });
  it("wifi and vcard payloads", () => {
    const w = buildWifi({ ssid: "Cafe", password: "secret;1", security: "WPA" });
    const v = buildVCard({ firstName: "Ana", phone: "+302101234567" });
    if (!w.ok || !v.ok) throw new Error("payload");
    expect(decode(renderQrSvg(w.value))).toBe(w.value);
    expect(decode(renderQrSvg(v.value))).toBe(v.value);
  });
  it("with a centred logo (forces ECC H)", () => {
    const png1x1 =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    expect(decode(renderQrSvg(payload, { logoDataUrl: png1x1, logoScale: 0.2 }))).toBe(payload);
  });
});

describe("safety", () => {
  it("rejects injected colours and logos", () => {
    expect(() => renderQrSvg(payload, { fg: '#000"/><script>' as string })).toThrow();
    expect(() => renderQrSvg(payload, { logoDataUrl: 'data:image/svg+xml;base64,AAA" onload="x' })).toThrow();
  });
  it("escapes frame text", () => {
    const svg = renderQrSvg(payload, { frame: "box", frameText: "<b>&" });
    expect(svg).toContain("&lt;b&gt;&amp;");
    expect(svg).not.toContain("<b>");
  });
});

describe("readability warnings", () => {
  it("flags low contrast, inverted and logo issues", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(readabilityWarnings({ ...defaultDesign, fg: "#aaaaaa" }, 20)).toContain("low_contrast");
    expect(readabilityWarnings({ ...defaultDesign, fg: "#ffffff", bg: "#000000" }, 20)).toContain("inverted");
    const w = readabilityWarnings({ ...defaultDesign, logoDataUrl: "data:image/png;base64,AA", logoScale: 0.3 }, 20);
    expect(w).toEqual(expect.arrayContaining(["big_logo", "logo_low_ecc"]));
    expect(readabilityWarnings(defaultDesign, 20)).toEqual([]);
  });
});
