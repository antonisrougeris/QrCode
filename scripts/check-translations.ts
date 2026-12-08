import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

type Dict = Record<string, unknown>;
const dir = join(process.cwd(), "messages");
const flat = (o: unknown, p = ""): string[] =>
  typeof o === "object" && o !== null
    ? Array.isArray(o)
      ? o.flatMap((v, i) => flat(v, `${p}[${i}]`))
      : Object.entries(o as Dict).flatMap(([k, v]) => flat(v, p ? `${p}.${k}` : k))
    : [p];

const load = (f: string) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Dict;
const base = new Set(flat(load("en.json")));
let failed = false;
for (const f of readdirSync(dir).filter((x) => x.endsWith(".json") && x !== "en.json")) {
  const keys = new Set(flat(load(f)));
  const missing = [...base].filter((k) => !keys.has(k));
  const extra = [...keys].filter((k) => !base.has(k));
  if (missing.length || extra.length) {
    failed = true;
    console.error(`${f}: ${missing.length} missing, ${extra.length} extra`);
    missing.slice(0, 10).forEach((k) => console.error("  missing", k));
    extra.slice(0, 10).forEach((k) => console.error("  extra", k));
  } else console.log(`${f}: complete (${keys.size} keys)`);
}
process.exit(failed ? 1 : 0);
