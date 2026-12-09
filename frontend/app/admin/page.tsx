"use client";

import axios from "axios";
import {
  AlertTriangle,
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  Search,
  ShoppingBag,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, Input } from "@/components/ui/card";
import { API_BASE_URL } from "@/lib/axios";
import { adminService, type AdminDashboardData } from "@/services/admin";
import { authService } from "@/services/auth";
import { getAuthToken } from "@/store/session";
import type { Order, Product } from "@/types";
import { formatPrice, resolveAssetUrl } from "@/utils/format";

type DashboardSection = "overview" | "products" | "orders" | "inventory";

const navigation: {
  id: DashboardSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "inventory", label: "Inventory", icon: Boxes },
];

const djangoAdminBase = API_BASE_URL.replace(/\/api\/?$/, "");

function isAuthenticationError(error: unknown): boolean {
  return (
    axios.isAxiosError(error) &&
    (error.response?.status === 401 || error.response?.status === 403)
  );
}

function orderStatusClass(status: string): string {
  if (status === "delivered" || status === "confirmed") {
    return "border-emerald-300/80 bg-emerald-50/90 text-emerald-800";
  }
  if (status === "cancelled") {
    return "border-rose-300/80 bg-rose-50/90 text-rose-700";
  }
  return "border-amber-300/80 bg-amber-50/90 text-[#B45309]";
}

