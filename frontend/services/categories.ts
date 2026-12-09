import { apiClient } from "@/lib/axios";
import type { Category } from "@/types";

export const categoriesService = {
  async list(group?: "gemstones" | "jewellery"): Promise<Category[]> {
    const { data } = await apiClient.get<Category[]>("/categories/", {
      params: group ? { group } : undefined,
    });
    return data;
  },

  async getBySlug(slug: string): Promise<Category> {
    const { data } = await apiClient.get<Category>(`/categories/${slug}/`);
    return data;
  },
};
