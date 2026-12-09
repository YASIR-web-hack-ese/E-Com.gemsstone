"use client";

import React from "react";
import { useParams } from "next/navigation";
import { ProductCard } from "@/components/products/ProductCard";
import { Skeleton } from "@/components/ui/card";
import { useCategories, useProducts } from "@/hooks/useCatalog";

export default function CategoryDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";
  const { data: categories = [] } = useCategories();
  const { data: productsData, isLoading } = useProducts({ category: slug });
  const activeCat = categories.find((c) => c.slug === slug);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <div className="mb-8 border-b border-slate-200/75 pb-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
          {activeCat?.group || "Collection"}
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold capitalize text-[#0F172A]">
          {activeCat?.name || slug.replace(/-/g, " ")}
        </h1>
        {activeCat?.description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569]">
            {activeCat.description}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(productsData?.results || []).map((product, index) => (
            <div
              key={product.id}
              className="h-full animate-fade-up"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
