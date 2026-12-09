"use client";

import React from "react";
import type { Product } from "@/types";
import { ProductCard } from "./ProductCard";

export function RelatedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="mt-16 border-t border-slate-200/75 pt-12">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            Curated Pairings
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0F172A]">
            Related Pieces
          </h2>
        </div>
      </div>
      <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
