"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { wishlistService } from "@/services/wishlist";

export function useWishlist() {
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: () => wishlistService.list(),
  });
}

export function useToggleWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (product_id: number) => wishlistService.toggle(product_id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });
}
