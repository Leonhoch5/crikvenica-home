"use client";

import Image from "next/image";
import * as React from "react";

type PhotoRailProps = {
  images: readonly string[];
  title: string;
  text: string;
  prevLabel: string;
  nextLabel: string;
};

export function PhotoRail({ images, title, text, prevLabel, nextLabel }: PhotoRailProps) {
  const rail = React.useRef<HTMLDivElement>(null);

  function slide(direction: 1 | -1) {
    const step = rail.current?.firstElementChild?.clientWidth ?? 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.current?.scrollBy({ left: direction * (step + 16), behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <section className="py-20 sm:py-24">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="max-w-2xl">
          <h2 className="title">{title}</h2>
          <p className="mt-4">{text}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="square-button" aria-label={prevLabel} onClick={() => slide(-1)}>
            ‹
          </button>
          <button type="button" className="square-button" aria-label={nextLabel} onClick={() => slide(1)}>
            ›
          </button>
        </div>
      </div>
      <div
        ref={rail}
        tabIndex={0}
        role="group"
        aria-label={title}
        className="mt-10 flex snap-x gap-4 overflow-x-auto px-[max(clamp(1.25rem,3vw,2.5rem),calc((100%-75rem)/2))] [scrollbar-width:none]"
      >
        {images.map((src) => (
          <div key={src} className="relative aspect-[3/2] w-[min(80vw,34rem)] flex-none snap-center">
            <Image src={src} alt="" fill sizes="(min-width: 680px) 544px, 80vw" className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}
