import { apiClient } from "@/lib/axios";
import type { WishlistItem } from "@/types";

export const wishlistService = {
  async list(): Promise<WishlistItem[]> {
    const { data } = await apiClient.get<WishlistItem[]>("/wishlist/");
    return data;
  },

  async toggle(product_id: number): Promise<{ wishlisted: boolean; product_id: number }> {
    const { data } = await apiClient.post<{ wishlisted: boolean; product_id: number }>(
      "/wishlist/",
      { product_id }
    );
    return data;
  },
};
