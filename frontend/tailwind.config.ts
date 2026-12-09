import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#0F172A",
        charcoal: "#1E293B",
        slate: {
          body: "#475569",
        },
        gold: {
          DEFAULT: "#B45309",
          light: "#D97706",
          dark: "#92400E",
          champagne: "#FDE68A",
        },
        alabaster: "#F8F9FA",
        pearl: "#EEF2F6",
        linen: "#F5F0E6",
        ivory: "#0F172A",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(15, 23, 42, 0.06)",
        "glass-lg": "0 16px 40px rgba(15, 23, 42, 0.09)",
        "gem-glow":
          "0 18px 40px -10px rgba(180, 83, 9, 0.14), 0 8px 24px -6px rgba(16, 185, 129, 0.08), 0 0 0 1px rgba(217, 119, 6, 0.28)",
      },
      keyframes: {
        "fade-up": {
          "0%": {
            opacity: "0",
            transform: "translate3d(0, 18px, 0)",
          },
          "100%": {
            opacity: "1",
            transform: "translate3d(0, 0, 0)",
          },
        },
        "orb-drift": {
          "0%, 100%": {
            transform: "translate3d(0, 0, 0) scale(1)",
          },
          "50%": {
            transform: "translate3d(18px, -16px, 0) scale(1.04)",
          },
        },
      },
      animation: {
        "fade-up": "fade-up 0.65s cubic-bezier(0.22, 1, 0.36, 1) both",
        "orb-slow": "orb-drift 18s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
