"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "@/hooks/useCart";
import { useCartUI } from "@/store/cart-context";
import { formatPrice, resolveAssetUrl } from "@/utils/format";

export function CartDrawer() {
  const { isCartOpen, closeCart } = useCartUI();
  const { data: cart } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/85 bg-white/80 backdrop-blur-2xl shadow-[-16px_0_48px_rgba(15,23,42,0.1)]">
        <div className="flex items-center justify-between border-b border-slate-200/75 px-6 py-5">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#B45309]">
              Vault Selection
            </p>
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Your Bag ({cart?.total_items || 0})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/90 bg-white/80 text-[#0F172A] shadow-sm transition-all hover:border-[#D97706]/50 hover:text-[#B45309] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {!cart?.items.length ? (
            <div className="py-16 text-center">
              <p className="font-serif text-lg font-semibold text-[#0F172A]">
                Your bag is empty
              </p>
              <p className="mt-2 text-sm text-[#475569]">
                Explore natural gemstones and 3D-customizable rings.
              </p>
              <Link href="/shop" onClick={closeCart} className="mt-5 inline-block">
                <Button variant="outline" size="sm">
                  Browse Collection
                </Button>
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 rounded-xl border border-white/90 bg-white/70 p-3 shadow-sm backdrop-blur-md"
              >
                <img
                  src={resolveAssetUrl(item.product.primary_image)}
                  alt={item.product.name}
                  className="h-20 w-20 rounded-lg border border-white/80 object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-serif text-sm font-semibold text-[#0F172A]">
                    {item.product.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-[#475569]">
                    {item.selected_gemstone?.name || "Natural"} ·{" "}
                    {item.selected_material?.name || "Fine Alloy"} · Size{" "}
                    {item.ring_size}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-slate-200/85 bg-white/85 shadow-sm">
                      <button
                        type="button"
                        onClick={() =>
                          updateItem.mutate({
                            item_id: item.id,
                            quantity: item.quantity - 1,
                          })
                        }
                        className="p-1.5 text-[#475569] transition hover:text-[#B45309] active:scale-95"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2 font-mono text-xs font-medium text-[#0F172A]">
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
                        className="p-1.5 text-[#475569] transition hover:text-[#B45309] active:scale-95"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="font-serif text-sm font-semibold text-[#B45309]">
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
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-slate-200/75 bg-white/75 p-6 backdrop-blur-xl">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-medium text-[#475569]">Subtotal</span>
            <span className="font-serif text-2xl font-semibold text-[#0F172A]">
              {formatPrice(cart?.subtotal || 0)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/cart" onClick={closeCart}>
              <Button variant="outline" className="w-full">
                View Cart
              </Button>
            </Link>
            <Link href="/checkout" onClick={closeCart}>
              <Button className="w-full" disabled={!cart?.items.length}>
                Checkout
              </Button>
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
