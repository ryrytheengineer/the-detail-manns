/**
 * Image sourcing.
 *
 * Every photo on the site is referenced by file name (see src/data/photos.ts).
 * By default files are served from the current site's CDN, which resizes on
 * the fly. Once the originals are pulled into /public/images (npm run
 * images:pull) set NEXT_PUBLIC_LOCAL_IMAGES=1 in .env.local and the same file
 * names are served locally through the Next.js image optimizer instead.
 */

export const REMOTE_BASE =
  "https://img1.wsimg.com/isteam/ip/a99a04c8-6375-462d-906d-93dbc36594ae/";

export const USE_LOCAL_IMAGES = process.env.NEXT_PUBLIC_LOCAL_IMAGES === "1";

export function imageSrc(file: string): string {
  return USE_LOCAL_IMAGES
    ? `/images/${file}`
    : `${REMOTE_BASE}${encodeURIComponent(file)}`;
}

/** next/image loader for the remote CDN: appends its resize directive. */
export function remoteLoader({ src, width }: { src: string; width: number }) {
  return `${src}/:/rs=w:${width}`;
}
