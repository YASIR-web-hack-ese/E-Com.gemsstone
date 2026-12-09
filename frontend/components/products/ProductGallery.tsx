"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { ProductImage } from "@/types";
import { resolveAssetUrl } from "@/utils/format";

export function ProductGallery({
  images,
  fallbackAlt,
}: {
  images: ProductImage[];
  fallbackAlt: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = images[activeIndex] || images[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/85 bg-white/70 p-2 backdrop-blur-xl shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
        <Image
          src={resolveAssetUrl(current?.image_url)}
          alt={current?.alt_text || fallbackAlt}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="rounded-xl object-cover"
        />
        {current?.credit && (
          <a
            href={current.source_url || undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-4 right-4 max-w-[80%] truncate rounded-full border border-white/90 bg-white/85 px-3 py-1 font-mono text-[10px] font-medium text-[#0F172A] shadow-sm backdrop-blur-md transition-colors hover:text-[#B45309]"
          >
            Photo: {current.credit}
          </a>
        )}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative aspect-square overflow-hidden rounded-xl border bg-white/65 p-1 backdrop-blur-md transition-all active:scale-95 ${
                idx === activeIndex
                  ? "border-[#D97706] ring-2 ring-[#FDE68A]/80 shadow-sm"
                  : "border-white/80 opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={resolveAssetUrl(img.image_url)}
                alt={img.alt_text || fallbackAlt}
                fill
                sizes="(max-width: 768px) 25vw, 12vw"
                className="rounded-lg object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
