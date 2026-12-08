"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { qrTypes, qrTypeById, type FieldDef, type Values } from "@/lib/qr/types";
import { defaultDesign, designTemplates, type QrDesign } from "@/lib/qr/design";
import { renderQrSvg } from "@/lib/qr/render";
import { readabilityWarnings } from "@/lib/qr/readability";

const PNG_SIZES = [512, 1024, 2048, 4096];
const MAX_LOGO_BYTES = 200 * 1024;

function initialValues(typeId: string): Values {
  const v: Values = {};
  for (const f of qrTypeById(typeId).fields) if (f.defaultValue) v[f.name] = f.defaultValue;
  return v;
}

export function QrGenerator({ initialType = "url" }: { initialType?: string }) {
  const t = useTranslations("gen");
  const [typeId, setTypeId] = useState(initialType);
  const [values, setValues] = useState<Values>(() => initialValues(initialType));
  const [design, setDesign] = useState<QrDesign>(defaultDesign);
  const [touched, setTouched] = useState(false);
  const [pngSize, setPngSize] = useState(1024);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState(false);
  const [busy, setBusy] = useState(false);

  const def = qrTypeById(typeId);
  const result = useMemo(() => def.build(values), [def, values]);
  const hasInput = Object.values(values).some((v) => v && v !== "false" && v !== "WPA");

  const svg = useMemo(() => {
    if (!result.ok) return null;
    try {
      return renderQrSvg(result.value, design, 512);
    } catch {
      return null;
    }
  }, [result, design]);

  const warnings = result.ok ? readabilityWarnings(design, result.value.length) : [];
  const patch = (p: Partial<QrDesign>) => setDesign((d) => ({ ...d, ...p }));
  const setValue = (name: string, v: string) => {
    setTouched(true);
    setValues((s) => ({ ...s, [name]: v }));
  };
  const changeType = (id: string) => {
    setTypeId(id);
    setValues(initialValues(id));
    setTouched(false);
  };

  async function onLogo(file: File | undefined) {
    setLogoError(null);
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return setLogoError(t("design.logoBadType"));
    if (file.size > MAX_LOGO_BYTES) return setLogoError(t("design.logoTooBig"));
    const url = await new Promise<string>((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = () => rej(new Error("read"));
      r.readAsDataURL(file);
    });
    patch({ logoDataUrl: url });
  }

  async function download(kind: "png" | "svg") {
    if (!result.ok) return;
    setBusy(true);
    setDownloadError(false);
    try {
      const { downloadBlob, svgToBlob, svgToPngBlob } = await import("@/lib/qr/export.client");
      const full = renderQrSvg(result.value, design, pngSize);
      if (kind === "svg") downloadBlob(svgToBlob(full), "qr-code.svg");
      else downloadBlob(await svgToPngBlob(full, pngSize), `qr-code-${pngSize}.png`);
    } catch {
      setDownloadError(true);
    } finally {
      setBusy(false);
    }
  }

  const showError = touched && hasInput && !result.ok;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section aria-labelledby="gen-type">
          <h2 id="gen-type" className="mb-2 text-sm font-semibold">{t("typeLabel")}</h2>
          <div role="tablist" aria-labelledby="gen-type" className="flex flex-wrap gap-2">
            {qrTypes.map((q) => (
              <button key={q.id} role="tab" aria-selected={q.id === typeId} onClick={() => changeType(q.id)}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium ${q.id === typeId ? "border-brand bg-brand text-white" : "border-line bg-white hover:bg-surface"}`}>
                {t(`types.${q.id}`)}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3" aria-live="polite">
          {def.fields.map((f) => (
            <Field key={`${typeId}-${f.name}`} typeId={typeId} f={f} value={values[f.name] ?? ""} onChange={(v) => setValue(f.name, v)} />
          ))}
          {showError && !result.ok && (
            <p role="alert" className="text-sm font-medium text-red-700">{t(`errors.${result.error}`)}</p>
          )}
        </section>

        <details className="rounded-xl border border-line p-4" open>
          <summary className="cursor-pointer font-semibold">{t("design.title")}</summary>
          <div className="mt-4 space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium">{t("design.templates")}</p>
              <div className="flex flex-wrap gap-2">
                {designTemplates.map((tpl) => (
                  <button key={tpl.id} className="btn" onClick={() => patch(tpl.design)}>{t(`design.tpl.${tpl.id}`)}</button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">{t("design.fg")}
                <input type="color" className="field mt-1 h-11 p-1" value={design.fg} onChange={(e) => patch({ fg: e.target.value })} />
              </label>
              <div className="text-sm">
                <label htmlFor="bg-color">{t("design.bg")}</label>
                <input id="bg-color" type="color" disabled={design.bg === "transparent"} className="field mt-1 h-11 p-1"
                  value={design.bg === "transparent" ? "#ffffff" : design.bg} onChange={(e) => patch({ bg: e.target.value })} />
                <label className="mt-2 flex items-center gap-2">
                  <input type="checkbox" checked={design.bg === "transparent"} onChange={(e) => patch({ bg: e.target.checked ? "transparent" : "#ffffff" })} />
                  {t("design.transparent")}
                </label>
              </div>
              <label className="block text-sm">{t("design.dotStyle")}
                <select className="field mt-1" value={design.dotStyle} onChange={(e) => patch({ dotStyle: e.target.value as QrDesign["dotStyle"] })}>
                  {(["square", "rounded", "dots"] as const).map((s) => <option key={s} value={s}>{t(`design.dot.${s}`)}</option>)}
                </select>
              </label>
              <label className="block text-sm">{t("design.cornerStyle")}
                <select className="field mt-1" value={design.cornerStyle} onChange={(e) => patch({ cornerStyle: e.target.value as QrDesign["cornerStyle"] })}>
                  {(["square", "rounded", "dot"] as const).map((s) => <option key={s} value={s}>{t(`design.corner.${s}`)}</option>)}
                </select>
              </label>
              <label className="block text-sm">{t("design.margin")}: {design.margin}
                <input type="range" min={0} max={10} className="mt-2 w-full" value={design.margin} onChange={(e) => patch({ margin: Number(e.target.value) })} />
              </label>
              <label className="block text-sm">{t("design.ecc")}
                <select className="field mt-1" disabled={!!design.logoDataUrl} value={design.logoDataUrl ? "H" : design.ecc} onChange={(e) => patch({ ecc: e.target.value as QrDesign["ecc"] })}>
                  {(["L", "M", "Q", "H"] as const).map((s) => <option key={s} value={s}>{t(`design.eccHint.${s}`)}</option>)}
                </select>
              </label>
            </div>

            <div className="space-y-2 border-t border-line pt-4">
              <label className="block text-sm font-medium">{t("design.logoUpload")}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="field mt-1" onChange={(e) => onLogo(e.target.files?.[0])} />
              </label>
              {logoError && <p role="alert" className="text-sm font-medium text-red-700">{logoError}</p>}
              {design.logoDataUrl && (
                <>
                  <label className="block text-sm">{t("design.logoSize")}: {Math.round(design.logoScale * 100)}%
                    <input type="range" min={10} max={30} className="mt-2 w-full" value={Math.round(design.logoScale * 100)} onChange={(e) => patch({ logoScale: Number(e.target.value) / 100 })} />
                  </label>
                  <p className="text-sm text-muted">{t("design.logoEcc")}</p>
                  <button className="btn" onClick={() => patch({ logoDataUrl: undefined })}>{t("design.logoRemove")}</button>
                </>
              )}
            </div>

            <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
              <label className="block text-sm">{t("design.frame")}
                <select className="field mt-1" value={design.frame} onChange={(e) => patch({ frame: e.target.value as QrDesign["frame"] })}>
                  <option value="none">{t("design.frameNone")}</option>
                  <option value="box">{t("design.frameBox")}</option>
                </select>
              </label>
              {design.frame === "box" && (
                <label className="block text-sm">{t("design.frameText")}
                  <input className="field mt-1" maxLength={40} value={design.frameText} onChange={(e) => patch({ frameText: e.target.value })} />
                </label>
              )}
            </div>
            <button className="btn" onClick={() => setDesign(defaultDesign)}>{t("design.reset")}</button>
          </div>
        </details>
      </div>

      <aside className="lg:sticky lg:top-4 lg:self-start">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-3 text-sm font-semibold">{t("preview")}</h2>
          <div className="flex aspect-square items-center justify-center rounded-xl border border-line bg-[repeating-conic-gradient(#eef1f0_0%_25%,#fff_0%_50%)] bg-[length:16px_16px] p-3">
            {svg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={t("previewAlt")} className="max-h-full max-w-full" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} />
            ) : (
              <p className="px-6 text-center text-sm text-muted">{t("previewEmpty")}</p>
            )}
          </div>

          {warnings.length > 0 && (
            <div role="status" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
              <p className="font-semibold">{t("warnings.title")}</p>
              <ul className="mt-1 list-disc ps-5">{warnings.map((w) => <li key={w}>{t(`warnings.${w}`)}</li>)}</ul>
            </div>
          )}

          <div className="mt-4 space-y-3">
            <label className="block text-sm">{t("download.size")}
              <select className="field mt-1" value={pngSize} onChange={(e) => setPngSize(Number(e.target.value))}>
                {PNG_SIZES.map((s) => <option key={s} value={s}>{s} × {s}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button className="btn btn-primary" disabled={!svg || busy} onClick={() => download("png")}>{t("download.png")}</button>
              <button className="btn" disabled={!svg || busy} onClick={() => download("svg")}>{t("download.svg")}</button>
            </div>
            <p className="text-xs text-muted">{t("download.svgHint")} {t("download.pending")}</p>
            {downloadError && <p role="alert" className="text-sm font-medium text-red-700">{t("download.failed")}</p>}
          </div>
        </div>
      </aside>
    </div>
  );
}

function Field({ typeId, f, value, onChange }: { typeId: string; f: FieldDef; value: string; onChange: (v: string) => void }) {
  const t = useTranslations("gen");
  const id = `f-${typeId}-${f.name}`;
  const label = t(`fields.${f.name}`);
  if (f.kind === "checkbox")
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={value === "true"} onChange={(e) => onChange(e.target.checked ? "true" : "")} />
        {label}
      </label>
    );
  const common = { id, className: "field mt-1", value, onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>) => onChange(e.target.value) };
  const placeholder = ["url", "phone", "profile"].includes(f.name) ? t(`placeholders.${f.name}` as "placeholders.url") : undefined;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}{f.required ? " *" : ""}</label>
      {f.kind === "textarea" ? (
        <textarea {...common} rows={3} />
      ) : f.kind === "select" ? (
        <select {...common}>{f.options?.map((o) => <option key={o} value={o}>{t(`security.${o}` as "security.WPA")}</option>)}</select>
      ) : (
        <input {...common} type={f.kind === "number" ? "number" : f.kind} step={f.kind === "number" ? "any" : undefined}
          inputMode={f.kind === "tel" ? "tel" : undefined} placeholder={placeholder} autoComplete="off" />
      )}
    </div>
  );
}
