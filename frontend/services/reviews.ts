import { apiClient } from "@/lib/axios";
import type { Review } from "@/types";

export const reviewsService = {
  async list(productId?: number): Promise<Review[]> {
    const { data } = await apiClient.get<Review[]>("/reviews/", {
      params: productId ? { product: productId } : undefined,
    });
    return data;
  },

  async create(payload: {
    product?: number;
    name: string;
    email?: string;
    city?: string;
    rating: number;
    review: string;
  }): Promise<Review> {
    const { data } = await apiClient.post<Review>("/reviews/", payload);
    return data;
  },
};
