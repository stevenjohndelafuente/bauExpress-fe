
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  products as initialProducts,
  seedOrders,
  type CartItem,
  type Order,
  type OrderItem,
  type Product,
  type User,
} from "../data";
import { fetchProducts } from "../lib/products";

import {
  createOrder,
  fetchMyOrders,
  fetchAllStaffOrders,
  uploadPaymentSlip,
  type BackendOrder,
  type BackendStaffOrder,
} from "../lib/orders";

// Refresh bundled image URLs when loading saved products and orders.
const catalogImage = new Map(initialProducts.map((p) => [p.id, p.image]));

const STORAGE_KEY = "baoexpress-demo-v1";

type State = {
  user: User | null;
  staffLoggedIn: boolean;
  cart: CartItem[];
  orders: Order[];
  products: Product[];
};

const freshState = (): State => ({
  user: null,
  staffLoggedIn: false,
  cart: [],
  orders: seedOrders,
  products: initialProducts,
});

const withFreshImages = (s: State): State => ({
  ...s,
  products: s.products.map((p) => ({
    ...p,
    image: catalogImage.get(p.id) ?? p.image,
  })),
  orders: s.orders.map((o) => ({
    ...o,
    items: o.items.map((i) => ({
      ...i,
      image: catalogImage.get(i.productId) ?? i.image,
    })),
    slipImage: o.slipImage?.startsWith("blob:") ? undefined : o.slipImage,
  })),
});

function loadState(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw) {
      return withFreshImages({
        ...freshState(),
        ...JSON.parse(raw),

        // Never restore staff access from localStorage.
        // AdminLayout must verify the backend token instead.
        staffLoggedIn: false,
      });
    }
  } catch {
    // Ignore broken storage.
  }

  return freshState();
}

const now = () => new Date().toISOString();

// Convert backend order status into the frontend format.
function convertOrderStatus(
  status: BackendOrder["status"],
): Order["status"] {
  const statusMap: Record<BackendOrder["status"], Order["status"]> = {
    TO_PAY: "to_pay",
    VERIFYING: "verifying",
    TO_CLAIM: "to_claim",
    CLAIMED: "claimed",
    CANCELLED: "cancelled",
  };

  return statusMap[status];
}

// Convert a staff order, including its actual student and payment information.
function convertStaffBackendOrder(
  backendOrder: BackendStaffOrder,
): Order {
  const backendStudent = backendOrder.user;
  const latestPayment = backendOrder.payments[0];

  const campus: User["campus"] =
    backendStudent.campus === "MANDALUYONG" ||
    backendStudent.campus === "Mandaluyong"
      ? "Mandaluyong"
      : "Pasig";

  const student: User = {
    id: backendStudent.id,
    studentNo: backendStudent.studentNo ?? "",
    firstName: backendStudent.firstName,
    middleName: backendStudent.middleName ?? "",
    lastName: backendStudent.lastName,
    email: backendStudent.email,
    campus,
    college: backendStudent.college ?? "",
    program: backendStudent.program ?? "",
    role: backendStudent.role,
  };

  const items: OrderItem[] = backendOrder.items.map((item) => ({
    productId: item.productId,
    name: item.productName,
    size: item.size === "Standard" ? "" : item.size || "",
    qty: item.quantity,
    price: Number(item.unitPrice),
    image: catalogImage.get(item.productId) || "",
  }));

  return {
    id: backendOrder.id,
    referenceNo: backendOrder.referenceNo,
    totalAmount: Number(backendOrder.totalAmount),
    orderSlipUrl: backendOrder.orderSlipUrl,
    createdAt: backendOrder.createdAt,
    student,
    status: convertOrderStatus(backendOrder.status),
    items,
    slipImage: latestPayment?.imageUrl,
    paymentSubmissionId: latestPayment?.id,
    uploadedAt: latestPayment?.submittedAt,
    orNo: latestPayment?.orNo ?? undefined,
    verifiedAt: latestPayment?.reviewedAt ?? undefined,
    rejectReason:
      latestPayment?.status === "REJECTED"
        ? latestPayment.remarks ?? undefined
        : undefined,
  };
}

// Convert a PostgreSQL order into the frontend Order format.
function convertBackendOrder(
  backendOrder: BackendOrder,
  student: User,
): Order {
  const orderItems: OrderItem[] = backendOrder.items.map((item) => ({
    productId: item.productId,
    name: item.productName,
    size: item.size === "Standard" ? "" : item.size || "",
    qty: item.quantity,
    price: Number(item.unitPrice),
    image: catalogImage.get(item.productId) || "",
  }));

  // Get the latest payment submission returned by the backend.
  const latestPayment = backendOrder.payments?.[0];

  return {
    id: backendOrder.id,
    referenceNo: backendOrder.referenceNo,
    totalAmount: Number(backendOrder.totalAmount),
    orderSlipUrl: backendOrder.orderSlipUrl,
    createdAt: backendOrder.createdAt,
    student,
    status: convertOrderStatus(backendOrder.status),
    items: orderItems,

    // Payment information for the student's order history.
    slipImage: latestPayment?.imageUrl,
    paymentSubmissionId: latestPayment?.id,
    uploadedAt: latestPayment?.submittedAt,
    orNo: latestPayment?.orNo ?? undefined,
    verifiedAt: latestPayment?.reviewedAt ?? undefined,

    // Show the rejection reason only when the latest payment was rejected.
    rejectReason:
      latestPayment?.status === "REJECTED"
        ? latestPayment.remarks ?? undefined
        : undefined,
  };
}

