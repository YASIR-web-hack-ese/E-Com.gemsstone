"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types";
import { resolveAssetUrl } from "@/utils/format";

export function CategoryShowcase({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {categories.map((cat) => (
        <Link key={cat.id} href={`/categories/${cat.slug}`} className="block h-full">
          <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/90 bg-white/70 p-3 shadow-[0_8px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl transition-all duration-300 ease-out will-change-transform hover:-translate-y-1.5 hover:border-amber-300/85 hover:shadow-[0_16px_40px_rgba(180,83,9,0.12)]">
            <div className="relative mb-3.5 aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-100 shadow-sm">
              <Image
                src={resolveAssetUrl(cat.image_url)}
                alt={cat.name}
                fill
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                className="rounded-xl object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col items-center px-1 pb-1 text-center">
              <h3 className="line-clamp-2 font-serif text-base font-semibold leading-snug text-slate-900 transition-colors duration-200 group-hover:text-amber-800">
                {cat.name}
              </h3>
              <span className="mt-auto pt-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                {cat.product_count} Pieces
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
