"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Box, Heart, Image as ImageIcon, ShieldCheck, ShoppingBag } from "lucide-react";
import { ProductGallery } from "@/components/products/ProductGallery";
import { RelatedProducts } from "@/components/products/RelatedProducts";
import { WebgiRingViewer } from "@/components/products/WebgiRingViewer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { useAddToCart } from "@/hooks/useCart";
import { useGemstones, useMaterials, useProductDetail } from "@/hooks/useCatalog";
import { useToggleWishlist, useWishlist } from "@/hooks/useWishlist";
import { useCartUI } from "@/store/cart-context";
import type { GemstoneType, Material } from "@/types";
import { formatPrice } from "@/utils/format";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";
  const { data: product, isLoading } = useProductDetail(slug);
  const { data: gemstones = [] } = useGemstones();
  const { data: materials = [] } = useMaterials();
  const addToCart = useAddToCart();
  const toggleWishlist = useToggleWishlist();
  const { data: wishlist } = useWishlist();
  const { openCart } = useCartUI();

  const [viewMode, setViewMode] = useState<"gallery" | "3d">("gallery");
  const [selectedGem, setSelectedGem] = useState<GemstoneType | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [ringSize, setRingSize] = useState("7");

  const sizeOptions = (product?.specifications?.["Size Options"] || "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);
  const sizeLabel = product?.specifications?.["Size Label"] || "Select Size";
  const gridSpecs = Object.entries(product?.specifications || {}).filter(
    ([k]) => k !== "Size Options" && k !== "Size Label"
  );

  useEffect(() => {
    if (sizeOptions.length) setRingSize(sizeOptions[Math.min(2, sizeOptions.length - 1)]);
    else setRingSize("Standard");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.slug]);

  useEffect(() => {
    if (product) {
      setSelectedGem(product.gemstone_type || gemstones[0] || null);
      setSelectedMaterial(product.material || materials[0] || null);
      if (product.supports_3d && product.model_3d_url) {
        setViewMode("3d");
      } else {
        setViewMode("gallery");
      }
    }
  }, [product, gemstones, materials]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3]" />
          <Skeleton className="h-[460px]" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#0F172A]">
          Piece Not Found
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Ensure your Django API server is running and seeded.
        </p>
      </div>
    );
  }

  const basePrice = parseFloat(product.price);
  const defaultSurcharge = parseFloat(product.material?.price_surcharge || "0");
  const activeSurcharge = parseFloat(selectedMaterial?.price_surcharge || "0");
  const livePrice = Math.max(0, basePrice - defaultSurcharge + activeSurcharge);
  const isWishlisted = Boolean(wishlist?.some((w) => w.product.id === product.id));

  async function handleAdd() {
    if (!product) return;
    await addToCart.mutateAsync({
      product_id: product.id,
      gemstone_slug: selectedGem?.slug,
      material_slug: selectedMaterial?.slug,
      ring_size: ringSize,
      quantity: 1,
    });
    openCart();
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <div className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr]">
        {/* Left: Gallery / WebGI 3D Viewer */}
        <div className="space-y-4">
          {product.supports_3d && product.model_3d_url && (
            <div className="inline-flex rounded-full border border-white/85 bg-white/70 p-1 shadow-sm backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                  viewMode === "3d"
                    ? "bg-gradient-to-r from-[#D97706] to-[#B45309] text-white shadow-sm"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <Box className="h-3.5 w-3.5" /> Interactive 3D Ring
              </button>
              <button
                type="button"
                onClick={() => setViewMode("gallery")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                  viewMode === "gallery"
                    ? "bg-gradient-to-r from-[#D97706] to-[#B45309] text-white shadow-sm"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" /> Photography ({product.images.length})
              </button>
            </div>
          )}

          {viewMode === "3d" && product.model_3d_url ? (
            <WebgiRingViewer
              modelUrl={product.model_3d_url}
              gemstones={gemstones.filter((g) => g.webgi_material_key && g.swatch_image)}
              materials={materials.filter((m) => m.raw_key && m.swatch_image)}
              selectedGem={selectedGem}
              selectedMaterial={selectedMaterial}
              onSelectGem={setSelectedGem}
              onSelectMaterial={setSelectedMaterial}
            />
          ) : (
            <ProductGallery images={product.images} fallbackAlt={product.name} />
          )}
        </div>

        {/* Right: Specs, Gem Details, Customization & Purchase */}
        <div className="space-y-6">
          <div>
            <div className="mb-3 flex flex-wrap gap-2">
              <Badge variant="outline">{product.category.name}</Badge>
              <Badge variant="gold">{product.certification}</Badge>
              <Badge variant="outline">{product.sku}</Badge>
            </div>
            <h1 className="font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
              {product.name}
            </h1>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-serif text-3xl font-semibold text-[#B45309]">
                {formatPrice(livePrice)}
              </span>
              {product.compare_at_price && (
                <span className="text-sm text-[#475569]/70 line-through">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#475569]">
              {product.description}
            </p>
          </div>

          {/* Size / Presentation */}
          {sizeOptions.length > 0 && (
            <div>
              <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#475569]">
                {sizeLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {sizeOptions.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setRingSize(sz)}
                    className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold transition-all active:scale-95 ${
                      ringSize === sz
                        ? "border-amber-400 bg-amber-50/90 text-[#B45309] shadow-sm"
                        : "border-white/85 bg-white/70 text-[#475569] hover:border-amber-300/60 hover:text-[#0F172A]"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              className="flex-1"
              onClick={handleAdd}
              disabled={addToCart.isPending || product.stock_quantity === 0}
            >
              <ShoppingBag className="h-4 w-4" />
              {product.stock_quantity === 0 ? "Out of Stock" : "Add to Bag"}
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => toggleWishlist.mutate(product.id)}
            >
              <Heart
                className={`h-4 w-4 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`}
              />
              {isWishlisted ? "Saved" : "Wishlist"}
            </Button>
          </div>

          {/* Specifications */}
          <Card className="p-5">
            <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
              Specifications &amp; Gemological Details
            </h2>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="font-mono text-[11px] uppercase text-[#475569]">
                  Carat Weight
                </dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A]">
                  {product.carat_weight} ct
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase text-[#475569]">
                  Origin
                </dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A]">{product.origin}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase text-[#475569]">
                  Cut / Craft
                </dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A]">{product.cut_style}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase text-[#475569]">
                  Weight
                </dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A]">
                  {product.weight_grams} g
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase text-[#475569]">
                  Clarity Grade
                </dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A]">
                  {product.clarity_grade}
                </dd>
              </div>
              {gridSpecs.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-mono text-[11px] uppercase text-[#475569]">{k}</dt>
                  <dd className="mt-0.5 font-semibold text-[#0F172A]">{v}</dd>
                </div>
              ))}
              {selectedGem && (
                <>
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#475569]">
                      Mohs Hardness
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#0F172A]">
                      {selectedGem.mohs_hardness}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase text-[#475569]">
                      Crystal System
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#0F172A]">
                      {selectedGem.crystal_system}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="font-mono text-[11px] uppercase text-[#475569]">
                      Chemical Formula
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs font-medium text-[#0F172A]">
                      {selectedGem.chemical_formula}
                    </dd>
                  </div>
                </>
              )}
            </dl>
            <div className="mt-4 flex items-center gap-2 border-t border-slate-200/75 pt-3 text-xs text-[#475569]">
              <ShieldCheck className="h-4 w-4 text-[#B45309]" />
              <span>
                In Stock ({product.stock_quantity} available) · Insured Global Shipping
              </span>
            </div>
          </Card>
        </div>
      </div>

      <RelatedProducts products={product.related_products} />
    </div>
  );
}
