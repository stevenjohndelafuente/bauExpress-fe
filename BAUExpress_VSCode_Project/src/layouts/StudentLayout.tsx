import { useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router";
import { useStore } from "../app/store";
import Header from "../pages/student/components/Header";
import CartDrawer from "../pages/student/components/CartDrawer";

/** Wraps every logged-in student page: header, cart drawer and login guard. */
export default function StudentLayout() {
  const store = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);

  if (!store.user)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;

  return (
    <div className="min-h-screen">
      <Header
        cartCount={store.cart.reduce((s, c) => s + c.qty, 0)}
        userInitials={store.user.firstName[0] + store.user.lastName[0]}
        onCart={() => setCartOpen(true)}
      />
      <Outlet />
      {cartOpen && (
        <CartDrawer
          cart={store.cart}
          products={store.products}
          onClose={() => setCartOpen(false)}
          onQty={store.setCartQty}
          onRemove={store.removeFromCart}
          onCheckout={() => {
            const id = store.placeOrder(store.cart, true);
            setCartOpen(false);
            navigate(`/orders/${id}/slip`);
          }}
        />
      )}
    </div>
  );
}
