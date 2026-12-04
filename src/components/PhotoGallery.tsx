"use client";

import { useState } from "react";
import { SafeImage } from "./SafeImage";
import type { DestinationMedia } from "@/lib/types";

export function PhotoGallery({
  media,
  destinationName,
}: {
  media: DestinationMedia[];
  destinationName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!media || media.length === 0) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 lg:p-8 flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-on-surface">
          Galeri Foto
        </h2>
        <div className="aspect-[16/9] rounded-md overflow-hidden border border-outline-variant">
          <SafeImage src={null} alt={destinationName} className="w-full h-full" />
        </div>
      </div>
    );
  }

  const active = media[activeIndex] || media[0];

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 lg:p-8 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-headline text-headline-md text-on-surface">
          Galeri Foto
        </h2>
        <span className="font-label text-label-sm text-on-surface-variant uppercase">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(media.length).padStart(2, "0")} ·{" "}
          {active.caption || destinationName}
        </span>
      </div>

      <div className="aspect-[16/9] rounded-md overflow-hidden bg-surface-container border border-outline-variant">
        <SafeImage
          src={active.media_url}
          alt={active.caption || destinationName}
          className="w-full h-full object-cover transition-opacity duration-state-change"
        />
      </div>

      {media.length > 1 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {media.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-[16/10] rounded overflow-hidden transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                idx === activeIndex
                  ? "border-2 border-primary opacity-100"
                  : "border border-outline-variant opacity-75 hover:opacity-100"
              }`}
            >
              <SafeImage
                src={item.media_url}
                alt={item.caption || `${destinationName} ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
