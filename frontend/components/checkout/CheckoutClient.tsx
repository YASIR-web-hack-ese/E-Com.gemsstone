"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Input } from "@/components/ui/card";
import { useCart } from "@/hooks/useCart";
import { ordersService, type CreateOrderPayload } from "@/services/orders";
import type { Order } from "@/types";
import { formatPrice, resolveAssetUrl } from "@/utils/format";

export function CheckoutClient() {
  const { data: cart, isLoading } = useCart();
  const qc = useQueryClient();
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [form, setForm] = useState<CreateOrderPayload>({
    full_name: "",
    email: "",
    phone: "",
    shipping_address: "",
    city: "",
    postal_code: "",
    country: "India",
    payment_method: "card",
  });

  const createOrder = useMutation({
    mutationFn: (payload: CreateOrderPayload) => ordersService.create(payload),
    onSuccess: (order) => {
      setCompletedOrder(order);
      qc.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  if (completedOrder) {
    return (
      <Card className="mx-auto max-w-2xl p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
          Order Confirmed · {completedOrder.order_number}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Thank You, {completedOrder.full_name}
        </h1>
        <p className="mt-3 text-sm text-[#475569]">
          Your insured jewellery dispatch &amp; gemstone certificates are being prepared for{" "}
          {completedOrder.city}, {completedOrder.country}.
        </p>
        <div className="mt-6 rounded-xl border border-white/85 bg-white/75 p-4 text-left text-sm shadow-sm">
          <div className="flex justify-between">
            <span className="text-[#475569]">Total Paid</span>
            <strong className="text-[#B45309]">
              {formatPrice(completedOrder.total_amount)}
            </strong>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-[#475569]">Items</span>
            <span className="font-medium text-[#0F172A]">{completedOrder.items.length}</span>
          </div>
        </div>
        <Link href="/shop" className="mt-6 inline-block">
          <Button>Continue Exploring Vault</Button>
        </Link>
      </Card>
    );
  }

  const subtotal = parseFloat(cart?.subtotal || "0");
  const shipping = subtotal >= 500 || subtotal === 0 ? 0 : 35;
  const total = subtotal + shipping;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createOrder.mutate(form);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="p-6 sm:p-8">
        <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
          Shipping &amp; Payment
        </h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                Full Name
              </label>
              <Input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Swapnil Rakhunde"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                Email
              </label>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="collector@domain.com"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                Phone
              </label>
              <Input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                Country
              </label>
              <Input
                required
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#475569]">
              Street Address
            </label>
            <Input
              required
              value={form.shipping_address}
              onChange={(e) =>
                setForm({ ...form, shipping_address: e.target.value })
              }
              placeholder="House / Suite, Street, Locality"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                City
              </label>
              <Input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Bangalore"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                Postal Code
              </label>
              <Input
                required
                value={form.postal_code}
                onChange={(e) =>
                  setForm({ ...form, postal_code: e.target.value })
                }
                placeholder="560001"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-medium text-[#475569]">
              Payment Method
            </span>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: "card", label: "Credit / Debit Card" },
                { id: "upi", label: "UPI / Wire" },
                { id: "cod", label: "Armored COD" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setForm({ ...form, payment_method: m.id })}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
                    form.payment_method === m.id
                      ? "border-amber-400 bg-amber-50/90 text-[#B45309] shadow-sm"
                      : "border-white/85 bg-white/70 text-[#475569] hover:border-amber-300/60 hover:text-[#0F172A]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {createOrder.isError && (
            <p className="rounded-xl border border-rose-300 bg-rose-50/90 p-3 text-xs font-medium text-rose-700">
              Unable to place order. Ensure your bag is not empty and backend API is running.
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={createOrder.isPending || !cart?.items.length}
          >
            <Lock className="h-4 w-4" />
            {createOrder.isPending
              ? "Securing Order..."
              : `Confirm Order · ${formatPrice(total)}`}
          </Button>
        </form>
      </Card>

      <Card className="h-fit p-6">
        <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
          Order Summary
        </h3>
        <div className="mt-5 space-y-3">
          {isLoading ? (
            <p className="text-sm text-[#475569]">Loading cart...</p>
          ) : !cart?.items.length ? (
            <p className="text-sm text-[#475569]">Your cart is empty.</p>
          ) : (
            cart.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={resolveAssetUrl(item.product.primary_image)}
                  alt={item.product.name}
                  className="h-14 w-14 rounded-lg border border-white/85 object-cover shadow-sm"
                />
                <div className="flex-1 text-xs">
                  <p className="font-semibold text-[#0F172A]">{item.product.name}</p>
                  <p className="text-[#475569]">Qty {item.quantity}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#B45309]">
                  {formatPrice(item.line_total)}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 space-y-2 border-t border-slate-200/75 pt-4 text-sm">
          <div className="flex justify-between text-[#475569]">
            <span>Subtotal</span>
            <span className="font-medium text-[#0F172A]">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#475569]">
            <span>Insured Courier</span>
            <span className="font-medium text-[#0F172A]">
              {shipping === 0 ? "Complimentary" : formatPrice(shipping)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-200/75 pt-3 text-base font-semibold text-[#0F172A]">
            <span>Total</span>
            <span className="text-[#B45309]">{formatPrice(total)}</span>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-[#475569]">
          <ShieldCheck className="h-4 w-4 text-[#B45309]" />
          <span>GIA / IGI Provenance &amp; Insured Transit Guarantee</span>
        </div>
      </Card>
    </div>
  );
}
