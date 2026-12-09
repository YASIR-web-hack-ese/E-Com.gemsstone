import { apiClient } from "@/lib/axios";
import type { Order } from "@/types";

export interface CreateOrderPayload {
  full_name: string;
  email: string;
  phone: string;
  shipping_address: string;
  city: string;
  postal_code: string;
  country: string;
  payment_method: string;
}

export const ordersService = {
  async list(): Promise<Order[]> {
    const { data } = await apiClient.get<Order[]>("/orders/");
    return data;
  },

  async create(payload: CreateOrderPayload): Promise<Order> {
    const { data } = await apiClient.post<Order>("/orders/", payload);
    return data;
  },
};
