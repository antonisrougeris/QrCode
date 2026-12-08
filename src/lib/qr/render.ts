import QRCode from "qrcode";
import { designSchema, type QrDesign } from "./design";

const f = (n: number) => Number(n.toFixed(3));
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface QrMatrix {
  size: number;
  get: (row: number, col: number) => boolean;
}

export function buildMatrix(payload: string, ecc: QrDesign["ecc"]): QrMatrix {
  const qr = QRCode.create(payload, { errorCorrectionLevel: ecc });
  const { size, data } = qr.modules;
  return { size, get: (r, c) => data[r * size + c] === 1 };
}

const roundedRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${f(x + r)} ${f(y)}h${f(w - 2 * r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}v${f(h - 2 * r)}` +
  `a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(r)}h${f(-(w - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(-r)}` +
  `v${f(-(h - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)}z`;
const circle = (cx: number, cy: number, r: number) =>
  `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0z`;
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;

function shape(style: "square" | "rounded" | "round", x: number, y: number, w: number, r: number) {
  if (style === "square") return rect(x, y, w, w);
  if (style === "rounded") return roundedRect(x, y, w, w, r);
  return circle(x + w / 2, y + w / 2, w / 2);
}

function finderPath(x: number, y: number, style: QrDesign["cornerStyle"]): { ring: string; eye: string } {
  const s = style === "dot" ? "round" : style;
  const ring = shape(s, x, y, 7, 1.8) + shape(s, x + 1, y + 1, 5, 1.1);
  const eye = shape(s, x + 2, y + 2, 3, 0.8);
  return { ring, eye };
}

/**
 * Renders a self-contained SVG for a static QR code. Output is vector, so it is
 * suitable for print. Throws if the design contains unsafe values.
 */
export function renderQrSvg(payload: string, input: Partial<QrDesign> = {}, px = 512): string {
  const d = designSchema.parse(input);
  const ecc = d.logoDataUrl ? "H" : d.ecc; // logos need maximum redundancy
  const m = buildMatrix(payload, ecc);
  const n = m.size;
  const margin = d.margin;
  const total = n + margin * 2;

  const logoSide = d.logoDataUrl ? Math.round(n * d.logoScale) : 0;
  const logoStart = Math.floor((n - logoSide) / 2);
  const inLogo = (r: number, c: number) =>
    logoSide > 0 && r >= logoStart - 1 && r < logoStart + logoSide + 1 && c >= logoStart - 1 && c < logoStart + logoSide + 1;
  const inFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

  const dotShape = d.dotStyle === "dots" ? "round" : d.dotStyle;
  let dots = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!m.get(r, c) || inFinder(r, c) || inLogo(r, c)) continue;
      dots += shape(dotShape, margin + c, margin + r, 1, 0.32);
    }
  }
  let rings = "";
  let eyes = "";
  for (const [r, c] of [[0, 0], [0, n - 7], [n - 7, 0]] as const) {
    const p = finderPath(margin + c, margin + r, d.cornerStyle);
    rings += p.ring;
    eyes += p.eye;
  }

  const hasFrame = d.frame === "box";
  const labelH = hasFrame && d.frameText ? 5 : 0;
  const pad = hasFrame ? 1.5 : 0;
  const W = total + pad * 2;
  const H = total + pad * 2 + labelH;
  const bgFill = d.bg === "transparent" ? "none" : d.bg;
  const ox = pad;

  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}" width="${px}" height="${f((px * H) / W)}" shape-rendering="geometricPrecision">`;
  if (hasFrame) {
    out += `<rect x="0.5" y="0.5" width="${f(W - 1)}" height="${f(H - 1)}" rx="2" fill="${bgFill}" stroke="${d.fg}" stroke-width="1"/>`;
  } else if (bgFill !== "none") {
    out += `<rect width="${f(W)}" height="${f(H)}" fill="${bgFill}"/>`;
  }
  out += `<g transform="translate(${ox} ${pad})" fill="${d.fg}">`;
  out += `<path d="${dots}"/><path d="${rings}" fill-rule="evenodd"/><path d="${eyes}"/>`;
  if (d.logoDataUrl) {
    const lx = margin + logoStart;
    const pad1 = 0.6;
    out += `<rect x="${lx - pad1}" y="${lx - pad1}" width="${logoSide + pad1 * 2}" height="${logoSide + pad1 * 2}" rx="1" fill="${d.bg === "transparent" ? "#ffffff" : d.bg}"/>`;
    out += `<image href="${d.logoDataUrl}" x="${lx}" y="${lx}" width="${logoSide}" height="${logoSide}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  out += `</g>`;
  if (labelH) {
    const ly = pad + total;
    out += `<text x="${f(W / 2)}" y="${f(ly + labelH * 0.68)}" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="700" font-size="2.6" fill="${d.fg}">${esc(d.frameText)}</text>`;
  }
  return out + `</svg>`;
}
