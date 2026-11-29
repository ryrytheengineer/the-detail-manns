import { readdir } from "node:fs/promises";
import path from "node:path";

/**
 * Before / after pairs.
 *
 * To add a pair, drop two photos into /public/images/before-after named
 *
 *     <anything>-before.jpg
 *     <anything>-after.jpg
 *
 * (jpg, jpeg, png or webp). They are picked up automatically, in file-name
 * order, and the caption is made from the name: "02-suv-cargo-area-before.jpg"
 * becomes "Suv cargo area". Put captions you want to control in CAPTIONS.
 * Shoot both frames from the same spot where possible: the slider lines the
 * two photos up exactly.
 */

export type Pair = {
  id: string;
  caption: string;
  /** CSS aspect-ratio of the comparison frame. */
  aspect: string;
  before: { src: string; position?: string };
  after: { src: string; position?: string };
  note?: string;
};

/** Optional caption overrides, keyed by the file-name stem (without -before/-after). */
const CAPTIONS: Record<string, string> = {};

/**
 * The one before/after on the current site is a single combined image
 * (1170 x 2080: before on top, after below, each with a label baked in).
 * Each half is shown through a wide window placed to leave the baked labels
 * out of frame.
 */
const fromCurrentSite: Pair = {
  id: "cargo-area",
  caption: "SUV cargo area",
  aspect: "2 / 1",
  before: { src: "blob-cdc2bcb.png", position: "50% 13%" },
  after: { src: "blob-cdc2bcb.png", position: "50% 83%" },
  note: "Cut from one combined photo, so the two frames do not line up exactly.",
};

function captionFrom(stem: string) {
  if (CAPTIONS[stem]) return CAPTIONS[stem];
  const words = stem.replace(/^\d+[-_ ]*/, "").replace(/[-_]+/g, " ").trim();
  return words ? words[0].toUpperCase() + words.slice(1) : "Before and after";
}

export async function getBeforeAfterPairs(): Promise<Pair[]> {
  "use cache";
  const dir = path.join(process.cwd(), "public", "images", "before-after");
  let files: string[] = [];
  try {
    files = await readdir(dir);
  } catch {
    /* folder not there yet */
  }
  const found = new Map<string, { before?: string; after?: string }>();
  for (const f of files.sort()) {
    const m = f.match(/^(.*)[-_ ](before|after)\.(jpe?g|png|webp)$/i);
    if (!m) continue;
    const entry = found.get(m[1]) ?? {};
    entry[m[2].toLowerCase() as "before" | "after"] = `/images/before-after/${f}`;
    found.set(m[1], entry);
  }
  const local: Pair[] = [];
  for (const [stem, e] of found) {
    if (e.before && e.after) {
      local.push({
        id: stem,
        caption: captionFrom(stem),
        aspect: "3 / 2",
        before: { src: e.before },
        after: { src: e.after },
      });
    }
  }
  return [...local, fromCurrentSite];
}
