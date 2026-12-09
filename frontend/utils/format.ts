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

function mediaBase(): string {
  const explicit = process.env.NEXT_PUBLIC_MEDIA_BASE;
  if (explicit) return explicit.replace(/\/+$/, "");
  // Derive from the API URL (".../api" -> origin) so production needs no extra variable.
  const api = process.env.NEXT_PUBLIC_API_URL;
  if (api) return api.replace(/\/api\/?$/, "").replace(/\/+$/, "");
  return "http://localhost:8001";
}

export function resolveAssetUrl(path: string | null | undefined): string {
  if (!path) return "/assets/banners/about-img.png";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/assets/")) return path;
  return `${mediaBase()}${path.startsWith("/") ? "" : "/"}${path}`;
}
