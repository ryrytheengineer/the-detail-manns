// Downloads the original photos from the current site's CDN into
// /public/images so the new site no longer depends on the old one.
// Run on your own machine:  npm run images:pull
// Then add NEXT_PUBLIC_LOCAL_IMAGES=1 to .env.local and restart `npm run dev`.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(root, "public", "images");
const base = "https://img1.wsimg.com/isteam/ip/a99a04c8-6375-462d-906d-93dbc36594ae/";

const source = await readFile(path.join(root, "src", "data", "photos.ts"), "utf8");
const files = [...source.matchAll(/file:\s*"([^"]+)"/g)].map((m) => m[1]);

await mkdir(out, { recursive: true });
let failed = 0;
for (const file of files) {
  const res = await fetch(base + encodeURIComponent(file));
  if (!res.ok) {
    console.error(`✗ ${file} (HTTP ${res.status})`);
    failed++;
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(path.join(out, file), buf);
  console.log(`✓ ${file} (${(buf.length / 1024).toFixed(0)} KB)`);
}
console.log(
  failed
    ? `\n${failed} file(s) failed. Fix those before switching to local images.`
    : "\nAll photos saved. Add NEXT_PUBLIC_LOCAL_IMAGES=1 to .env.local and restart the dev server.",
);
process.exit(failed ? 1 : 0);
