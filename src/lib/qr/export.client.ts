/** Browser-only export helpers. Heavy work stays lazy and off the server. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.replace(/[^\w.-]+/g, "_");
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const svgToBlob = (svg: string) => new Blob([svg], { type: "image/svg+xml" });

export async function svgToPngBlob(svg: string, widthPx: number): Promise<Blob> {
  const img = new Image();
  const url = URL.createObjectURL(svgToBlob(svg));
  try {
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("render_failed"));
      img.src = url;
    });
    const ratio = img.naturalHeight / img.naturalWidth || 1;
    const canvas = document.createElement("canvas");
    canvas.width = widthPx;
    canvas.height = Math.round(widthPx * ratio);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no_canvas");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode_failed"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
