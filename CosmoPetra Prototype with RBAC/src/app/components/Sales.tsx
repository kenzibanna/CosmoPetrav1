import { useState } from "react";
import { inventoryData } from "../data/inventory";
import { salesData, type SaleRecord, type SaleItem } from "../data/sales";
import {
  Plus,
  DollarSign,
  Users,
  TrendingUp,
  ShoppingBag,
  X,
  Trash2,
  CheckCircle,
  AlertCircle,
  FileText,
} from "lucide-react";

export function Sales() {
  const [sales, setSales] = useState(salesData);
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"sales" | "analytics">("sales");
  const [newSale, setNewSale] = useState<Partial<SaleRecord>>({
    items: [],
    paymentMethod: "Cash",
    paymentStatus: "unpaid",
    paidAmount: 0,
  });
  const [currentItem, setCurrentItem] = useState<Partial<SaleItem>>({});
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const addItemToSale = () => {
    if (!currentItem.itemId || !currentItem.quantity || !currentItem.unitPrice) {
      showNotification("error", "Please fill in all item details");
      return;
    }

    const item = inventoryData.find((i) => i.id === currentItem.itemId);
    if (!item) return;

    const saleItem: SaleItem = {
      itemId: currentItem.itemId,
      itemName: item.name,
      sku: item.sku,
      quantity: currentItem.quantity!,
      unitPrice: currentItem.unitPrice!,
      totalPrice: currentItem.quantity! * currentItem.unitPrice!,
    };

    setNewSale({
      ...newSale,
      items: [...(newSale.items || []), saleItem],
    });
    setCurrentItem({});
  };

  const removeItemFromSale = (index: number) => {
    const updatedItems = newSale.items?.filter((_, i) => i !== index) || [];
    setNewSale({ ...newSale, items: updatedItems });
  };

  const calculateTotal = () => {
    return newSale.items?.reduce((sum, item) => sum + item.totalPrice, 0) || 0;
  };

  const handleSubmitSale = () => {
    if (!newSale.customerName || !newSale.items || newSale.items.length === 0) {
      showNotification("error", "Please add customer name and at least one item");
      return;
    }

    const totalAmount = calculateTotal();
    const paidAmount = newSale.paidAmount || 0;

    const sale: SaleRecord = {
      id: `SAL-${String(sales.length + 1).padStart(3, "0")}`,
      customerName: newSale.customerName!,
      customerPhone: newSale.customerPhone,
      customerEmail: newSale.customerEmail,
      items: newSale.items,
      totalAmount,
      paymentMethod: newSale.paymentMethod || "Cash",
      paymentStatus:
        paidAmount >= totalAmount ? "paid" : paidAmount > 0 ? "partial" : "unpaid",
      paidAmount,
      saleDate: new Date().toISOString().split("T")[0],
      salesPerson: "Current User",
      notes: newSale.notes,
    };

    setSales([...sales, sale]);
    setNewSale({
      items: [],
      paymentMethod: "Cash",
      paymentStatus: "unpaid",
      paidAmount: 0,
    });
    setShowAddForm(false);
    showNotification("success", "Sale recorded successfully");
  };

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.paidAmount, 0);
  const totalSales = sales.length;
  const pendingSales = sales.filter((s) => s.paymentStatus !== "paid").length;
  const todaySales = sales.filter(
    (s) => s.saleDate === new Date().toISOString().split("T")[0]
  ).length;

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
        <h1 className="text-3xl font-semibold text-gray-900">Sales Management</h1>
        <p className="text-gray-600 mt-1">
          Record sales transactions and track revenue
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-8 border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab("sales")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "sales"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center space-x-2">
              <ShoppingBag className="h-5 w-5" />
              <span>Sales Records</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "analytics"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Analytics</span>
            </div>
          </button>
        </nav>
      </div>

      {/* Sales Tab */}
      {activeTab === "sales" && (
        <>
          <div className="mb-8 flex justify-end">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {showAddForm ? (
                <>
                  <X className="h-5 w-5 mr-2" />
                  Cancel
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5 mr-2" />
                  New Sale
                </>
              )}
            </button>
          </div>

          {/* Add Sale Form */}
          {showAddForm && (
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Record New Sale
              </h2>

              {/* Customer Information */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase">
                  Customer Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      value={newSale.customerName || ""}
                      onChange={(e) =>
                        setNewSale({ ...newSale, customerName: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Ahmed Construction Co."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={newSale.customerPhone || ""}
                      onChange={(e) =>
                        setNewSale({ ...newSale, customerPhone: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+20 10 1234 5678"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={newSale.customerEmail || ""}
                      onChange={(e) =>
                        setNewSale({ ...newSale, customerEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="customer@example.com"
                    />
                  </div>
                </div>
              </div>

              {/* Add Items */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase">
                  Add Items
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Item
                    </label>
                    <select
                      value={currentItem.itemId || ""}
                      onChange={(e) => {
                        const item = inventoryData.find((i) => i.id === e.target.value);
                        setCurrentItem({
                          ...currentItem,
                          itemId: e.target.value,
                          unitPrice: item?.price,
                        });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select item</option>
                      {inventoryData.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.quantity} available)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      value={currentItem.quantity || ""}
                      onChange={(e) =>
                        setCurrentItem({
                          ...currentItem,
                          quantity: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit Price (EGP)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={currentItem.unitPrice || ""}
                      onChange={(e) =>
                        setCurrentItem({
                          ...currentItem,
                          unitPrice: parseFloat(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0.00"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={addItemToSale}
                      className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Add Item
                    </button>
                  </div>
                </div>

                {/* Items List */}
                {newSale.items && newSale.items.length > 0 && (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            Item
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            Quantity
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            Unit Price
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            Total
                          </th>
                          <th className="px-4 py-2"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {newSale.items.map((item, index) => (
                          <tr key={index}>
                            <td className="px-4 py-2 text-sm text-gray-900">
                              {item.itemName}
                            </td>
                            <td className="px-4 py-2 text-sm text-gray-900">
                              {item.quantity}
                            </td>
                            <td className="px-4 py-2 text-sm text-gray-900">
                              {item.unitPrice.toLocaleString()} EGP
                            </td>
                            <td className="px-4 py-2 text-sm font-semibold text-gray-900">
                              {item.totalPrice.toLocaleString()} EGP
                            </td>
                            <td className="px-4 py-2">
                              <button
                                onClick={() => removeItemFromSale(index)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-gray-50">
                          <td
                            colSpan={3}
                            className="px-4 py-2 text-sm font-semibold text-gray-900 text-right"
                          >
                            Total Amount:
                          </td>
                          <td
                            colSpan={2}
                            className="px-4 py-2 text-lg font-bold text-gray-900"
                          >
                            {calculateTotal().toLocaleString()} EGP
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Payment Information */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase">
                  Payment Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Payment Method
                    </label>
                    <select
                      value={newSale.paymentMethod}
                      onChange={(e) =>
                        setNewSale({
                          ...newSale,
                          paymentMethod: e.target.value as any,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Cash">Cash</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Check">Check</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Amount Paid (EGP)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newSale.paidAmount || ""}
                      onChange={(e) =>
                        setNewSale({
                          ...newSale,
                          paidAmount: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0.00"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes
                    </label>
                    <textarea
                      value={newSale.notes || ""}
                      onChange={(e) =>
                        setNewSale({ ...newSale, notes: e.target.value })
                      }
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Additional sale notes..."
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSubmitSale}
                  className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Record Sale
                </button>
              </div>
            </div>
          )}

          {/* Sales List */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Sale ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Items
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Paid Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Payment Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FileText className="h-5 w-5 text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-900">
                            {sale.id}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {sale.customerName}
                          </p>
                          {sale.customerPhone && (
                            <p className="text-xs text-gray-500">
                              {sale.customerPhone}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {sale.items.length} item(s)
                        </div>
                        <div className="text-xs text-gray-500">
                          {sale.items.map((item) => item.itemName).join(", ")}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {sale.totalAmount.toLocaleString()} EGP
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                        {sale.paidAmount.toLocaleString()} EGP
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            sale.paymentStatus === "paid"
                              ? "bg-green-100 text-green-800"
                              : sale.paymentStatus === "partial"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {sale.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(sale.saleDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Analytics Tab */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    {totalRevenue.toLocaleString()} EGP
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Sales</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    {totalSales}
                  </p>
                </div>
                <ShoppingBag className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Today's Sales</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    {todaySales}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Payments</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    {pendingSales}
                  </p>
                </div>
                <AlertCircle className="h-8 w-8 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Top Customers */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Customers
            </h2>
            <div className="space-y-3">
              {sales.slice(-5).reverse().map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {sale.customerName}
                      </p>
                      <p className="text-xs text-gray-600">
                        {sale.items.length} item(s) • {sale.id}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      {sale.totalAmount.toLocaleString()} EGP
                    </p>
                    <p className="text-xs text-gray-600">
                      {new Date(sale.saleDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
