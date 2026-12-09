"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAddToCart } from "@/hooks/useCart";
import { useToggleWishlist, useWishlist } from "@/hooks/useWishlist";
import { useCartUI } from "@/store/cart-context";
import type { Product } from "@/types";
import { formatPrice, resolveAssetUrl } from "@/utils/format";

export function ProductCard({ product }: { product: Product }) {
  const addToCart = useAddToCart();
  const toggleWishlist = useToggleWishlist();
  const { data: wishlist } = useWishlist();
  const { openCart } = useCartUI();

  const isWishlisted = Boolean(
    wishlist?.some((item) => item.product.id === product.id)
  );

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    await addToCart.mutateAsync({ product_id: product.id, quantity: 1 });
    openCart();
  }

  async function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    await toggleWishlist.mutateAsync(product.id);
  }

  const cleanShortDescription = (product.short_description || "").replace(
    /SarvatoBhadra/gi,
    "E Com."
  );

  return (
    <div className="group relative flex h-full flex-col justify-between rounded-2xl border border-white/90 bg-white/70 p-3.5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_40px_rgba(180,83,9,0.12)]">
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100">
          <Link href={`/products/${product.slug}`} className="relative block h-full w-full">
            <Image
              src={resolveAssetUrl(product.primary_image)}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </Link>

          <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5 pr-10">
            <span className="rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-900 shadow-sm backdrop-blur-md">
              {product.category.name}
            </span>
            {product.supports_3d && (
              <Badge
                variant="gold"
                className="gap-1 border-amber-300/90 bg-amber-50/90 text-amber-800 shadow-sm backdrop-blur-md"
              >
                <Sparkles className="h-3 w-3" /> 3D View
              </Badge>
            )}
          </div>

          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Toggle wishlist"
            className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-slate-700 shadow-sm backdrop-blur-md transition hover:text-rose-500 active:scale-90"
          >
            <Heart
              className={`h-4 w-4 transition-transform duration-200 ${
                isWishlisted ? "scale-110 fill-rose-500 text-rose-500" : ""
              }`}
            />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
          <span className="truncate text-slate-400">{product.sku}</span>
          <span className="shrink-0 font-semibold text-amber-700">
            {product.carat_weight} CT
          </span>
        </div>

        <Link href={`/products/${product.slug}`}>
          <h3 className="mt-1.5 line-clamp-2 min-h-[3.25rem] font-serif text-lg font-semibold leading-[1.38] text-slate-900 transition-colors duration-200 group-hover:text-amber-800">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs leading-relaxed text-slate-500">
          {cleanShortDescription}
        </p>
      </div>

      <div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-serif text-lg font-semibold text-slate-900">
              {formatPrice(product.price)}
            </span>
            {product.compare_at_price && (
              <span className="ml-2 text-xs text-slate-400 line-through">
                {formatPrice(product.compare_at_price)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={addToCart.isPending || product.stock_quantity === 0}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50/85 px-3 py-1 text-[11px] font-semibold text-amber-800 shadow-sm transition-all duration-200 hover:border-amber-700 hover:bg-amber-700 hover:text-white active:scale-95 disabled:opacity-50"
          >
            <ShoppingBag className="h-3 w-3" />
            {product.stock_quantity === 0 ? "Sold Out" : "Add"}
          </button>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2.5 text-xs font-medium text-amber-800 transition-colors hover:text-amber-950"
        >
          <span>Inspect Specimen</span>
          <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </div>
  );
}
