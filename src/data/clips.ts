/**
 * Walkaround clips.
 *
 * Real footage shot by The Detail Manns after each job (from the shared Drive
 * folder). Each clip lives in /public/video as `<file>.mp4` (720x1280, muted)
 * with a matching `<file>.jpg` poster. To add one, transcode it the same way
 * (see README, "Video"), drop both files in /public/video and add an entry.
 *
 * Captions describe only what is visible: body style and colour.
 */

/**
 * `paint` is the colour of the car in the clip, as a plain name and a hex
 * picked by eye from the footage. It drives the small colour chips and the
 * tile accents. These are descriptions, not factory paint names.
 */
export type Clip = { file: string; caption: string; alt: string; paint: { name: string; hex: string } };

export const clips = {
  /**
   * Formerly the homepage header (not used at present). NOT a customer car: a surface study generated in
   * Higgsfield, colour-matched to Josh's own hood photo. Never caption it as
   * a job. Currently the 480p draft; replace both files with the 1080p render.
   */
  surface: { file: "surface", caption: "Surface study", alt: "Water running off dark car paint and leaving it dry and glossy", paint: { name: "Black", hex: "#0b0d0f" } },
  blueSedan: { file: "img_4442", caption: "Sedan, blue", alt: "Walkaround of a dark blue sedan on a driveway after a detail", paint: { name: "Navy", hex: "#16235a" } },
  whiteCoupe: { file: "img_4676", caption: "Coupe, white", alt: "Walkaround of a white sports coupe after a detail", paint: { name: "White", hex: "#ecece8" } },
  whiteCoupeRear: { file: "img_4673", caption: "Coupe, white, rear", alt: "Rear of a white sports coupe after a detail", paint: { name: "White", hex: "#ecece8" } },
  blackPickup: { file: "img_5873", caption: "Pickup, black", alt: "Walkaround of a black pickup truck after a detail", paint: { name: "Black", hex: "#101113" } },
  redInterior: { file: "img_4725", caption: "Interior, red leather", alt: "Rear cabin with red quilted leather seats after an interior detail", paint: { name: "Red leather", hex: "#a3231d" } },
  blueCoupe: { file: "img_5371", caption: "Coupe, blue", alt: "Walkaround of a blue coupe after a detail", paint: { name: "Steel blue", hex: "#46628f" } },
  whiteSuv: { file: "img_4209", caption: "Electric SUV, white", alt: "Walkaround of a white electric SUV after a detail", paint: { name: "White", hex: "#efefec" } },
  blackCrossover: { file: "img_5765", caption: "Crossover, black", alt: "Walkaround of a black crossover after a detail", paint: { name: "Black", hex: "#0f1012" } },
  greySedan: { file: "img_3909", caption: "Electric sedan, grey", alt: "Walkaround of a grey electric sedan, still wet from the wash", paint: { name: "Graphite", hex: "#55585e" } },
  greySedanWheel: { file: "img_4250", caption: "Electric sedan, grey, wheel", alt: "Front wheel and fender of a grey electric sedan after a detail", paint: { name: "Graphite", hex: "#55585e" } },
  motorcycle: { file: "img_5838", caption: "Touring motorcycle", alt: "Walkaround of a touring motorcycle after a detail", paint: { name: "Black and chrome", hex: "#26282c" } },
  greyPickup: { file: "img_4732", caption: "Pickup, grey", alt: "Grey pickup truck parked after a detail", paint: { name: "Olive grey", hex: "#62665f" } },
  blackInterior: { file: "img_5762", caption: "Interior, black leather", alt: "Front cabin with black leather seats after an interior detail", paint: { name: "Black leather", hex: "#1a1a1c" } },
  blueInterior: { file: "img_5424", caption: "Interior, grey cloth", alt: "Driver's side cabin after an interior detail", paint: { name: "Grey", hex: "#7d8086" } },
} satisfies Record<string, Clip>;

/**
 * The van on the road, shown at the top of the homepage. NOT filmed: an AI
 * render (Higgsfield) made from the two real photos of the wrapped van. This
 * cut uses only the first half of that render, where the van is far enough
 * away that its lettering cannot be read (close up, the web address is not
 * letter-perfect), slowed to a little over twice its length. Replace all
 * three files (`van-road.mp4`, `van-road-sm.mp4`, `van-road.jpg`) if real
 * footage of the van becomes available.
 */
export const vanRoad = {
  file: "van-road",
  small: "van-road-sm",
  alt: "The Detail Manns van, black with amber and white striping, on a wet road through autumn trees",
};

export type ClipKey = keyof typeof clips;

/**
 * The four walkarounds a visitor can move through by hand on the homepage.
 * Each also needs a copy in /public/video/scrub (see README, "Video"): the
 * same clip encoded with a key frame every few frames so it can be stepped
 * through smoothly. Titles describe only what is visible.
 */
export const featured: { clip: ClipKey; title: string }[] = [
  { clip: "whiteCoupe", title: "White coupe" },
  { clip: "blackPickup", title: "Black pickup" },
  { clip: "redInterior", title: "Red leather cabin" },
  { clip: "blueSedan", title: "Blue sedan" },
];

/** Every walkaround shown on the site, strongest first. */
export const reel: ClipKey[] = [
  "whiteCoupe",
  "blackPickup",
  "redInterior",
  "blueSedan",
  "blackInterior",
  "blueCoupe",
  "whiteSuv",
  "motorcycle",
  "greySedan",
  "blackCrossover",
  "whiteCoupeRear",
  "greyPickup",
];

/** The walkarounds that are not in `featured`, for the strip under the viewer. */
export const moreWork: ClipKey[] = reel.filter((k) => !featured.some((f) => f.clip === k));
