"use client";

import { useQuery } from "@tanstack/react-query";
import { categoriesService } from "@/services/categories";
import { productsService } from "@/services/products";
import { reviewsService } from "@/services/reviews";
import type { ProductQueryParams } from "@/types";

export function useProducts(params?: ProductQueryParams) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => productsService.list(params),
  });
}

export function useProductDetail(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: () => productsService.getBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useCategories(group?: "gemstones" | "jewellery") {
  return useQuery({
    queryKey: ["categories", group],
    queryFn: () => categoriesService.list(group),
    staleTime: 5 * 60 * 1000,
  });
}

export function useGemstones() {
  return useQuery({
    queryKey: ["gemstones"],
    queryFn: () => productsService.listGemstones(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useMaterials() {
  return useQuery({
    queryKey: ["materials"],
    queryFn: () => productsService.listMaterials(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useReviews(productId?: number) {
  return useQuery({
    queryKey: ["reviews", productId],
    queryFn: () => reviewsService.list(productId),
  });
}
