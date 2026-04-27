import { Outlet, NavLink, useNavigate, useLocation } from "react-router";
import { useAuth, type UserRole } from "../context/AuthContext";
import { getAccessibleViews } from "../utils/permissions";
import {
  BarChart3,
  Package,
  AlertTriangle,
  TrendingUp,
  Clock,
  Search,
  Plus,
  Edit,
  HardHat,
  Menu,
  X,
  ShoppingBag,
  Crown,
  Warehouse,
  ClipboardList,
  Home,
  Settings,
  Users,
} from "lucide-react";
import { useState } from "react";

const VIEW_CONFIG: {
  role: UserRole;
  label: string;
  icon: typeof Crown;
  color: string;
  bgColor: string;
  path: string;
}[] = [
  {
    role: "top-management",
    label: "Executive",
    icon: Crown,
    color: "text-amber-600",
    bgColor: "bg-amber-500",
    path: "/dashboard/management",
  },
  {
    role: "manager",
    label: "Manager",
    icon: ClipboardList,
    color: "text-slate-600",
    bgColor: "bg-slate-600",
    path: "/dashboard/manager",
  },
  {
    role: "warehouse",
    label: "Warehouse",
    icon: Warehouse,
    color: "text-blue-600",
    bgColor: "bg-blue-500",
    path: "/dashboard/warehouse",
  },
  {
    role: "sales",
    label: "Sales",
    icon: ShoppingBag,
    color: "text-green-600",
    bgColor: "bg-green-500",
    path: "/dashboard/sales",
  },
];

