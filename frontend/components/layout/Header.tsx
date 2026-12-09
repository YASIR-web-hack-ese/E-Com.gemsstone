"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Gem, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useCartUI } from "@/store/cart-context";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/categories", label: "Categories" },
  { href: "/shop?supports_3d=true", label: "3D Configurator" },
  { href: "/cart", label: "Cart" },
];

export function Header() {
  const { data: cart } = useCart();
  const { openCart } = useCartUI();
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <header className="sticky top-4 z-40 px-4 sm:px-5">
      <div className="mx-auto max-w-7xl rounded-2xl border border-white/80 bg-white/65 backdrop-blur-xl shadow-[0_8px_32px_rgba(15,23,42,0.06)] transition-shadow duration-300">
        <div className="flex h-[4.5rem] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Single Clean Brand Lockup */}
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-300/70 bg-gradient-to-br from-amber-50/90 to-white/80 text-[#B45309] shadow-sm transition-transform duration-300 group-hover:scale-105">
              <Gem className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <span className="block whitespace-nowrap font-serif text-base font-semibold tracking-[0.06em] text-[#0F172A] sm:text-lg">
                E Com.
              </span>
              <span className="block whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#B45309]">
                Gemstones &amp; 3D Atelier
              </span>
            </div>
          </Link>

          {/* Centered Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-5 text-sm font-medium text-[#475569] md:flex"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="relative whitespace-nowrap py-1 transition-colors duration-200 hover:text-[#0F172A] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-[#D97706] after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search Pill + Bag Button + Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <form onSubmit={handleSearch} className="relative hidden lg:block">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]/70"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search emeralds, rings, 3D..."
                className="h-10 w-56 rounded-full border border-slate-200/85 bg-white/55 pl-10 pr-4 text-xs text-[#0F172A] shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] backdrop-blur-md transition-all duration-300 placeholder:text-[#475569]/65 focus:w-64 focus:border-[#D97706]/60 focus:bg-white/90 focus:shadow-[0_0_20px_rgba(217,119,6,0.16)] focus:outline-none focus:ring-2 focus:ring-[#FDE68A]/80"
              />
            </form>

            <button
              type="button"
              onClick={openCart}
              className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#0F172A] shadow-[0_4px_14px_rgba(15,23,42,0.05)] backdrop-blur-md transition-all duration-200 hover:border-[#D97706]/50 hover:bg-white active:scale-95 sm:px-4"
            >
              <ShoppingBag className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
              <span>Bag</span>
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-r from-[#D97706] to-[#B45309] px-1.5 font-mono text-[11px] font-bold text-white shadow-sm">
                {cart?.total_items || 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/85 bg-white/75 text-[#0F172A] shadow-sm backdrop-blur-md transition-all duration-200 hover:border-[#D97706]/50 active:scale-95 md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer inside Floating Glass Bar */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200/70 px-4 pb-4 pt-3 md:hidden">
            <form onSubmit={handleSearch} className="relative mb-3">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]/70"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search emeralds, rings, 3D..."
                className="h-10 w-full rounded-full border border-slate-200/85 bg-white/65 pl-10 pr-4 text-xs text-[#0F172A] shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] backdrop-blur-md transition-all duration-200 placeholder:text-[#475569]/65 focus:border-[#D97706]/60 focus:bg-white/95 focus:outline-none focus:ring-2 focus:ring-[#FDE68A]/80"
              />
            </form>
            <nav
              aria-label="Mobile Navigation"
              className="grid grid-cols-2 gap-1.5 text-sm font-medium text-[#475569]"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="whitespace-nowrap rounded-xl px-3 py-2 transition-colors hover:bg-white/80 hover:text-[#0F172A]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
