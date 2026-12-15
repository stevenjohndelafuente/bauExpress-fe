
import { apiRequest, apiUpload, apiImageRequest } from "./api";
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
    payments?: PaymentSubmission[];
};


export type PaymentSubmission = {
  id: string;
  orderId: string;
  imageUrl: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  submittedAt: string;
  remarks?: string | null;
  orNo?: string | null;
  reviewedById?: string | null;
  reviewedAt?: string | null;
};


export type BackendStaffOrder = BackendOrder & {
  user: {
    id: string;
    studentNo: string | null;
    firstName: string;
    middleName: string | null;
    lastName: string;
    email: string;
    campus: string | null;
    college: string | null;
    program: string | null;
    role: "STUDENT" | "STAFF";
  };
  payments: PaymentSubmission[];

  statusHistory: {
    id: string;
    orderId: string;
    changedById: string;
    oldStatus: string | null;
    newStatus: string;
    remarks: string | null;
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

type PaymentUploadResponse = {
  success: boolean;
  message: string;
  data: {
    submission: PaymentSubmission;
  };
};

type AllOrdersResponse = {
  success: boolean;
  count: number;
  data: {
    orders: BackendStaffOrder[];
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

// Upload a student's stamped payment slip
export async function uploadPaymentSlip(
  orderId: string,
  file: File
): Promise<PaymentSubmission> {
  const formData = new FormData();

  formData.append("file", file);

  const response = await apiUpload<PaymentUploadResponse>(
    `/orders/${encodeURIComponent(orderId)}/payment-slip`,
    formData
  );

  return response.data.submission;
}

// Retrieve all orders for BAO staff
export async function fetchAllStaffOrders(): Promise<BackendStaffOrder[]> {
  const response = await apiRequest<AllOrdersResponse>("/orders/admin", {
    method: "GET",
  });

  return response.data.orders;
}

// Approve a student's payment slip
export async function approveStaffPayment(
  orderId: string,
  orNo: string
): Promise<void> {
  await apiRequest(`/orders/admin/${encodeURIComponent(orderId)}/approve-payment`, {
    method: "PATCH",
    body: JSON.stringify({ orNo }),
  });
}

// Reject a student's payment slip
export async function rejectStaffPayment(
  orderId: string,
  reason: string
): Promise<void> {
  await apiRequest(`/orders/admin/${encodeURIComponent(orderId)}/reject-payment`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
}

// Mark an approved order as claimed by BAO staff
export async function claimStaffOrder(
  orderId: string
): Promise<void> {
  await apiRequest(
    `/orders/admin/${encodeURIComponent(orderId)}/claim`,
    {
      method: "PATCH",
    }
  );
}

export async function getMyPaymentSlipImage(
  orderId: string,
  submissionId: string
): Promise<Blob> {
  return apiImageRequest(
    `/orders/${encodeURIComponent(orderId)}/payment-slips/${encodeURIComponent(submissionId)}`
  );
}