"use client";

import React from "react";
import { CategoryShowcase } from "@/components/categories/CategoryShowcase";
import { Skeleton } from "@/components/ui/card";
import { useCategories } from "@/hooks/useCatalog";

export default function CategoriesPage() {
  const { data: gemstones = [], isLoading: l1 } = useCategories("gemstones");
  const { data: jewellery = [], isLoading: l2 } = useCategories("jewellery");

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-5 py-12">
      <div className="border-b border-slate-200/75 pb-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
          Complete Collection
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-[#0F172A]">
          Gemstones &amp; Fine Jewellery
        </h1>
      </div>

      <section>
        <h2 className="mb-6 font-serif text-2xl font-semibold text-[#B45309]">
          Gemstones
        </h2>
        {l1 ? (
          <Skeleton className="h-44" />
        ) : (
          <CategoryShowcase categories={gemstones} />
        )}
      </section>

      <section>
        <h2 className="mb-6 font-serif text-2xl font-semibold text-[#B45309]">
          Jewellery &amp; Artifacts
        </h2>
        {l2 ? (
          <Skeleton className="h-44" />
        ) : (
          <CategoryShowcase categories={jewellery} />
        )}
      </section>
    </div>
  );
}
