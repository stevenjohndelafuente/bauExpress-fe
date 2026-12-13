import { createBrowserRouter, redirect } from "react-router";
import RootLayout from "../layouts/RootLayout";
import StudentLayout from "../layouts/StudentLayout";
import AccountLayout from "../layouts/AccountLayout";
import AdminLayout from "../layouts/AdminLayout";
import LandingPage from "../pages/public/LandingPage";
import { LoginPage, SignupPage } from "../pages/public/AuthPages";
import NotFoundPage from "../pages/public/NotFoundPage";
import ShopPage from "../pages/student/ShopPage";
import ItemPage from "../pages/student/ItemPage";
import OrderSlipPage from "../pages/student/OrderSlipPage";
import MyOrdersPage from "../pages/student/MyOrdersPage";
import ProfilePage from "../pages/student/ProfilePage";
import AdminLoginPage from "../pages/admin/AdminLoginPage";
import DashboardPage from "../pages/admin/DashboardPage";
import OrdersPage from "../pages/admin/OrdersPage";
import ClaimCounterPage from "../pages/admin/ClaimCounterPage";
import InventoryPage from "../pages/admin/InventoryPage";

/**
 * URL map
 *  Public   /  /signup  /login
 *  Student  /shop  /shop/:productId  /orders/:orderId/slip
 *           /account/orders (?tab=ongoing|completed|cancelled, ?upload=<orderId>)
 *           /account/profile
 *  Admin    /admin/login  /admin  /admin/orders (?status=…)  /admin/claim  /admin/inventory
 *           any admin page + ?order=<orderId> opens the order panel
 */
export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: LandingPage },
      { path: "signup", Component: SignupPage },
      { path: "login", Component: LoginPage },

      {
        Component: StudentLayout,
        children: [
          { path: "shop", Component: ShopPage },
          { path: "shop/:productId", Component: ItemPage },
          { path: "orders/:orderId/slip", Component: OrderSlipPage },
          {
            path: "account",
            Component: AccountLayout,
            children: [
              { index: true, loader: () => redirect("/account/orders") },
              { path: "orders", Component: MyOrdersPage },
              { path: "profile", Component: ProfilePage },
            ],
          },
        ],
      },

      { path: "admin/login", Component: AdminLoginPage },
      {
        path: "admin",
        Component: AdminLayout,
        children: [
          { index: true, Component: DashboardPage },
          { path: "orders", Component: OrdersPage },
          { path: "claim", Component: ClaimCounterPage },
          { path: "inventory", Component: InventoryPage },
        ],
      },

      { path: "*", Component: NotFoundPage },
    ],
  },
]);
