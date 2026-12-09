import React from "react";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="mb-8 border-b border-slate-200/75 pb-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
          Private Dispatch
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-[#0F172A]">
          Checkout
        </h1>
      </div>
      <CheckoutClient />
    </div>
  );
}
