"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { Card, Input, Skeleton } from "@/components/ui/card";
import { useCategories, useGemstones, useProducts } from "@/hooks/useCatalog";

function ShopContent() {
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [gemstone, setGemstone] = useState(searchParams.get("gemstone") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("");
  const [only3d, setOnly3d] = useState(
    searchParams.get("supports_3d") === "true"
  );
  const [page, setPage] = useState(1);

  const { data: categories } = useCategories();
  const { data: gemstones } = useGemstones();
  const { data: productsData, isLoading, isError, refetch } = useProducts({
    q: q || undefined,
    category: category || undefined,
    gemstone: gemstone || undefined,
    min_price: minPrice || undefined,
    max_price: maxPrice || undefined,
    supports_3d: only3d ? true : undefined,
    sort: sort || undefined,
    page,
  });

  function resetFilters() {
    setQ("");
    setCategory("");
    setGemstone("");
    setMinPrice("");
    setMaxPrice("");
    setSort("");
    setOnly3d(false);
    setPage(1);
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <div className="mb-8 border-b border-slate-200/75 pb-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
          PostgreSQL Vault Catalog
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-[#0F172A]">
          Shop Gemstones &amp; Jewellery
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Filters Sidebar */}
        <Card className="h-fit space-y-5 p-5">
          <div>
            <label className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]/70" />
              <Input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Emerald, Yantra, Rough..."
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="h-11 w-full rounded-xl border border-white/85 bg-white/70 px-3 text-sm text-[#0F172A] shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-md transition focus:border-[#D97706]/60 focus:bg-white/95 focus:outline-none focus:ring-2 focus:ring-[#FDE68A]/80"
            >
              <option value="">All Categories</option>
              {(categories || []).map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name} ({c.product_count})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Gemstone Type
            </label>
            <select
              value={gemstone}
              onChange={(e) => {
                setGemstone(e.target.value);
                setPage(1);
              }}
              className="h-11 w-full rounded-xl border border-white/85 bg-white/70 px-3 text-sm text-[#0F172A] shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-md transition focus:border-[#D97706]/60 focus:bg-white/95 focus:outline-none focus:ring-2 focus:ring-[#FDE68A]/80"
            >
              <option value="">All Gemstones</option>
              {(gemstones || []).map((g) => (
                <option key={g.id} value={g.slug}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Price Range (USD)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
              />
              <Input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#0F172A]">
            <input
              type="checkbox"
              checked={only3d}
              onChange={(e) => {
                setOnly3d(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded accent-[#B45309]"
            />
            3D WebGI Configurator Only
          </label>

          <Button variant="outline" size="sm" onClick={resetFilters} className="w-full">
            Reset Filters
          </Button>
        </Card>

        {/* Results */}
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-xs font-medium text-[#475569]">
              Showing {productsData?.results.length || 0} of{" "}
              {productsData?.count || 0} pieces
            </p>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 rounded-full border border-white/85 bg-white/75 px-4 text-xs font-medium text-[#0F172A] shadow-sm backdrop-blur-md transition focus:border-[#D97706]/60 focus:outline-none focus:ring-2 focus:ring-[#FDE68A]/80"
            >
              <option value="">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="carat_desc">Carat Weight: High to Low</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-96" />
              ))}
            </div>
          ) : isError && !productsData ? (
            <Card className="p-12 text-center">
              <p className="font-serif text-xl font-semibold text-[#0F172A]">
                The catalog could not be loaded.
              </p>
              <Button
                variant="outline"
                onClick={() => void refetch()}
                className="mt-4"
              >
                Try Again
              </Button>
            </Card>
          ) : !productsData?.results.length ? (
            <Card className="p-12 text-center">
              <p className="font-serif text-xl font-semibold text-[#0F172A]">
                No pieces match these filters.
              </p>
              <Button variant="outline" onClick={resetFilters} className="mt-4">
                Show All Vault Pieces
              </Button>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {productsData.results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <div className="mt-10 flex items-center justify-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!productsData.previous}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="font-mono text-xs font-medium text-[#475569]">
                  Page {page}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!productsData.next}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-[#475569]">Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
