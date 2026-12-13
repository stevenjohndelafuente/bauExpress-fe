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
import { newOrderId } from "../lib/format";

/**
 * Front-end only "database" for the prototype. Everything is kept in one
 * state object and saved to localStorage, so the demo survives a refresh.
 * Replace these functions with API calls when the backend is ready.
 */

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

// Bundled image URLs can change between builds, so refresh them from the catalog on load.
const catalogImage = new Map(initialProducts.map((p) => [p.id, p.image]));
const withFreshImages = (s: State): State => ({
  ...s,
  products: s.products.map((p) => ({ ...p, image: catalogImage.get(p.id) ?? p.image })),
  orders: s.orders.map((o) => ({
    ...o,
    items: o.items.map((i) => ({ ...i, image: catalogImage.get(i.productId) ?? i.image })),
    slipImage: o.slipImage?.startsWith("blob:") ? undefined : o.slipImage,
  })),
});

function loadState(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return withFreshImages({ ...freshState(), ...JSON.parse(raw) });
  } catch {
    /* ignore broken storage */
  }
  return freshState();
}

const now = () => new Date().toISOString();

function useStoreValue() {
  const [state, setState] = useState<State>(loadState);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full: keep working in memory */
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const patch = useCallback(
    (fn: (s: State) => Partial<State>) => setState((s) => ({ ...s, ...fn(s) })),
    [],
  );

  return useMemo(() => {
    const findProduct = (id: string) => state.products.find((p) => p.id === id);
    const findOrder = (id: string) => state.orders.find((o) => o.id === id);

    // Stock is reserved on checkout (-1) and returned on cancel (+1).
    const adjustStock = (products: Product[], items: OrderItem[], sign: 1 | -1) =>
      products.map((p) => ({
        ...p,
        variants: p.variants.map((v) => {
          const qty = items
            .filter((i) => i.productId === p.id && i.size === v.size)
            .reduce((n, i) => n + i.qty, 0);
          return qty ? { ...v, stock: Math.max(0, v.stock + sign * qty) } : v;
        }),
      }));

    const updateOrder = (id: string, changes: Partial<Order>) =>
      patch((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...changes } : o)) }));

    return {
      ...state,
      toast,
      notify: setToast,
      findProduct,
      findOrder,
      myOrders: state.user
        ? state.orders.filter((o) => o.student.studentNo === state.user!.studentNo)
        : [],

      // ---- Student account ----
      loginStudent: (user: User) => patch(() => ({ user })),
      logoutStudent: () => patch(() => ({ user: null, cart: [] })),
      updateUser: (user: User) => patch(() => ({ user })),

      // ---- Cart ----
      addToCart: (productId: string, size: string, qty: number) =>
        patch((s) => {
          const i = s.cart.findIndex((x) => x.productId === productId && x.size === size);
          if (i < 0) return { cart: [...s.cart, { productId, size, qty }] };
          return {
            cart: s.cart.map((x, j) => (j === i ? { ...x, qty: Math.min(5, x.qty + qty) } : x)),
          };
        }),
      setCartQty: (index: number, qty: number) =>
        patch((s) => ({ cart: s.cart.map((x, j) => (j === index ? { ...x, qty } : x)) })),
      removeFromCart: (index: number) =>
        patch((s) => ({ cart: s.cart.filter((_, j) => j !== index) })),

      // ---- Orders (student) ----
      /** Creates an order and returns its id. Pass `fromCart` to empty the cart. */
      placeOrder: (items: CartItem[], fromCart = false): string => {
        const id = newOrderId();
        patch((s) => {
          const orderItems: OrderItem[] = items.map((c) => {
            const p = s.products.find((x) => x.id === c.productId)!;
            const v = p.variants.find((x) => x.size === c.size)!;
            return {
              productId: p.id,
              code: p.code,
              name: p.name,
              size: c.size,
              qty: c.qty,
              price: v.price,
              image: p.image,
            };
          });
          const order: Order = {
            id,
            createdAt: now(),
            student: s.user!,
            status: "to_pay",
            items: orderItems,
          };
          return {
            orders: [order, ...s.orders],
            products: adjustStock(s.products, orderItems, -1),
            cart: fromCart ? [] : s.cart,
          };
        });
        return id;
      },
      uploadSlip: (id: string, slipImage: string) =>
        updateOrder(id, {
          status: "verifying",
          slipImage,
          uploadedAt: now(),
          rejectReason: undefined,
        }),
      cancelOrder: (id: string, reason: string) =>
        patch((s) => {
          const o = s.orders.find((x) => x.id === id);
          if (!o || o.status === "cancelled") return {};
          return {
            products: adjustStock(s.products, o.items, 1),
            orders: s.orders.map((x) =>
              x.id === id ? { ...x, status: "cancelled" as const, cancelReason: reason } : x,
            ),
          };
        }),

      // ---- BAO staff ----
      loginStaff: () => patch(() => ({ staffLoggedIn: true })),
      logoutStaff: () => patch(() => ({ staffLoggedIn: false })),
      approvePayment: (id: string, orNo: string) =>
        updateOrder(id, { status: "to_claim", orNo, verifiedAt: now(), rejectReason: undefined }),
      rejectSlip: (id: string, reason: string) =>
        updateOrder(id, {
          status: "to_pay",
          rejectReason: reason,
          slipImage: undefined,
          uploadedAt: undefined,
        }),
      markClaimed: (id: string) => updateOrder(id, { status: "claimed", claimedAt: now() }),
      saveProduct: (p: Product) =>
        patch((s) => ({ products: s.products.map((x) => (x.id === p.id ? p : x)) })),
      addProduct: (p: Product) => patch((s) => ({ products: [p, ...s.products] })),

      /** Restores the original sample data (handy before recording a demo). */
      resetDemo: () => setState(freshState()),
    };
  }, [state, toast, patch]);
}

type Store = ReturnType<typeof useStoreValue>;
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
