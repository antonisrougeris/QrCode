/** SEO tool pages. Each has a distinct search intent, a preset QR type and its own copy in messages/*.json (tools.<key>). */
export interface ToolPage { slug: string; key: string; type: string }
export const toolPages: ToolPage[] = [
  { slug: "qr-code-generator", key: "generator", type: "url" },
  { slug: "wifi-qr-code-generator", key: "wifi", type: "wifi" },
  { slug: "vcard-qr-code-generator", key: "vcard", type: "vcard" },
  { slug: "whatsapp-qr-code-generator", key: "whatsapp", type: "whatsapp" },
];
export const toolBySlug = (s: string) => toolPages.find((t) => t.slug === s);