export function Root() {
  const { role, setActiveRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleViewChange = (newRole: UserRole, path: string) => {
    setActiveRole(newRole);
    navigate(path);
  };

  const getAllNavigationSections = () => {
    const allSections = [];
    const accessibleViews = getAccessibleViews(role);

    // Top Management section (only shown if user has access to management view)
    if (accessibleViews.includes("management")) {
      allSections.push({
        title: "EXECUTIVE",
        color: "from-amber-500 to-orange-600",
        items: [
          { name: "Dashboard", path: "/dashboard/management", icon: BarChart3 },
          { name: "Analytics", path: "/dashboard/management", icon: TrendingUp, hash: "#analytics" },
          { name: "Low Stock Alerts", path: "/dashboard/management", icon: AlertTriangle, hash: "#alerts" },
          { name: "Payment Approvals", path: "/dashboard/management", icon: Users, hash: "#approvals" },
        ],
      });
    }

    // Manager section (only shown if user has access to manager view)
    if (accessibleViews.includes("manager")) {
      allSections.push({
        title: "MANAGEMENT",
        color: "from-slate-600 to-slate-800",
        items: [
          { name: "Inventory Control", path: "/dashboard/manager", icon: Package },
          { name: "Add Items", path: "/dashboard/manager", icon: Plus, hash: "#add" },
          { name: "Edit Items", path: "/dashboard/manager", icon: Edit, hash: "#edit" },
          { name: "Place Orders", path: "/dashboard/manager", icon: ShoppingBag, hash: "#orders" },
        ],
      });
    }

    // Warehouse section (only shown if user has access to warehouse view)
    if (accessibleViews.includes("warehouse")) {
      allSections.push({
        title: "OPERATIONS",
        color: "from-blue-500 to-cyan-600",
        items: [
          { name: "Warehouse View", path: "/dashboard/warehouse", icon: Package },
          { name: "Recent Transactions", path: "/dashboard/warehouse", icon: Clock, hash: "#transactions" },
          { name: "Search & Filter", path: "/dashboard/warehouse", icon: Search, hash: "#search" },
          { name: "Stock Adjustments", path: "/dashboard/warehouse", icon: Edit, hash: "#adjust" },
        ],
      });
    }

    // Sales section (only shown if user has access to sales view)
    if (accessibleViews.includes("sales")) {
      allSections.push({
        title: "SALES",
        color: "from-green-500 to-emerald-600",
        items: [
          { name: "Sales Records", path: "/dashboard/sales", icon: ShoppingBag },
          { name: "New Sale", path: "/dashboard/sales", icon: Plus, hash: "#new" },
          { name: "Analytics", path: "/dashboard/sales", icon: TrendingUp, hash: "#analytics" },
          { name: "Reports", path: "/dashboard/sales", icon: BarChart3, hash: "#reports" },
        ],
      });
    }

    return allSections;
  };

  const getRoleTitle = () => {
    switch (role) {
      case "top-management":
        return { title: "TOP MANAGEMENT", subtitle: "Executive Dashboard", color: "from-amber-500 to-orange-600" };
      case "manager":
        return { title: "MANAGER", subtitle: "Inventory Control", color: "from-slate-600 to-slate-800" };
      case "warehouse":
        return { title: "WAREHOUSE", subtitle: "Operations Center", color: "from-blue-500 to-cyan-600" };
      case "sales":
        return { title: "SALES", subtitle: "Revenue Tracking", color: "from-green-500 to-emerald-600" };
      default:
        return { title: "TOP MANAGEMENT", subtitle: "Executive Dashboard", color: "from-amber-500 to-orange-600" };
    }
  };

  const navigationSections = getAllNavigationSections();
  const roleTitle = getRoleTitle();

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-72" : "w-20"
        } bg-gradient-to-b from-slate-900 to-slate-800 text-white transition-all duration-300 flex flex-col relative`}
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10">
          {sidebarOpen ? (
            <div>
              <div className="flex items-center space-x-3 mb-3">
                <div className={`bg-gradient-to-br ${roleTitle.color} p-2.5 rounded-lg`}>
                  <HardHat className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h1
                    className="text-xl tracking-wide"
                    style={{
                      fontFamily: "'Teko', sans-serif",
                      fontWeight: 600,
                      letterSpacing: "0.05em",
                    }}
                  >
                    {roleTitle.title}
                  </h1>
                  <p className="text-xs text-slate-400">{roleTitle.subtitle}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <HardHat className="h-8 w-8 text-orange-500" />
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navigationSections.map((section) => {
            return (
              <div key={section.title} className="mb-4">
                {sidebarOpen && (
                  <p className="text-xs font-bold text-slate-400 px-4 mb-2 tracking-wider">
                    {section.title}
                  </p>
                )}
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                          isActive
                            ? `bg-gradient-to-r ${section.color} shadow-lg`
                            : "hover:bg-white/5"
                        }`
                      }
                      title={!sidebarOpen ? item.name : undefined}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      {sidebarOpen && (
                        <span className="font-medium">{item.name}</span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* View Switcher in Sidebar Footer */}
        <div className="p-4 border-t border-white/10">
          {sidebarOpen && (
            <p className="text-xs font-bold text-slate-400 px-2 mb-3 tracking-wider">
              SWITCH VIEW
            </p>
          )}
          <div className={`${sidebarOpen ? "grid grid-cols-2 gap-2" : "flex flex-col gap-2"}`}>
            {VIEW_CONFIG.map((view) => {
              const Icon = view.icon;
              const isActive = role === view.role;
              const hasAccess = getAccessibleViews(role).includes(view.role as any);
              
              if (!hasAccess) return null;
              
              return (
                <button
                  key={view.role}
                  onClick={() => handleViewChange(view.role, view.path)}
                  className={`flex items-center ${sidebarOpen ? "justify-center" : "justify-center"} gap-2 px-3 py-2.5 rounded-lg transition-all ${
                    isActive
                      ? `${view.bgColor} text-white shadow-lg`
                      : "bg-white/5 hover:bg-white/10 text-slate-300"
                  }`}
                  title={view.label}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  {sidebarOpen && (
                    <span className="text-xs font-medium">{view.label}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-24 bg-slate-900 border-2 border-slate-700 rounded-full p-1.5 hover:bg-slate-800 transition-colors"
        >
          {sidebarOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Top Bar */}
        <div className="bg-white border-b border-slate-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2
                className="text-2xl text-slate-900"
                style={{ fontFamily: "'Teko', sans-serif", fontWeight: 600 }}
              >
                INVENTORY SYSTEM
              </h2>
              <p className="text-sm text-slate-600">Construction Tools Management</p>
            </div>
            <div className="flex items-center gap-2">
              {VIEW_CONFIG.map((view) => {
                const Icon = view.icon;
                const isActive = role === view.role;
                const hasAccess = getAccessibleViews(role).includes(view.role as any);
                
                if (!hasAccess) return null;
                
                return (
                  <button
                    key={view.role}
                    onClick={() => handleViewChange(view.role, view.path)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-medium text-sm ${
                      isActive
                        ? `${view.bgColor} text-white shadow-md`
                        : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{view.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  );
}
