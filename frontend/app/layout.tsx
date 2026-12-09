import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Providers } from "@/components/layout/Providers";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "E Com. — Gemstones & 3D Atelier",
  description:
    "Natural rough gemstones, faceted stones, cabochons, Rashi Ratan, and WebGI 3D-customizable fine jewellery.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} ${mono.variable}`}
    >
      <body className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#F8F9FA] via-[#EEF2F6] to-[#F5F0E6] font-sans text-[#0F172A] antialiased selection:bg-[#FDE68A]/60 selection:text-[#0F172A]">
        {/* Ambient blurred pastel gemstone orbs floating behind glass surfaces */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="animate-orb-slow absolute -left-24 top-8 h-[28rem] w-[28rem] rounded-full bg-[#A7F3D0]/20 blur-[120px]" />
          <div
            className="animate-orb-slow absolute right-[-6rem] top-24 h-[30rem] w-[30rem] rounded-full bg-[#FDE68A]/20 blur-[130px]"
            style={{ animationDelay: "-6s" }}
          />
          <div
            className="animate-orb-slow absolute bottom-[-8rem] left-1/3 h-[32rem] w-[32rem] rounded-full bg-[#BFDBFE]/20 blur-[140px]"
            style={{ animationDelay: "-12s" }}
          />
        </div>

        <Providers>
          <Header />
          <main className="relative z-10 min-h-[70vh]">{children}</main>
          <Footer />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
