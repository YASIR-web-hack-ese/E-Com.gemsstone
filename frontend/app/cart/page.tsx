"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "@/hooks/useCart";
import { formatPrice, resolveAssetUrl } from "@/utils/format";

export default function CartPage() {
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="mb-8 font-serif text-4xl font-semibold text-[#0F172A]">
        Your Vault Bag
      </h1>

      {isLoading ? (
        <p className="text-[#475569]">Loading bag...</p>
      ) : !cart?.items.length ? (
        <Card className="p-12 text-center">
          <p className="font-serif text-2xl font-semibold text-[#0F172A]">
            Your bag is empty
          </p>
          <Link href="/shop" className="mt-6 inline-block">
            <Button>Explore Gemstones &amp; Jewellery</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="space-y-4">
            {cart.items.map((item) => (
              <Card key={item.id} className="flex flex-wrap items-center gap-5 p-4">
                <img
                  src={resolveAssetUrl(item.product.primary_image)}
                  alt={item.product.name}
                  className="h-24 w-24 rounded-xl border border-white/85 object-cover shadow-sm"
                />
                <div className="min-w-[200px] flex-1">
                  <Link href={`/products/${item.product.slug}`}>
                    <h2 className="font-serif text-lg font-semibold text-[#0F172A] transition-colors hover:text-[#B45309]">
                      {item.product.name}
                    </h2>
                  </Link>
                  <p className="mt-1 font-mono text-xs text-[#475569]">
                    {item.selected_gemstone?.name || "Natural"} ·{" "}
                    {item.selected_material?.name || "Fine Alloy"} · Size{" "}
                    {item.ring_size}
                  </p>
                </div>

                <div className="inline-flex items-center rounded-full border border-slate-200/85 bg-white/80 shadow-sm">
                  <button
                    type="button"
                    onClick={() =>
                      updateItem.mutate({
                        item_id: item.id,
                        quantity: item.quantity - 1,
                      })
                    }
                    className="p-2 text-[#475569] transition hover:text-[#B45309] active:scale-95"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-3 font-mono text-sm font-medium text-[#0F172A]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateItem.mutate({
                        item_id: item.id,
                        quantity: item.quantity + 1,
                      })
                    }
                    className="p-2 text-[#475569] transition hover:text-[#B45309] active:scale-95"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="min-w-[90px] text-right font-serif text-xl font-semibold text-[#B45309]">
                  {formatPrice(item.line_total)}
                </span>

                <button
                  type="button"
                  onClick={() => removeItem.mutate(item.id)}
                  className="text-[#475569]/70 transition hover:text-rose-600 active:scale-95"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </Card>
            ))}
          </div>

          <Card className="h-fit p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              Summary
            </h2>
            <div className="mt-5 space-y-3 border-t border-slate-200/75 pt-4 text-sm">
              <div className="flex justify-between text-[#475569]">
                <span>Items</span>
                <span className="font-medium text-[#0F172A]">{cart.total_items}</span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#B45309]">
                  {formatPrice(cart.subtotal)}
                </span>
              </div>
            </div>
            <Link href="/checkout" className="mt-6 block">
              <Button size="lg" className="w-full">
                Proceed to Checkout
              </Button>
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}