function StockBadge({ quantity }: { quantity: number }) {
  const tone =
    quantity === 0
      ? "border-rose-300/80 bg-rose-50/90 text-rose-700"
      : quantity <= 5
        ? "border-amber-300/80 bg-amber-50/90 text-amber-800"
        : "border-emerald-300/80 bg-emerald-50/90 text-emerald-800";

  return (
    <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${tone}`}>
      {quantity === 0 ? "Out of stock" : `${quantity} in stock`}
    </span>
  );
}

function ProductRows({ products }: { products: Product[] }) {
  if (!products.length) {
    return (
      <p className="px-5 py-10 text-center text-sm text-[#475569]">
        No products match your search.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="border-b border-slate-200/75 text-xs uppercase tracking-[0.15em] text-[#475569]">
          <tr>
            <th className="px-5 py-4 font-semibold">Product</th>
            <th className="px-4 py-4 font-semibold">Collection</th>
            <th className="px-4 py-4 font-semibold">Price</th>
            <th className="px-4 py-4 font-semibold">Stock</th>
            <th className="px-5 py-4 text-right font-semibold">Manage</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/60">
          {products.map((product) => (
            <tr key={product.id} className="transition hover:bg-white/60">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <img
                    src={resolveAssetUrl(product.primary_image)}
                    alt=""
                    className="h-12 w-12 rounded-xl border border-white/85 bg-white/75 object-cover shadow-sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#0F172A]">{product.name}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#B45309]">
                      {product.sku}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4 text-[#475569]">{product.category.name}</td>
              <td className="px-4 py-4 font-medium text-[#0F172A]">{formatPrice(product.price)}</td>
              <td className="px-4 py-4">
                <StockBadge quantity={product.stock_quantity} />
              </td>
              <td className="px-5 py-4 text-right">
                <a
                  href={`${djangoAdminBase}/admin/catalog/product/${product.id}/change/`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] hover:text-[#D97706]"
                >
                  Edit <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OrderRows({ orders }: { orders: Order[] }) {
  if (!orders.length) {
    return (
      <p className="px-5 py-10 text-center text-sm text-[#475569]">
        Orders will appear here after customers check out.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="border-b border-slate-200/75 text-xs uppercase tracking-[0.15em] text-[#475569]">
          <tr>
            <th className="px-5 py-4 font-semibold">Order</th>
            <th className="px-4 py-4 font-semibold">Customer</th>
            <th className="px-4 py-4 font-semibold">Date</th>
            <th className="px-4 py-4 font-semibold">Status</th>
            <th className="px-5 py-4 text-right font-semibold">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/60">
          {orders.map((order) => (
            <tr key={order.id} className="transition hover:bg-white/60">
              <td className="px-5 py-4 font-mono text-xs font-semibold text-[#B45309]">
                {order.order_number}
              </td>
              <td className="px-4 py-4">
                <p className="font-medium text-[#0F172A]">{order.full_name}</p>
                <p className="mt-1 text-xs text-[#475569]">{order.email}</p>
              </td>
              <td className="px-4 py-4 text-[#475569]">
                {new Date(order.created_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-4">
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${orderStatusClass(order.order_status)}`}
                >
                  {order.order_status}
                </span>
              </td>
              <td className="px-5 py-4 text-right font-semibold text-[#0F172A]">
                {formatPrice(order.total_amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPage() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [section, setSection] = useState<DashboardSection>("overview");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      if (!getAuthToken()) {
        setLoading(false);
        return;
      }

      try {
        const data = await adminService.getDashboard();
        if (active) setDashboard(data);
      } catch (requestError) {
        if (!active) return;
        if (isAuthenticationError(requestError)) {
          authService.logout();
          setError("Sign in with a Django staff account to access the dashboard.");
        } else {
          setError("Could not load dashboard data. Check the API connection and retry.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return dashboard?.products ?? [];
    return (dashboard?.products ?? []).filter((product) =>
      [product.name, product.sku, product.category.name]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [dashboard?.products, search]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await authService.login(username, password);
      const data = await adminService.getDashboard();
      setDashboard(data);
      setPassword("");
    } catch (requestError) {
      if (isAuthenticationError(requestError)) {
        authService.logout();
        setError(
          axios.isAxiosError(requestError) && requestError.response?.status === 403
            ? "This account does not have staff access. Sign in with an admin account."
            : "Those credentials could not be verified."
        );
      } else {
        setError("Could not connect to the admin service. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    authService.logout();
    setDashboard(null);
    setError("");
  }

  const title =
    navigation.find((item) => item.id === section)?.label ?? "Overview";
  const lowStock = (dashboard?.products ?? []).filter(
    (product) => product.stock_quantity <= 5
  );

  if (loading) {
    return (
      <div className="grid min-h-[70vh] place-items-center px-5">
        <p className="text-sm text-[#475569]">Checking secure admin access…</p>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <section className="relative grid min-h-[72vh] place-items-center overflow-hidden px-5 py-16">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FDE68A]/30 blur-3xl" />
        <Card className="relative w-full max-w-md p-8 sm:p-10">
          <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/80 bg-amber-50/90 text-[#B45309] shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.25em] text-[#B45309]">
            Secure access
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-[#0F172A]">
            Atelier admin
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#475569]">
            Sign in with a Django staff account to manage the catalog and review store activity.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <label className="block text-xs font-medium text-[#475569]">
              Username
              <Input
                autoComplete="username"
                className="mt-2"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            </label>
            <label className="block text-xs font-medium text-[#475569]">
              Password
              <Input
                type="password"
                autoComplete="current-password"
                className="mt-2"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {error && (
              <p role="alert" className="rounded-xl border border-rose-300 bg-rose-50/90 p-3 text-sm text-rose-700">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Verifying access…" : "Sign in securely"}
            </Button>
          </form>

          <p className="mt-6 border-t border-slate-200/75 pt-5 text-xs leading-5 text-[#475569]">
            Need an admin account? From the project root, run:
            <code className="mt-2 block break-all rounded-lg border border-amber-200/80 bg-amber-50/80 px-3 py-2 text-[11px] font-medium text-[#B45309]">
              docker compose exec backend python manage.py createsuperuser
            </code>
          </p>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-white/80 bg-white/65 p-4 backdrop-blur-xl shadow-[0_8px_32px_rgba(15,23,42,0.06)] lg:sticky lg:top-28">
          <div className="px-3 py-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B45309]">
              Store management
            </p>
            <p className="mt-2 font-serif text-xl font-semibold text-[#0F172A]">
              Atelier desk
            </p>
          </div>
          <nav aria-label="Admin sections" className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-1">
            {navigation.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-all active:scale-95 ${
                  section === id
                    ? "border border-amber-300/80 bg-amber-50/90 text-[#B45309] shadow-sm"
                    : "text-[#475569] hover:bg-white/75 hover:text-[#0F172A]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>

          <div className="mt-6 border-t border-slate-200/75 pt-4">
            <a
              href={`${djangoAdminBase}/admin/`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-xl px-3 py-3 text-xs font-medium text-[#475569] transition hover:bg-white/75 hover:text-[#B45309]"
            >
              Django admin <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium text-[#475569] transition hover:bg-white/75 hover:text-[#0F172A]"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B45309]">
                E Com. · Administration
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] sm:text-4xl">
                {title}
              </h1>
              <p className="mt-2 text-sm text-[#475569]">
                Your store at a glance. Data is live from the catalog database.
              </p>
            </div>
            <a
              href={`${djangoAdminBase}/admin/`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/75 px-4 py-2.5 text-xs font-semibold text-[#0F172A] shadow-sm backdrop-blur-md transition hover:border-[#D97706]/50 hover:text-[#B45309]"
            >
              Open Django admin <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {error && (
            <div role="alert" className="mb-5 rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-sm text-amber-900">
              {error}
            </div>
          )}

          {section === "overview" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  label="Catalog products"
                  value={dashboard.summary.total_products.toLocaleString()}
                  note={`${dashboard.summary.total_categories} collections`}
                  icon={Package}
                />
                <MetricCard
                  label="Orders"
                  value={dashboard.summary.total_orders.toLocaleString()}
                  note="All-time orders"
                  icon={ShoppingBag}
                />
                <MetricCard
                  label="Paid revenue"
                  value={formatPrice(dashboard.summary.paid_revenue)}
                  note="Captured payments"
                  icon={Wallet}
                />
                <MetricCard
                  label="Stock alerts"
                  value={(
                    dashboard.summary.low_stock_products +
                    dashboard.summary.out_of_stock_products
                  ).toLocaleString()}
                  note={`${dashboard.summary.out_of_stock_products} out of stock`}
                  icon={AlertTriangle}
                  alert
                />
              </div>

              <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
                <Card className="overflow-hidden">
                  <SectionHeading
                    title="Recent orders"
                    subtitle="Latest customer purchases"
                    action={() => setSection("orders")}
                    actionLabel="View all"
                  />
                  <OrderRows orders={dashboard.recent_orders.slice(0, 5)} />
                </Card>
                <Card className="overflow-hidden">
                  <SectionHeading
                    title="Inventory watch"
                    subtitle="Products with five or fewer units"
                    action={() => setSection("inventory")}
                    actionLabel="Review stock"
                  />
                  {lowStock.length ? (
                    <div className="divide-y divide-slate-200/60">
                      {lowStock.slice(0, 5).map((product) => (
                        <div key={product.id} className="flex items-center justify-between gap-3 px-5 py-4">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#0F172A]">{product.name}</p>
                            <p className="mt-1 font-mono text-xs text-[#B45309]">{product.sku}</p>
                          </div>
                          <StockBadge quantity={product.stock_quantity} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="px-5 py-10 text-center text-sm text-[#475569]">
                      Stock is healthy across the catalog.
                    </p>
                  )}
                </Card>
              </div>

              <Card className="mt-6 overflow-hidden">
                <SectionHeading
                  title="Catalog snapshot"
                  subtitle="A sample of the live catalog"
                  action={() => setSection("products")}
                  actionLabel="Manage products"
                />
                <ProductRows products={dashboard.products.slice(0, 5)} />
              </Card>
            </>
          )}

          {section === "products" && (
            <Card className="overflow-hidden">
              <SectionHeading
                title="Product catalog"
                subtitle={`${dashboard.products.length} products · edit records in Django admin`}
                action={() => window.open(`${djangoAdminBase}/admin/catalog/product/`, "_blank", "noopener,noreferrer")}
                actionLabel="Manage catalog"
              />
              <div className="border-b border-slate-200/75 px-5 py-4">
                <div className="relative max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]/70" />
                  <Input
                    aria-label="Search products"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search name, SKU, or collection"
                    className="pl-10"
                  />
                </div>
              </div>
              <ProductRows products={filteredProducts} />
            </Card>
          )}

          {section === "orders" && (
            <Card className="overflow-hidden">
              <SectionHeading
                title="Recent orders"
                subtitle={`Showing the latest ${dashboard.recent_orders.length} of ${dashboard.summary.total_orders}`}
                action={() => window.open(`${djangoAdminBase}/admin/catalog/order/`, "_blank", "noopener,noreferrer")}
                actionLabel="Manage orders"
              />
              <OrderRows orders={dashboard.recent_orders} />
            </Card>
          )}

          {section === "inventory" && (
            <Card className="overflow-hidden">
              <SectionHeading
                title="Inventory"
                subtitle={`${lowStock.length} products need attention`}
                action={() => window.open(`${djangoAdminBase}/admin/catalog/product/`, "_blank", "noopener,noreferrer")}
                actionLabel="Update inventory"
              />
              <ProductRows products={lowStock} />
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}

function MetricCard({
  label,
  value,
  note,
  icon: Icon,
  alert = false,
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof Package;
  alert?: boolean;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-xl border ${alert ? "border-amber-300/80 bg-amber-50/90 text-amber-700" : "border-amber-300/70 bg-amber-50/80 text-[#B45309]"}`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${alert ? "border-amber-300/80 bg-amber-50/90 text-amber-800" : "border-emerald-300/80 bg-emerald-50/90 text-emerald-800"}`}>
          {alert ? "Review" : "Live"}
        </span>
      </div>
      <p className="mt-5 text-xs font-medium text-[#475569]">{label}</p>
      <p className="mt-1 truncate font-serif text-2xl font-semibold text-[#0F172A]">{value}</p>
      <p className="mt-2 text-[11px] text-[#475569]/80">{note}</p>
    </Card>
  );
}

function SectionHeading({
  title,
  subtitle,
  action,
  actionLabel,
}: {
  title: string;
  subtitle: string;
  action?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 px-5 py-5">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[#0F172A]">{title}</h2>
        <p className="mt-1 text-xs text-[#475569]">{subtitle}</p>
      </div>
      {action && actionLabel && (
        <button
          type="button"
          onClick={action}
          className="text-xs font-semibold text-[#B45309] transition hover:text-[#D97706]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
