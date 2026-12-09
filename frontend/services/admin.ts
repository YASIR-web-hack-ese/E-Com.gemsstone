import { apiClient } from "@/lib/axios";
import type { Category, Order, Product } from "@/types";

export interface AdminDashboardSummary {
  total_products: number;
  total_categories: number;
  total_orders: number;
  paid_revenue: string;
  low_stock_products: number;
  out_of_stock_products: number;
}

export interface AdminDashboardData {
  summary: AdminDashboardSummary;
  products: Product[];
  categories: Category[];
  recent_orders: Order[];
}

export const adminService = {
  async getDashboard(): Promise<AdminDashboardData> {
    const { data } = await apiClient.get<AdminDashboardData>("/admin/dashboard/");
    return data;
  },
};
