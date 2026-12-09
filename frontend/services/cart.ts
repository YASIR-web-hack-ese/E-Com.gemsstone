import { apiClient } from "@/lib/axios";
import type { Cart } from "@/types";

export interface AddToCartPayload {
  product_id: number;
  gemstone_slug?: string;
  material_slug?: string;
  ring_size?: string;
  quantity?: number;
}

export const cartService = {
  async get(): Promise<Cart> {
    const { data } = await apiClient.get<Cart>("/cart/");
    return data;
  },

  async addItem(payload: AddToCartPayload): Promise<Cart> {
    const { data } = await apiClient.post<Cart>("/cart/", payload);
    return data;
  },

  async updateItem(item_id: number, quantity: number): Promise<Cart> {
    const { data } = await apiClient.patch<Cart>("/cart/", { item_id, quantity });
    return data;
  },

  async removeItem(item_id: number): Promise<Cart> {
    const { data } = await apiClient.delete<Cart>("/cart/", { params: { item_id } });
    return data;
  },

  async clear(): Promise<Cart> {
    const { data } = await apiClient.delete<Cart>("/cart/");
    return data;
  },
};
