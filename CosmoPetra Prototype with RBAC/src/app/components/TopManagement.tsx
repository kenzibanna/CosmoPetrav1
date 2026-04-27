import { useState } from "react";
import { inventoryData, transactionData } from "../data/inventory";
import { useOrders } from "../context/OrderContext";
import {
  TrendingUp,
  TrendingDown,
  Package,
  AlertTriangle,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

export function TopManagement() {
  const { orders, paymentRequests, approvePaymentRequest, rejectPaymentRequest } = useOrders();
  const [inventory] = useState(inventoryData);
  const [transactions] = useState(transactionData);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // Calculate metrics
  const totalValue = inventory.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );
  const lowStockItems = inventory.filter(
    (item) => item.quantity < item.minStock
  );
  const totalItems = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const avgStockLevel =
    inventory.reduce(
      (sum, item) => sum + (item.quantity / item.maxStock) * 100,
      0
    ) / inventory.length;

  // Category breakdown
  const categoryData = Object.entries(
    inventory.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.quantity;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value], index) => ({
    name,
    value,
    id: `category-${name.replace(/\s+/g, '-').toLowerCase()}-${index}`
  }));

  // Stock level by category
  const stockByCategory = Object.entries(
    inventory.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = { category: item.category, stock: 0, value: 0 };
      }
      acc[item.category].stock += item.quantity;
      acc[item.category].value += item.quantity * item.price;
      return acc;
    }, {} as Record<string, { category: string; stock: number; value: number }>)
  ).map(([category, data], index) => ({
    ...data,
    id: `stock-${category.replace(/\s+/g, '-').toLowerCase()}-${index}`
  }));

  // Transaction trends (last 12 months mock data)
  const trendData = [
    { id: "month-1", date: "Apr 2025", incoming: 450, outgoing: 230 },
    { id: "month-2", date: "May 2025", incoming: 520, outgoing: 380 },
    { id: "month-3", date: "Jun 2025", incoming: 670, outgoing: 450 },
    { id: "month-4", date: "Jul 2025", incoming: 580, outgoing: 390 },
    { id: "month-5", date: "Aug 2025", incoming: 755, outgoing: 520 },
    { id: "month-6", date: "Sep 2025", incoming: 610, outgoing: 480 },
    { id: "month-7", date: "Oct 2025", incoming: 880, outgoing: 650 },
    { id: "month-8", date: "Nov 2025", incoming: 720, outgoing: 570 },
    { id: "month-9", date: "Dec 2025", incoming: 690, outgoing: 610 },
    { id: "month-10", date: "Jan 2026", incoming: 820, outgoing: 720 },
    { id: "month-11", date: "Feb 2026", incoming: 910, outgoing: 780 },
    { id: "month-12", date: "Mar 2026", incoming: 1050, outgoing: 850 },
  ];

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-20 right-4 z-50 p-4 rounded-lg shadow-lg flex items-center space-x-2 ${
            notification.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle className="h-5 w-5" />
          ) : (
            <AlertTriangle className="h-5 w-5" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900">
          Executive Dashboard
        </h1>
        <p className="text-gray-600 mt-1">
          Comprehensive overview of inventory performance
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Inventory Value</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {totalValue.toLocaleString()} EGP
              </p>
            </div>
            <div className="bg-blue-100 rounded-full p-3">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
            <span className="text-green-600">8.2%</span>
            <span className="text-gray-600 ml-1">vs last month</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Items</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {totalItems.toLocaleString()}
              </p>
            </div>
            <div className="bg-green-100 rounded-full p-3">
              <Package className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
            <span className="text-green-600">3.1%</span>
            <span className="text-gray-600 ml-1">vs last month</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {lowStockItems.length}
              </p>
            </div>
            <div className="bg-red-100 rounded-full p-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
            <span className="text-red-600">Needs attention</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Stock Level</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {avgStockLevel.toFixed(1)}%
              </p>
            </div>
            <div className="bg-yellow-100 rounded-full p-3">
              <Package className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
            <span className="text-green-600">Healthy</span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Stock Value by Category
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stockByCategory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#3b82f6" name="Value (EGP)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Items by Category
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell
                    key={entry.id}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Transaction Trends (Last 12 Months)
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="incoming"
              stroke="#10b981"
              name="Incoming"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="outgoing"
              stroke="#ef4444"
              name="Outgoing"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Payment Approval Requests */}
      {paymentRequests.filter(r => r.status === "pending").length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center mb-4">
            <CreditCard className="h-5 w-5 text-orange-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">
              Pending Payment Approvals
            </h2>
            <span className="ml-3 bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full font-semibold">
              {paymentRequests.filter(r => r.status === "pending").length} Pending
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Request ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Order Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Payment Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Requested Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paymentRequests
                  .filter(r => r.status === "pending")
                  .map((request) => {
                    const order = orders.find(o => o.id === request.orderId);
                    return (
                      <tr key={request.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {request.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {request.orderId}
                        </td>
                        <td className="px-6 py-4">
                          {order && (
                            <div>
                              <p className="text-sm font-medium text-gray-900">{order.itemName}</p>
                              <p className="text-xs text-gray-500">{order.supplier}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                Total: {order.totalAmount.toLocaleString()} EGP |
                                Paid: {order.paidAmount.toLocaleString()} EGP
                              </p>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="text-sm font-semibold text-gray-900">
                            {request.amount.toLocaleString()} EGP
                          </p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {request.method}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(request.requestedDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                approvePaymentRequest(request.id, "Top Management");
                                showNotification("success", "Payment request approved");
                              }}
                              className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                const reason = prompt("Enter rejection reason:");
                                if (reason) {
                                  rejectPaymentRequest(request.id, reason);
                                  showNotification("error", "Payment request rejected");
                                }
                              }}
                              className="inline-flex items-center px-3 py-1.5 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition-colors"
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          {paymentRequests.filter(r => r.notes).length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-800 font-medium">Notes:</p>
              {paymentRequests
                .filter(r => r.status === "pending" && r.notes)
                .map((request) => (
                  <p key={request.id} className="text-xs text-blue-700 mt-1">
                    {request.id}: {request.notes}
                  </p>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">
              Low Stock Alerts
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Item
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    SKU
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Current
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Min Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {lowStockItems.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {item.sku}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {item.minStock} {item.unit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                        Critical
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
