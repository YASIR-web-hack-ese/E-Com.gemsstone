"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import { CategoryShowcase } from "@/components/categories/CategoryShowcase";
import { ProductCard } from "@/components/products/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { useCategories, useProducts, useReviews } from "@/hooks/useCatalog";

export default function HomePage() {
  const { data: categories, isLoading: loadingCats } = useCategories();
  const { data: featured, isLoading: loadingFeatured } = useProducts({
    featured: true,
  });
  const { data: newArrivals } = useProducts({ new_arrival: true });
  const { data: bestSellers } = useProducts({ best_seller: true });
  const { data: reviews } = useReviews();

  return (
    <div className="space-y-24 pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-white/70">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-[#FDE68A]/35 blur-[130px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#A7F3D0]/25 blur-[120px]"
          aria-hidden="true"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-2 lg:py-20">
          <div className="animate-fade-up">
            <Badge variant="gold" className="mb-5">
              Natural Specimens · WebGI 3D Studio
            </Badge>
            <h1 className="font-serif text-4xl font-semibold leading-tight text-[#0F172A] sm:text-6xl">
              Rare Earth Crystals &amp;{" "}
              <span className="italic text-[#B45309]">Bespoke Gold</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569]">
              Explore certified rough gemstones, precision-faceted stones,
              cabochons, Rashi Ratan birthstones, and interactive 3D-customizable
              heirloom rings sourced from E Com.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/shop">
                <Button size="lg">
                  Explore The Vault <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/shop?supports_3d=true">
                <Button variant="outline" size="lg">
                  <Sparkles className="h-4 w-4 text-[#D97706]" /> 3D Ring Studio
                </Button>
              </Link>
            </div>
          </div>

          <div
            className="relative animate-fade-up"
            style={{ animationDelay: "120ms" }}
          >
            <div className="overflow-hidden rounded-3xl border border-white/85 bg-white/65 p-3.5 backdrop-blur-xl shadow-[0_16px_48px_rgba(15,23,42,0.08)]">
              <div className="relative aspect-[4/3]">
                <Image
                  src="/assets/banners/about-img.png"
                  alt="E Com. — Gemstones & 3D Atelier"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="rounded-2xl object-cover shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-5">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
              Curated Taxonomy
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0F172A]">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-sm font-medium text-[#B45309] transition-colors hover:text-[#D97706] hover:underline"
          >
            View Gemstones &amp; Jewellery →
          </Link>
        </div>

        {loadingCats ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-44" />
            ))}
          </div>
        ) : (
          <CategoryShowcase categories={categories || []} />
        )}
      </section>

      {/* Featured Products */}
      <section className="relative mx-auto max-w-7xl px-5">
        {/* Soft radial ambient glow behind the frosted glass specimen cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 top-6 -z-10 h-96 w-[32rem] rounded-full bg-[#FDE68A]/[0.15] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 bottom-4 -z-10 h-96 w-[32rem] rounded-full bg-[#A7F3D0]/[0.15] blur-3xl"
        />

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
              Signature Archive
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0F172A]">
              Featured Specimens &amp; Jewels
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-medium text-[#B45309] transition-colors hover:text-[#D97706] hover:underline"
          >
            Browse All {featured?.count || ""} Pieces →
          </Link>
        </div>

        {loadingFeatured ? (
          <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-96" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(featured?.results || []).slice(0, 8).map((product, index) => (
              <div
                key={product.id}
                className="h-full animate-fade-up"
                style={{ animationDelay: `${index * 75}ms` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-5">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
              Fresh From Lapidary
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0F172A]">
              New Arrivals
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(newArrivals?.results || []).slice(0, 4).map((product, index) => (
            <div
              key={product.id}
              className="h-full animate-fade-up"
              style={{ animationDelay: `${index * 75}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mx-auto max-w-7xl px-5">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
              Collector Favorites
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0F172A]">
              Best Sellers
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(bestSellers?.results || []).slice(0, 4).map((product, index) => (
            <div
              key={product.id}
              className="h-full animate-fade-up"
              style={{ animationDelay: `${index * 75}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-5">
        <div className="mb-8 text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            Verified Clients
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0F172A]">
            Collector Testimonials
          </h2>
        </div>

        <div className="grid items-stretch gap-6 md:grid-cols-2">
          {(reviews || []).map((rev) => (
            <Card
              key={rev.id}
              className="flex h-full flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:border-amber-300/75"
            >
              <div className="mb-3 flex items-center gap-1 text-[#D97706]">
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-[#D97706]" />
                ))}
              </div>
              <p className="flex-1 text-sm leading-relaxed text-[#475569]">
                &ldquo;{rev.review}&rdquo;
              </p>
              <div className="mt-4 flex items-center gap-3 border-t border-slate-200/70 pt-4">
                {rev.image_url && (
                  <img
                    src={rev.image_url}
                    alt={rev.name}
                    className="h-10 w-10 rounded-full border border-white/90 object-cover shadow-sm"
                  />
                )}
                <div>
                  <p className="font-serif text-sm font-semibold text-[#0F172A]">
                    {rev.name}
                  </p>
                  <p className="font-mono text-[11px] font-medium uppercase text-[#B45309]">
                    {rev.city}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
