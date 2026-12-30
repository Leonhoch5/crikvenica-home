"use client";

import Image from "next/image";
import * as React from "react";
import { useTranslations } from "next-intl";
import type { VillaKey } from "../lib/villas";
import { villaStyle } from "../lib/villas";

const FALLBACK_SRC = "/villas/fallback.jpg";

type VillaGalleryProps = {
  images: readonly string[];
  name: string;
  villa: VillaKey;
};

export function VillaGallery({ images, name, villa }: VillaGalleryProps) {
  const t = useTranslations("gallery");
  const [active, setActive] = React.useState(0);
  const [broken, setBroken] = React.useState<readonly string[]>([]);

  const sources = images.length > 0 ? images : [FALLBACK_SRC];
  const show = (src: string) => (broken.includes(src) ? FALLBACK_SRC : src);
  const markBroken = (src: string) => setBroken((known) => (known.includes(src) ? known : [...known, src]));
  const step = (amount: number) => setActive((index) => (index + amount + sources.length) % sources.length);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[5fr_3fr]">
      <div className="relative aspect-[3/2]">
        <Image
          src={show(sources[active])}
          alt={`${name}, ${active + 1}/${sources.length}`}
          fill
          preload
          sizes="(min-width: 1024px) 750px, 100vw"
          className="object-cover"
          onError={() => markBroken(sources[active])}
        />
        <div className="absolute right-3 bottom-3 flex gap-2">
          <button type="button" className="square-button" aria-label={t("prevImage")} onClick={() => step(-1)}>
            ‹
          </button>
          <button type="button" className="square-button" aria-label={t("nextImage")} onClick={() => step(1)}>
            ›
          </button>
        </div>
      </div>

      {/* On large screens the thumbnails scroll inside the height of the main photo. */}
      <div className="relative">
        <div className="flex gap-3 overflow-x-auto p-1 lg:absolute lg:inset-0 lg:grid lg:grid-cols-2 lg:content-start lg:overflow-y-auto">
          {sources.map((src, index) => (
            <button
              key={src}
              type="button"
              aria-label={`${t("openImage")} ${index + 1}`}
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={`relative aspect-[4/3] w-28 flex-none cursor-pointer lg:w-auto ${
                index === active ? `ring-3 ${villaStyle[villa].ring}` : ""
              }`}
            >
              <Image
                src={show(src)}
                alt=""
                fill
                sizes="(min-width: 1024px) 220px, 112px"
                className="object-cover"
                onError={() => markBroken(src)}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
