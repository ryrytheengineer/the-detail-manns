import type { PhotoKey } from "./photos";

/** Credentials: read from the three framed certificates on the current site. */
export const credentials: { title: string; issuer: string; photo: PhotoKey }[] = [
  { title: "Detail training", issuer: "Care Tech Training", photo: "certDetail" },
  { title: "Shield Ceramic Coatings training", issuer: "Care Tech Training", photo: "certCeramic" },
  { title: "Sanding and leveling training", issuer: "Care Tech Training", photo: "certSanding" },
];

/**
 * Customer reviews. Only the excerpts the current site displays are used,
 * word for word, cut where the site cuts them. Replace `excerpt` with the
 * full text from Google when available. Never write or edit a review.
 */
export const reviews = [
  {
    author: "Lena Mills",
    date: "17 November 2026",
    excerpt: "After 4 years of use my CX5 was in need of attention. Josh and",
    truncated: true,
  },
  {
    author: "Kelsey Hulse",
    date: "10 November 2026",
    excerpt: "The Detail Manns did an absolutely amazing job",
    truncated: true,
  },
];
