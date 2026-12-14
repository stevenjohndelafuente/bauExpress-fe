
import { apiRequest } from "./api";
import type { CartItem } from "../data";

export type BackendOrder = {
  id: string;
  referenceNo: string;
  userId: string;
  totalAmount: number;
  status: "TO_PAY" | "VERIFYING" | "TO_CLAIM" | "CLAIMED" | "CANCELLED";
  orderSlipUrl: string | null;
  createdAt: string;
  updatedAt: string;
  items: {
    id: string;
    orderId: string;
    productId: string;
    variantId: string | null;
    productName: string;
    size: string | null;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    createdAt: string;
  }[];
};

type CreateOrderResponse = {
  success: boolean;
  message: string;
  data: {
    order: BackendOrder;
  };
};

type MyOrdersResponse = {
  success: boolean;
  count: number;
  data: {
    orders: BackendOrder[];
  };
};

// Create a new student order
export async function createOrder(
  items: CartItem[],
): Promise<BackendOrder> {
  const response = await apiRequest<CreateOrderResponse>("/orders", {
    method: "POST",
    body: JSON.stringify({
      items: items.map((item) => ({
        productId: item.productId,
        size: item.size,
        quantity: item.qty,
      })),
    }),
  });

  return response.data.order;
}

// Retrieve orders belonging to the logged-in student
export async function fetchMyOrders(): Promise<BackendOrder[]> {
  const response = await apiRequest<MyOrdersResponse>("/orders/my", {
    method: "GET",
  });

  return response.data.orders;
}
