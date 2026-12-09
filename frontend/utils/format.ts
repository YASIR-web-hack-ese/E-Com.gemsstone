export function formatPrice(amount: string | number): string {
  const value = typeof amount === "string" ? parseFloat(amount) : amount;
  if (Number.isNaN(value)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export function resolveAssetUrl(path: string | null | undefined): string {
  if (!path) return "/assets/banners/about-img.png";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/assets/")) return path;
  const mediaBase = process.env.NEXT_PUBLIC_MEDIA_BASE || "http://localhost:8001";
  return `${mediaBase}${path.startsWith("/") ? "" : "/"}${path}`;
}
