import { createBrowserRouter, redirect } from "react-router";
import { Root } from "./components/Root";
import { ManagementRoute } from "./components/ManagementRoute";
import { ManagerRoute } from "./components/ManagerRoute";
import { WarehouseRoute } from "./components/WarehouseRoute";
import { SalesRoute } from "./components/SalesRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    loader: async () => redirect("/dashboard/management"),
  },
  {
    path: "/dashboard",
    Component: Root,
    children: [
      {
        index: true,
        loader: async () => redirect("/dashboard/management"),
      },
      {
        path: "management",
        Component: ManagementRoute,
      },
      {
        path: "manager",
        Component: ManagerRoute,
      },
      {
        path: "warehouse",
        Component: WarehouseRoute,
      },
      {
        path: "sales",
        Component: SalesRoute,
      },
    ],
  },
  {
    path: "*",
    loader: async () => redirect("/dashboard/management"),
  },
]);
