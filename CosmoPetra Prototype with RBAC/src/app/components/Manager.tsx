import { useState } from "react";
import { inventoryData, type InventoryItem } from "../data/inventory";
import { type Order } from "../data/orders";
import { useOrders } from "../context/OrderContext";
import {
  Plus,
  Edit,
  Package,
  Save,
  X,
  AlertCircle,
  CheckCircle,
  ShoppingCart,
  CreditCard,
  TrendingUp,
  Clock,
  DollarSign,
  Truck,
  FileText,
} from "lucide-react";

export function Manager() {
  const { orders, paymentRequests, addPaymentRequest } = useOrders();
  const [activeTab, setActiveTab] = useState<"inventory" | "orders" | "payments">("inventory");
  const [inventory, setInventory] = useState(inventoryData);
  const [localOrders, setLocalOrders] = useState<Order[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<InventoryItem>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState<string | null>(null);
  const [newItemForm, setNewItemForm] = useState<Partial<InventoryItem>>({
    category: "Hand Tools",
    unit: "pcs",
  });
  const [newOrderForm, setNewOrderForm] = useState<Partial<Order>>({});
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    method: "Bank Transfer",
    notes: "",
  });
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingId(item.id);
    setEditForm(item);
  };

  const handleSaveEdit = () => {
    if (editingId) {
      setInventory(
        inventory.map((item) =>
          item.id === editingId ? { ...item, ...editForm } : item
        )
      );
      setEditingId(null);
      setEditForm({});
      showNotification("success", "Item updated successfully");
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleAddItem = () => {
    if (
      !newItemForm.name ||
      !newItemForm.sku ||
      !newItemForm.quantity ||
      !newItemForm.price
    ) {
      showNotification("error", "Please fill in all required fields");
      return;
    }

    const newItem: InventoryItem = {
      id: (inventory.length + 1).toString(),
      name: newItemForm.name!,
      sku: newItemForm.sku!,
      category: newItemForm.category || "Hand Tools",
      quantity: newItemForm.quantity || 0,
      minStock: newItemForm.minStock || 10,
      maxStock: newItemForm.maxStock || 100,
      unit: newItemForm.unit || "pcs",
      location: newItemForm.location || "A-01",
      lastRestocked: new Date().toISOString().split("T")[0],
      price: newItemForm.price || 0,
      supplier: newItemForm.supplier || "Unknown",
    };

    setInventory([...inventory, newItem]);
    setNewItemForm({ category: "Hand Tools", unit: "pcs" });
    setShowAddForm(false);
    showNotification("success", "New item added successfully");
  };

  const handleAdjustStock = (itemId: string, adjustment: number) => {
    setInventory(
      inventory.map((item) =>
        item.id === itemId
          ? {
              ...item,
              quantity: Math.max(0, item.quantity + adjustment),
              lastRestocked:
                adjustment > 0
                  ? new Date().toISOString().split("T")[0]
                  : item.lastRestocked,
            }
          : item
      )
    );
    showNotification(
      "success",
      `Stock ${adjustment > 0 ? "increased" : "decreased"} successfully`
    );
  };

  const handlePlaceOrder = () => {
    if (
      !newOrderForm.itemName ||
      !newOrderForm.supplier ||
      !newOrderForm.quantity ||
      !newOrderForm.unitPrice
    ) {
      showNotification("error", "Please fill in all required fields");
      return;
    }

    const totalAmount = (newOrderForm.quantity || 0) * (newOrderForm.unitPrice || 0);
    const orderDate = new Date().toISOString().split("T")[0];
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 10);

    const newOrder: Order = {
      id: `ORD-${String([...orders, ...localOrders].length + 1).padStart(3, "0")}`,
      itemName: newOrderForm.itemName!,
      sku: newOrderForm.sku || "TBD",
      supplier: newOrderForm.supplier!,
      quantity: newOrderForm.quantity || 0,
      unitPrice: newOrderForm.unitPrice || 0,
      totalAmount,
      orderDate,
      expectedDelivery: deliveryDate.toISOString().split("T")[0],
      status: "pending",
      paymentStatus: "unpaid",
      paidAmount: 0,
      notes: newOrderForm.notes,
    };

    setLocalOrders([...localOrders, newOrder]);
    setNewOrderForm({});
    setShowOrderForm(false);
    showNotification("success", "Order placed successfully");
  };

  const handleMakePayment = (orderId: string) => {
    const allOrders = [...orders, ...localOrders];
    const order = allOrders.find((o) => o.id === orderId);
    if (!order) return;

    if (paymentForm.amount <= 0 || paymentForm.amount > (order.totalAmount - order.paidAmount)) {
      showNotification("error", "Invalid payment amount");
      return;
    }

    // Create a payment request instead of directly processing payment
    addPaymentRequest({
      orderId: order.id,
      amount: paymentForm.amount,
      method: paymentForm.method,
      notes: paymentForm.notes,
      requestedBy: "Manager",
    });

    setShowPaymentModal(null);
    setPaymentForm({ amount: 0, method: "Bank Transfer", notes: "" });
    showNotification("success", "Payment request sent to Top Management for approval");
  };

  const needsReorder = inventory.filter(
    (item) => item.quantity < item.minStock
  );

  const allOrders = [...orders, ...localOrders];
  const pendingOrders = allOrders.filter((o) => o.status !== "delivered" && o.status !== "cancelled");
  const unpaidAmount = allOrders.reduce((sum, o) => sum + (o.totalAmount - o.paidAmount), 0);
  const pendingPaymentRequests = paymentRequests.filter(r => r.status === "pending");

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
            <AlertCircle className="h-5 w-5" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900">
          Inventory Management
        </h1>
        <p className="text-gray-600 mt-1">
          Manage stock levels, place orders, and track payments
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-8 border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab("inventory")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "inventory"
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5" />
              <span>Inventory</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "orders"
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-5 w-5" />
              <span>Orders ({pendingOrders.length} active)</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab("payments")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "payments"
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center space-x-2">
              <CreditCard className="h-5 w-5" />
              <span>Payments</span>
              {unpaidAmount > 0 && (
                <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">
                  {unpaidAmount.toLocaleString()} EGP
                </span>
              )}
            </div>
          </button>
        </nav>
      </div>

      {/* Inventory Tab */}
      {activeTab === "inventory" && (
        <>
          <div className="mb-8 flex justify-end">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              {showAddForm ? (
                <>
                  <X className="h-5 w-5 mr-2" />
                  Cancel
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5 mr-2" />
                  Add New Item
                </>
              )}
            </button>
          </div>

      {/* Add New Item Form */}
      {showAddForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Add New Inventory Item
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Item Name *
              </label>
              <input
                type="text"
                value={newItemForm.name || ""}
                onChange={(e) =>
                  setNewItemForm({ ...newItemForm, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Hammer - Claw 16oz"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                SKU *
              </label>
              <input
                type="text"
                value={newItemForm.sku || ""}
                onChange={(e) =>
                  setNewItemForm({ ...newItemForm, sku: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., HAND-HAM-001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={newItemForm.category}
                onChange={(e) =>
                  setNewItemForm({ ...newItemForm, category: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Hand Tools">Hand Tools</option>
                <option value="Power Tools">Power Tools</option>
                <option value="Fasteners">Fasteners</option>
                <option value="Safety">Safety</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Measuring Tools">Measuring Tools</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Initial Quantity *
              </label>
              <input
                type="number"
                value={newItemForm.quantity || ""}
                onChange={(e) =>
                  setNewItemForm({
                    ...newItemForm,
                    quantity: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price *
              </label>
              <input
                type="number"
                step="0.01"
                value={newItemForm.price || ""}
                onChange={(e) =>
                  setNewItemForm({
                    ...newItemForm,
                    price: parseFloat(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={newItemForm.location || ""}
                onChange={(e) =>
                  setNewItemForm({ ...newItemForm, location: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., A-01"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Stock
              </label>
              <input
                type="number"
                value={newItemForm.minStock || ""}
                onChange={(e) =>
                  setNewItemForm({
                    ...newItemForm,
                    minStock: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Stock
              </label>
              <input
                type="number"
                value={newItemForm.maxStock || ""}
                onChange={(e) =>
                  setNewItemForm({
                    ...newItemForm,
                    maxStock: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Supplier
              </label>
              <input
                type="text"
                value={newItemForm.supplier || ""}
                onChange={(e) =>
                  setNewItemForm({ ...newItemForm, supplier: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Supplier name"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleAddItem}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Save className="h-5 w-5 mr-2" />
              Add Item
            </button>
          </div>
        </div>
      )}

      {/* Reorder Alerts */}
      {needsReorder.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-3" />
            <div>
              <h3 className="text-sm font-semibold text-yellow-800">
                Reorder Alerts
              </h3>
              <p className="text-sm text-yellow-700 mt-1">
                {needsReorder.length} item(s) below minimum stock level and
                need reordering
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Item
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Supplier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {inventory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  {editingId === item.id ? (
                    <>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editForm.name || ""}
                          onChange={(e) =>
                            setEditForm({ ...editForm, name: e.target.value })
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <input
                          type="text"
                          value={editForm.sku || ""}
                          onChange={(e) =>
                            setEditForm({ ...editForm, sku: e.target.value })
                          }
                          className="w-full px-2 py-1 mt-1 border border-gray-300 rounded text-xs"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="number"
                          value={editForm.quantity || 0}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              quantity: parseInt(e.target.value),
                            })
                          }
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="number"
                          step="0.01"
                          value={editForm.price || 0}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              price: parseFloat(e.target.value),
                            })
                          }
                          className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editForm.supplier || ""}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              supplier: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={handleSaveEdit}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                          >
                            <Save className="h-5 w-5" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <Package className="h-5 w-5 text-gray-400 mr-3" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-500">{item.sku}</p>
                            <p className="text-xs text-gray-400">
                              {item.category} • {item.location}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {item.quantity} {item.unit}
                          </p>
                          <p className="text-xs text-gray-500">
                            Min: {item.minStock} / Max: {item.maxStock}
                          </p>
                          {item.quantity < item.minStock && (
                            <span className="inline-flex mt-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              Low Stock
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {item.price.toFixed(2)} EGP
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {item.supplier}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="Edit"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                          <div className="flex border border-gray-300 rounded overflow-hidden">
                            <button
                              onClick={() => handleAdjustStock(item.id, -10)}
                              className="px-2 py-1 text-xs bg-gray-50 hover:bg-gray-100 text-gray-700"
                            >
                              -10
                            </button>
                            <button
                              onClick={() => handleAdjustStock(item.id, 10)}
                              className="px-2 py-1 text-xs bg-gray-50 hover:bg-gray-100 text-gray-700 border-l border-gray-300"
                            >
                              +10
                            </button>
                          </div>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <>
          <div className="mb-8 flex justify-between items-center">
            <div className="grid grid-cols-3 gap-4 flex-1 mr-6">
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Active Orders</p>
                    <p className="text-2xl font-semibold text-gray-900 mt-1">
                      {pendingOrders.length}
                    </p>
                  </div>
                  <Truck className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Ordered</p>
                    <p className="text-2xl font-semibold text-gray-900 mt-1">
                      {allOrders.reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()} EGP
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Pending Payment</p>
                    <p className="text-2xl font-semibold text-gray-900 mt-1">
                      {unpaidAmount.toLocaleString()} EGP
                    </p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-red-600" />
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowOrderForm(!showOrderForm)}
              className="inline-flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              {showOrderForm ? (
                <>
                  <X className="h-5 w-5 mr-2" />
                  Cancel
                </>
              ) : (
                <>
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Place New Order
                </>
              )}
            </button>
          </div>

          {/* New Order Form */}
          {showOrderForm && (
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Place New Order
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    value={newOrderForm.itemName || ""}
                    onChange={(e) =>
                      setNewOrderForm({ ...newOrderForm, itemName: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="e.g., Safety Helmet - Hard Hat"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={newOrderForm.sku || ""}
                    onChange={(e) =>
                      setNewOrderForm({ ...newOrderForm, sku: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="e.g., SAFE-HLM-002"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Supplier *
                  </label>
                  <input
                    type="text"
                    value={newOrderForm.supplier || ""}
                    onChange={(e) =>
                      setNewOrderForm({ ...newOrderForm, supplier: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="e.g., SafetyFirst Co."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    value={newOrderForm.quantity || ""}
                    onChange={(e) =>
                      setNewOrderForm({
                        ...newOrderForm,
                        quantity: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit Price (EGP) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={newOrderForm.unitPrice || ""}
                    onChange={(e) =>
                      setNewOrderForm({
                        ...newOrderForm,
                        unitPrice: parseFloat(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Amount
                  </label>
                  <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700 font-semibold">
                    {((newOrderForm.quantity || 0) * (newOrderForm.unitPrice || 0)).toLocaleString()} EGP
                  </div>
                </div>
                <div className="md:col-span-2 lg:col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    value={newOrderForm.notes || ""}
                    onChange={(e) =>
                      setNewOrderForm({ ...newOrderForm, notes: e.target.value })
                    }
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Additional order notes..."
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handlePlaceOrder}
                  className="inline-flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Place Order
                </button>
              </div>
            </div>
          )}

          {/* Orders List */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Order ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Item & Supplier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Payment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Expected Delivery
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {allOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FileText className="h-5 w-5 text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-900">
                            {order.id}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {order.itemName}
                          </p>
                          <p className="text-xs text-gray-500">{order.supplier}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {order.quantity.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {order.totalAmount.toLocaleString()} EGP
                          </p>
                          <p className="text-xs text-gray-500">
                            @ {order.unitPrice.toLocaleString()} EGP/unit
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            order.status === "delivered"
                              ? "bg-green-100 text-green-800"
                              : order.status === "shipped"
                              ? "bg-blue-100 text-blue-800"
                              : order.status === "processing"
                              ? "bg-yellow-100 text-yellow-800"
                              : order.status === "cancelled"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <span
                            className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              order.paymentStatus === "paid"
                                ? "bg-green-100 text-green-800"
                                : order.paymentStatus === "partial"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {order.paymentStatus}
                          </span>
                          <p className="text-xs text-gray-500 mt-1">
                            {order.paidAmount.toLocaleString()} / {order.totalAmount.toLocaleString()} EGP
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(order.expectedDelivery).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {order.paymentStatus !== "paid" && (
                          <button
                            onClick={() => {
                              setShowPaymentModal(order.id);
                              setPaymentForm({
                                amount: order.totalAmount - order.paidAmount,
                                method: "Bank Transfer",
                                notes: "",
                              });
                            }}
                            className="text-orange-600 hover:text-orange-900 text-sm font-medium"
                          >
                            Make Payment
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Payments Tab */}
      {activeTab === "payments" && (
        <div className="space-y-6">
          {/* Payment Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Ordered</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    {allOrders.reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()} EGP
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Paid</p>
                  <p className="text-2xl font-semibold text-green-600 mt-1">
                    {allOrders.reduce((sum, o) => sum + o.paidAmount, 0).toLocaleString()} EGP
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Outstanding</p>
                  <p className="text-2xl font-semibold text-red-600 mt-1">
                    {unpaidAmount.toLocaleString()} EGP
                  </p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Unpaid Orders</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    {allOrders.filter(o => o.paymentStatus !== "paid").length}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
            </div>
          </div>

          {/* Payment Requests Status */}
          {pendingPaymentRequests.length > 0 && (
            <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
              <div className="px-6 py-4 border-b border-gray-200 bg-orange-50">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Pending Payment Requests</h3>
                  <span className="bg-orange-100 text-orange-800 text-xs px-3 py-1 rounded-full font-semibold">
                    {pendingPaymentRequests.length} Awaiting Approval
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Request ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Order ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Method
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Requested Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pendingPaymentRequests.map((request) => (
                      <tr key={request.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {request.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {request.orderId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          {request.amount.toLocaleString()} EGP
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {request.method}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(request.requestedDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                            <Clock className="h-3 w-3 mr-1 inline" />
                            Pending Approval
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payment History */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Payment History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Order ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Item
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Paid Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Remaining
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Payment Method
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Payment Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {allOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {order.id}
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm text-gray-900">{order.itemName}</p>
                          <p className="text-xs text-gray-500">{order.supplier}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {order.totalAmount.toLocaleString()} EGP
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-semibold">
                        {order.paidAmount.toLocaleString()} EGP
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-semibold">
                        {(order.totalAmount - order.paidAmount).toLocaleString()} EGP
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {order.paymentMethod || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {order.paymentDate ? new Date(order.paymentDate).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            order.paymentStatus === "paid"
                              ? "bg-green-100 text-green-800"
                              : order.paymentStatus === "partial"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Make Payment</h3>
              <button
                onClick={() => setShowPaymentModal(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {(() => {
              const order = allOrders.find((o) => o.id === showPaymentModal);
              if (!order) return null;

              return (
                <>
                  <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Order: {order.id}</p>
                    <p className="text-sm font-medium text-gray-900">{order.itemName}</p>
                    <div className="mt-2 flex justify-between text-sm">
                      <span className="text-gray-600">Total:</span>
                      <span className="font-semibold">{order.totalAmount.toLocaleString()} EGP</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Paid:</span>
                      <span className="text-green-600 font-semibold">{order.paidAmount.toLocaleString()} EGP</span>
                    </div>
                    <div className="flex justify-between text-sm border-t border-gray-200 mt-2 pt-2">
                      <span className="text-gray-600">Remaining:</span>
                      <span className="text-red-600 font-semibold">
                        {(order.totalAmount - order.paidAmount).toLocaleString()} EGP
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Payment Amount (EGP) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={paymentForm.amount}
                        onChange={(e) =>
                          setPaymentForm({
                            ...paymentForm,
                            amount: parseFloat(e.target.value) || 0,
                          })
                        }
                        max={order.totalAmount - order.paidAmount}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Payment Method
                      </label>
                      <select
                        value={paymentForm.method}
                        onChange={(e) =>
                          setPaymentForm({ ...paymentForm, method: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      >
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Cash">Cash</option>
                        <option value="Check">Check</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Notes
                      </label>
                      <textarea
                        value={paymentForm.notes}
                        onChange={(e) =>
                          setPaymentForm({ ...paymentForm, notes: e.target.value })
                        }
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Payment reference or notes..."
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex space-x-3">
                    <button
                      onClick={() => setShowPaymentModal(null)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleMakePayment(order.id)}
                      className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                    >
                      Confirm Payment
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
