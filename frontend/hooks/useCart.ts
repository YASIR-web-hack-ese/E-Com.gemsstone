"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cartService, type AddToCartPayload } from "@/services/cart";

export function useCart() {
  return useQuery({
    queryKey: ["cart"],
    queryFn: () => cartService.get(),
  });
}

export function useAddToCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddToCartPayload) => cartService.addItem(payload),
    onSuccess: (data) => qc.setQueryData(["cart"], data),
  });
}

export function useUpdateCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ item_id, quantity }: { item_id: number; quantity: number }) =>
      cartService.updateItem(item_id, quantity),
    onSuccess: (data) => qc.setQueryData(["cart"], data),
  });
}

export function useRemoveCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (item_id: number) => cartService.removeItem(item_id),
    onSuccess: (data) => qc.setQueryData(["cart"], data),
  });
}
