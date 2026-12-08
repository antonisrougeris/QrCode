import { z } from "zod";

const color = z.union([z.literal("transparent"), z.string().regex(/^#[0-9a-fA-F]{6}$/)]);
const logo = z
  .string()
  .regex(/^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/)
  .max(700_000);

export const designSchema = z.object({
  fg: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#111111"),
  bg: color.default("#ffffff"),
  dotStyle: z.enum(["square", "rounded", "dots"]).default("square"),
  cornerStyle: z.enum(["square", "rounded", "dot"]).default("square"),
  margin: z.number().int().min(0).max(10).default(4),
  ecc: z.enum(["L", "M", "Q", "H"]).default("M"),
  logoDataUrl: logo.optional(),
  logoScale: z.number().min(0.1).max(0.3).default(0.2),
  frame: z.enum(["none", "box"]).default("none"),
  frameText: z.string().max(40).default(""),
});

export type QrDesign = z.infer<typeof designSchema>;
export const defaultDesign: QrDesign = designSchema.parse({});

export type DesignTemplate = { id: string; design: Partial<QrDesign> };
export const designTemplates: DesignTemplate[] = [
  { id: "classic", design: { fg: "#111111", bg: "#ffffff", dotStyle: "square", cornerStyle: "square" } },
  { id: "soft", design: { fg: "#0f766e", bg: "#ffffff", dotStyle: "rounded", cornerStyle: "rounded" } },
  { id: "dots", design: { fg: "#1d4ed8", bg: "#ffffff", dotStyle: "dots", cornerStyle: "dot" } },
  { id: "ink", design: { fg: "#7c2d12", bg: "#fff7ed", dotStyle: "rounded", cornerStyle: "square" } },
];
