"use client";

import Image from "next/image";
import { useState } from "react";
import { photos, type PhotoKey } from "@/data/photos";
import { imageSrc, remoteLoader, USE_LOCAL_IMAGES } from "@/lib/images";

type Props = {
  /** Slot name from src/data/photos.ts */
  slot: PhotoKey;
  sizes: string;
  priority?: boolean;
  /** Fill the parent (parent must be position: relative with a size). */
  fill?: boolean;
  /** Skip the shared colour grade (certificates, logo, loupe). */
  ungraded?: boolean;
  /** Crop in on a detail: 1 = whole photo, 2.5 = tight macro. */
  zoom?: number;
  /** Point the crop and zoom are centred on, e.g. "45% 80%". Overrides the slot default. */
  focus?: string;
  className?: string;
};

/**
 * The only way slot photos are rendered. Handles source switching (remote CDN
 * vs /public/images), the shared grade, detail crops, and a labelled fallback
 * if a file is missing so a broken slot is obvious during development.
 */
export function Photo({ slot, sizes, priority, fill = true, ungraded, zoom, focus, className = "" }: Props) {
  const photo = photos[slot];
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={photo.alt}
        className={`flex items-end bg-graphite p-4 ${fill ? "absolute inset-0" : "aspect-[4/3] w-full"}`}
      >
        <span className="meta text-silver">
          Photo slot “{slot}”: {photo.file}
        </span>
      </div>
    );
  }

  const position = focus ?? ("position" in photo ? photo.position : undefined) ?? "50% 50%";

  return (
    <Image
      src={imageSrc(photo.file)}
      alt={photo.alt}
      loader={USE_LOCAL_IMAGES ? undefined : remoteLoader}
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      {...(fill ? { fill: true } : { width: photo.width, height: photo.height })}
      style={
        fill
          ? {
              objectPosition: position,
              ...(zoom ? { transform: `scale(${zoom})`, transformOrigin: position } : {}),
            }
          : undefined
      }
      className={`${fill ? "object-cover" : "h-auto w-full"} ${ungraded ? "" : "photo-grade"} ${className}`}
    />
  );
}

/**
 * For images that are not slots: before/after pairs, which are either files
 * dropped into /public/images/before-after or a file on the remote CDN.
 */
export function RawPhoto({
  src,
  alt,
  sizes,
  position = "50% 50%",
}: {
  src: string;
  alt: string;
  sizes: string;
  position?: string;
}) {
  const local = src.startsWith("/");
  return (
    <Image
      src={local ? src : imageSrc(src)}
      alt={alt}
      fill
      sizes={sizes}
      loader={local || USE_LOCAL_IMAGES ? undefined : remoteLoader}
      draggable={false}
      style={{ objectPosition: position }}
      className="photo-grade object-cover"
    />
  );
}
