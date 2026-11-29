/**
 * Photo asset slots.
 *
 * Every image is a real photo from The Detail Manns' current website. Nothing
 * here is stock. To replace a photo, drop the new file in /public/images and
 * change `file` (and `alt`) for that slot. `position` is the CSS
 * object-position used when the slot crops the photo.
 *
 * Captions describe only what is visible. Do not add makes, models or service
 * claims unless Josh confirms them.
 */

export type Photo = {
  file: string;
  alt: string;
  width: number;
  height: number;
  position?: string;
};

export const photos = {
  hero: {
    file: "134A0725.jpg",
    alt: "Josh Manns hand-washing the foam-covered hood of a dark blue car in a driveway",
    width: 1706,
    height: 2560,
    position: "50% 70%",
  },
  portrait: {
    file: "IMG_0005-2.jpeg",
    alt: "Josh Manns, owner of The Detail Manns, arms crossed and smiling",
    width: 1706,
    height: 2560,
    position: "50% 20%",
  },
  onSite: {
    file: "IMG_9557.jpeg",
    alt: "Josh Manns standing beside a white work van",
    width: 1440,
    height: 2560,
    position: "50% 40%",
  },
  interiorRed: {
    file: "IMG_9280.jpeg",
    alt: "Rear cabin of a silver sedan with red leather seats after an interior detail",
    width: 1440,
    height: 2560,
    position: "50% 55%",
  },
  interiorBlackA: {
    file: "IMG_5757.jpeg",
    alt: "Driver's side of a black leather interior after detailing, door open",
    width: 2560,
    height: 2560,
  },
  interiorBlackB: {
    file: "IMG_5761.jpeg",
    alt: "Front passenger side of a black leather interior after detailing",
    width: 2560,
    height: 2560,
  },
  interiorWhite: {
    file: "IMG_5917.jpeg",
    alt: "White front seats and dashboard of an electric car after an interior detail",
    width: 2560,
    height: 2560,
  },
  interiorGrey: {
    file: "IMG_5675.jpeg",
    alt: "Grey leather front seats after an interior detail",
    width: 2560,
    height: 2560,
  },
  exteriorPickup: {
    file: "IMG_5876.jpeg",
    alt: "Black pickup truck after an exterior detail, parked in a driveway",
    width: 2560,
    height: 2560,
    position: "50% 60%",
  },
  exteriorBlackSuv: {
    file: "IMG_5931.jpeg",
    alt: "Black electric SUV after an exterior detail, on a brick driveway",
    width: 2560,
    height: 2560,
    position: "50% 45%",
  },
  exteriorSilver: {
    file: "IMG_5687.jpeg",
    alt: "Silver sedan after an exterior detail, parked in a driveway",
    width: 2560,
    height: 2560,
    position: "50% 60%",
  },
  exteriorBlackWagon: {
    file: "IMG_5770.jpeg",
    alt: "Black crossover after an exterior detail, on a residential street",
    width: 2560,
    height: 2560,
    position: "50% 60%",
  },
  motorcycle: {
    file: "IMG_5841.jpeg",
    alt: "Touring motorcycle after a detail",
    width: 2560,
    height: 2560,
    position: "50% 60%",
  },
  /** Single composite image with BEFORE and AFTER labels baked in. */
  cargoBeforeAfter: {
    file: "blob-cdc2bcb.png",
    alt: "Cargo area of an SUV shown before and after cleaning",
    width: 1170,
    height: 2080,
  },
  certDetail: {
    file: "IMG_2270.jpeg",
    alt: "Framed Care Tech Training certificate of completion issued to Josh Manns for detail training",
    width: 900,
    height: 702,
  },
  certCeramic: {
    file: "IMG_2267.jpeg",
    alt: "Framed Care Tech Training certificate of completion issued to Josh Manns for Shield Ceramic Coatings training",
    width: 900,
    height: 666,
  },
  certSanding: {
    file: "IMG_2268.jpeg",
    alt: "Framed Care Tech Training certificate of completion issued to Josh Manns for Sanding and Leveling training",
    width: 900,
    height: 722,
  },
  /** Existing logo, unaltered. */
  logo: {
    file: "THE DETAIL MANNS NEW LOGO-3d54296.JPG",
    alt: "The Detail Manns logo",
    width: 500,
    height: 500,
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;