const withFreshImagesForState = (s: State): State => ({
  ...s,
  products: s.products.map((p) => ({
    ...p,
    image: catalogImage.get(p.id) ?? p.image,
  })),
  orders: s.orders.map((o) => ({
    ...o,
    items: o.items.map((i) => ({
      ...i,
      image: catalogImage.get(i.productId) ?? i.image,
    })),
    slipImage: o.slipImage?.startsWith("blob:") ? undefined : o.slipImage,
  })),
});

function useStoreValue() {
  const [state, setState] = useState<State>(loadState);
  const [toast, setToast] = useState("");
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  // Save application state to localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Keep working in memory if storage is full.
    }
  }, [state]);

  // Fetch products from the backend.
  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        setProductsLoading(true);
        setProductsError("");

        const apiProducts = await fetchProducts();

        if (!cancelled) {
          setState((current) => ({
            ...current,
            products: apiProducts,
          }));
        }
      } catch (error) {
        if (!cancelled) {
          setProductsError(
            error instanceof Error
              ? error.message
              : "Unable to load products.",
          );
        }
      } finally {
        if (!cancelled) {
          setProductsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch the logged-in student's orders from PostgreSQL.
  useEffect(() => {
    const currentUser = state.user;

    if (!currentUser) return;

    const loggedInUser: User = currentUser;

    let cancelled = false;

    async function loadMyOrders() {
      try {
        const backendOrders = await fetchMyOrders();

        if (cancelled) return;

        const databaseOrders = backendOrders.map((order) =>
          convertBackendOrder(order, loggedInUser),
        );

        setState((current) => {
          // Avoid applying results if another student has logged in.
          if (
            current.user?.studentNo !== loggedInUser.studentNo
          ) {
            return current;
          }

          // Remove this student's old locally stored orders.
          // Preserve orders belonging to other students.
          const otherOrders = current.orders.filter(
            (order) =>
              order.student.studentNo !== loggedInUser.studentNo,
          );

          return {
            ...current,
            orders: [...databaseOrders, ...otherOrders],
          };
        });
      } catch (error) {
        console.error("Unable to load student orders:", error);
      }
    }

    loadMyOrders();

    return () => {
      cancelled = true;
    };
  }, [state.user]);

  // Automatically clear notifications.
  useEffect(() => {
    if (!toast) return;

    const t = setTimeout(() => setToast(""), 2400);

    return () => clearTimeout(t);
  }, [toast]);

  const patch = useCallback(
    (fn: (s: State) => Partial<State>) =>
      setState((s) => ({ ...s, ...fn(s) })),
    [],
  );

  return useMemo(() => {
    const findProduct = (id: string) =>
      state.products.find((p) => p.id === id);

    const findOrder = (id: string) =>
      state.orders.find((o) => o.id === id);

    // Stock is reserved on checkout (-1) and returned on cancellation (+1).
    const adjustStock = (
      products: Product[],
      items: OrderItem[],
      sign: 1 | -1,
    ) =>
      products.map((p) => ({
        ...p,
        variants: p.variants.map((v) => {
          const qty = items
            .filter(
            (i) =>
            i.productId === p.id &&
            (i.size === v.size ||
            (i.size === "" && v.size === "Standard")),
          )
            .reduce((n, i) => n + i.qty, 0);

          return qty
            ? { ...v, stock: Math.max(0, v.stock + sign * qty) }
            : v;
        }),
      }));

    const updateOrder = (id: string, changes: Partial<Order>) =>
      patch((s) => ({
        orders: s.orders.map((o) =>
          o.id === id ? { ...o, ...changes } : o,
        ),
      }));

    // Create an order through the backend.
    const placeOrder = async (
      items: CartItem[],
      fromCart = false,
    ): Promise<string> => {
      if (!state.user) {
        throw new Error("Please log in before placing an order.");
      }

      if (items.length === 0) {
        throw new Error("Your cart is empty.");
      }

      // The backend validates stock and calculates the actual prices.
      const backendOrder = await createOrder(items);

      const currentUser = state.user;

      // Convert the backend response into the frontend Order format.
      const orderItems: OrderItem[] = backendOrder.items.map((item) => {
        const product = state.products.find(
          (p) => p.id === item.productId,
        );

        return {
          productId: item.productId,
          code: product?.code,
          name: item.productName,
          size: item.size === "Standard" ? "" : item.size || "",
          qty: item.quantity,
          price: Number(item.unitPrice),
          image: product?.image || "",
        };
      });

      const order: Order = {
        id: backendOrder.id,
        referenceNo: backendOrder.referenceNo,
        totalAmount: Number(backendOrder.totalAmount),
        orderSlipUrl: backendOrder.orderSlipUrl,
        createdAt: backendOrder.createdAt,
        student: currentUser,
        status: convertOrderStatus(backendOrder.status),
        items: orderItems,
      };

      // Update the frontend only after the backend confirms success.
      patch((s) => ({
        orders: [order, ...s.orders],
        products: adjustStock(s.products, orderItems, -1),
        cart: fromCart ? [] : s.cart,
      }));

      return backendOrder.id;
    };

    return {
      ...state,
      toast,

      // Product loading information.
      productsLoading,
      productsError,

      notify: setToast,
      findProduct,
      findOrder,

      myOrders: state.user
        ? state.orders.filter(
            (o) => o.student.studentNo === state.user!.studentNo,
          )
        : [],

      // ---- Student account ----
      loginStudent: (user: User) =>
        patch(() => ({ user })),

      logoutStudent: () =>
        patch(() => ({ user: null, cart: [] })),

      updateUser: (user: User) =>
        patch(() => ({ user })),

      // ---- Cart ----
      addToCart: (productId: string, size: string, qty: number) =>
        patch((s) => {
          const i = s.cart.findIndex(
            (x) => x.productId === productId && x.size === size,
          );

          if (i < 0) {
            return {
              cart: [...s.cart, { productId, size, qty }],
            };
          }

          return {
            cart: s.cart.map((x, j) =>
              j === i
                ? { ...x, qty: Math.min(5, x.qty + qty) }
                : x,
            ),
          };
        }),

      setCartQty: (index: number, qty: number) =>
        patch((s) => ({
          cart: s.cart.map((x, j) =>
            j === index ? { ...x, qty } : x,
          ),
        })),

      removeFromCart: (index: number) =>
        patch((s) => ({
          cart: s.cart.filter((_, j) => j !== index),
        })),

      // ---- Orders (student) ----
      placeOrder,

      uploadSlip: async (id: string, file: File) => {
        if (!state.user) {
          throw new Error("Please log in before uploading a payment slip.");
        }

        // Upload the actual image to the backend.
        const submission = await uploadPaymentSlip(id, file);

        // Update the frontend only after the backend confirms success.
        updateOrder(id, {
          status: "verifying",
          uploadedAt: submission.submittedAt,
          slipImage: undefined,
          rejectReason: undefined,
        });
      },

      cancelOrder: (id: string, reason: string) =>
        patch((s) => {
          const o = s.orders.find((x) => x.id === id);

          if (!o || o.status === "cancelled") return {};

          return {
            products: adjustStock(s.products, o.items, 1),
            orders: s.orders.map((x) =>
              x.id === id
                ? {
                    ...x,
                    status: "cancelled" as const,
                    cancelReason: reason,
                  }
                : x,
            ),
          };
        }),

      // ---- BAU staff ----
      loginStaff: () =>
        patch(() => ({ staffLoggedIn: true })),

      loadStaffOrders: async () => {
        const backendOrders = await fetchAllStaffOrders();

        const databaseOrders = backendOrders.map(
          convertStaffBackendOrder,
        );

        patch(() => ({
          orders: databaseOrders,
        }));
      },

      logoutStaff: () =>
        patch(() => ({ staffLoggedIn: false })),

      approvePayment: (id: string, orNo: string) =>
        updateOrder(id, {
          status: "to_claim",
          orNo,
          verifiedAt: now(),
          rejectReason: undefined,
        }),

      rejectSlip: (id: string, reason: string) =>
        updateOrder(id, {
          status: "to_pay",
          rejectReason: reason,
          slipImage: undefined,
          uploadedAt: undefined,
        }),

      markClaimed: (id: string) =>
        updateOrder(id, {
          status: "claimed",
          claimedAt: now(),
        }),

      saveProduct: (p: Product) =>
        patch((s) => ({
          products: s.products.map((x) =>
            x.id === p.id ? p : x,
          ),
        })),

      addProduct: (p: Product) =>
        patch((s) => ({
          products: [p, ...s.products],
        })),

      resetDemo: () => setState(freshState()),
    };
  }, [
    state,
    toast,
    patch,
    productsLoading,
    productsError,
  ]);
}

type Store = ReturnType<typeof useStoreValue>;

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);

  if (!ctx) {
    throw new Error("useStore must be used inside <StoreProvider>");
  }

  return ctx;
}
