import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/80 bg-white/60 py-14 backdrop-blur-xl shadow-[0_-8px_32px_rgba(15,23,42,0.03)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="font-serif text-lg font-semibold tracking-wider text-[#0F172A]">
            E Com.
          </h3>
          <p className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#B45309]">
            Gemstones &amp; 3D Atelier
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#475569]">
            Natural Rough Gemstones, Faceted Stones, Cabochons, Rashi Ratan,
            and Bespoke 3D-Customized Jewellery powered by real repository
            provenance.
          </p>
        </div>
        <div>
          <h4 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            Collections
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-[#475569]">
            <li>
              <Link
                href="/categories/emerald-gemstone"
                className="transition-colors hover:text-[#B45309]"
              >
                Emerald Gemstones
              </Link>
            </li>
            <li>
              <Link
                href="/categories/diamond-products"
                className="transition-colors hover:text-[#B45309]"
              >
                Diamond Products
              </Link>
            </li>
            <li>
              <Link
                href="/categories/jewellery"
                className="transition-colors hover:text-[#B45309]"
              >
                Fine Jewellery
              </Link>
            </li>
            <li>
              <Link
                href="/categories/natural-rough-gemstone"
                className="transition-colors hover:text-[#B45309]"
              >
                Rough Specimens
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            Client Services
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-[#475569]">
            <li>
              <Link
                href="/shop?supports_3d=true"
                className="transition-colors hover:text-[#B45309]"
              >
                3D Ring Studio
              </Link>
            </li>
            <li>
              <Link
                href="/cart"
                className="transition-colors hover:text-[#B45309]"
              >
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link
                href="/checkout"
                className="transition-colors hover:text-[#B45309]"
              >
                Insured Checkout
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            Atelier
          </h4>
          <p className="mt-3 text-xs text-[#475569]">
            Bangalore, Karnataka · Worldwide Insured Dispatch
          </p>
          <p className="mt-2 font-mono text-[11px] text-[#475569]/75">
            PostgreSQL · Django REST · Next.js · WebGI
          </p>
        </div>
      </div>
    </footer>
  );
}
