export type Campus = "Pasig" | "Mandaluyong";

export type User = {
  id?: string;
  studentNo: string;
  firstName: string;
  middleName: string;
  lastName: string;
  email?: string;
  campus: Campus;
  college: string;
  program: string;
  role?: "STUDENT" | "STAFF";
};

export type Category = "Uniform" | "PE" | "Book";

export type Variant = { size: string; price: number; stock: number };

export type Product = {
  id: string;
  name: string;
  category: Category;
  image: string;
  description: string;
  details: string[];
  variants: Variant[];
  sold: number;
  /** Subject/course code, used for books and modules (e.g. "GEC 104"). */
  code?: string;
  /** Added by BAO staff through the admin panel. */
  isNew?: boolean;
};

export type CartItem = { productId: string; size: string; qty: number };

export type OrderStatus = "to_pay" | "verifying" | "to_claim" | "claimed" | "cancelled";

export type OrderItem = {
  productId: string;
  code?: string;
  name: string;
  size: string;
  qty: number;
  price: number;
  image: string;
};


export type Order = {
  /** Internal database ID (CUID). */
  id: string;

  /** Official BAUExpress order reference (e.g. BEX-20261214-55CB68). */
  referenceNo?: string;

  /** Actual total amount calculated by the backend. */
  totalAmount?: number;

  /** URL of the generated PDF order slip, when available. */
  orderSlipUrl?: string | null;

  createdAt: string;
  student: User;
  items: OrderItem[];
  status: OrderStatus;

  slipImage?: string;
  paymentSubmissionId?: string;
  uploadedAt?: string;

  /** Official receipt number from the cashier, recorded by BAO on verification. */
  orNo?: string;

  verifiedAt?: string;
  claimedAt?: string;

  /** Set when BAO rejects an uploaded slip; the order goes back to "to_pay". */
  rejectReason?: string;

  cancelReason?: string;
};

export type Department = { group: "College" | "Institute"; name: string; programs: string[] };
