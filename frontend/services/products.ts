import { apiClient } from "@/lib/axios";
import type {
  GemstoneType,
  Material,
  PaginatedResponse,
  Product,
  ProductDetail,
  ProductQueryParams,
} from "@/types";

export const productsService = {
  async list(params?: ProductQueryParams): Promise<PaginatedResponse<Product>> {
    const { data } = await apiClient.get<PaginatedResponse<Product>>("/products/", {
      params,
    });
    return data;
  },

  async getBySlug(slug: string): Promise<ProductDetail> {
    const { data } = await apiClient.get<ProductDetail>(`/products/${slug}/`);
    return data;
  },

  async search(q: string): Promise<{ query: string; products: Product[] }> {
    const { data } = await apiClient.get<{ query: string; products: Product[] }>(
      "/search/",
      { params: { q } }
    );
    return data;
  },

  async listGemstones(): Promise<GemstoneType[]> {
    const { data } = await apiClient.get<GemstoneType[]>("/gemstones/");
    return data;
  },

  async listMaterials(): Promise<Material[]> {
    const { data } = await apiClient.get<Material[]>("/materials/");
    return data;
  },
};
