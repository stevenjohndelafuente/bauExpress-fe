import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { useStore } from "../app/store";
import { Toast } from "../components/ui";

export default function RootLayout() {
  const { pathname } = useLocation();
  const { toast } = useStore();

  // Start every new page at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Outlet />
      <Toast message={toast} />
    </>
  );
}
