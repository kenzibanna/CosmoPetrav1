import type { UserRole } from "../context/AuthContext";

export type ViewType = "management" | "manager" | "warehouse" | "sales";

export function hasPermission(role: UserRole, view: ViewType): boolean {
  if (!role) return false;

  switch (role) {
    case "top-management":
      return true; // Top management can access all views
    case "manager":
      return view === "manager" || view === "warehouse" || view === "sales"; // Manager can access manager, warehouse, and sales
    case "warehouse":
      return view === "warehouse"; // Warehouse only has access to warehouse view
    case "sales":
      return view === "sales"; // Sales only has access to sales view
    default:
      return false;
  }
}

export function getDefaultView(role: UserRole): string {
  switch (role) {
    case "top-management":
      return "/dashboard/management";
    case "manager":
      return "/dashboard/manager";
    case "warehouse":
      return "/dashboard/warehouse";
    case "sales":
      return "/dashboard/sales";
    default:
      return "/";
  }
}

export function getAccessibleViews(role: UserRole): ViewType[] {
  switch (role) {
    case "top-management":
      return ["management", "manager", "warehouse", "sales"];
    case "manager":
      return ["manager", "warehouse", "sales"];
    case "warehouse":
      return ["warehouse"];
    case "sales":
      return ["sales"];
    default:
      return [];
  }
}
