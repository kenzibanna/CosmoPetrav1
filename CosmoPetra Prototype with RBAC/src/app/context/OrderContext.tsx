import { createContext, useContext, useState, ReactNode } from "react";
import { ordersData, type Order, type PaymentRequest } from "../data/orders";

interface OrderContextType {
  orders: Order[];
  paymentRequests: PaymentRequest[];
  addPaymentRequest: (request: Omit<PaymentRequest, "id" | "requestedDate" | "status">) => void;
  approvePaymentRequest: (requestId: string, approvedBy: string) => void;
  rejectPaymentRequest: (requestId: string, reason: string) => void;
  updateOrderPayment: (orderId: string, amount: number, method: string) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(ordersData);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);

  const addPaymentRequest = (request: Omit<PaymentRequest, "id" | "requestedDate" | "status">) => {
    const newRequest: PaymentRequest = {
      ...request,
      id: `PR-${String(paymentRequests.length + 1).padStart(4, "0")}`,
      requestedDate: new Date().toISOString().split("T")[0],
      status: "pending",
    };
    setPaymentRequests([...paymentRequests, newRequest]);
  };

  const approvePaymentRequest = (requestId: string, approvedBy: string) => {
    const request = paymentRequests.find((r) => r.id === requestId);
    if (!request) return;

    // Update payment request status
    setPaymentRequests(
      paymentRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: "approved" as const,
              approvedBy,
              approvedDate: new Date().toISOString().split("T")[0],
            }
          : r
      )
    );

    // Update order with payment
    updateOrderPayment(request.orderId, request.amount, request.method);
  };

  const rejectPaymentRequest = (requestId: string, reason: string) => {
    setPaymentRequests(
      paymentRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: "rejected" as const,
              rejectionReason: reason,
            }
          : r
      )
    );
  };

  const updateOrderPayment = (orderId: string, amount: number, method: string) => {
    setOrders(
      orders.map((o) => {
        if (o.id === orderId) {
          const newPaidAmount = o.paidAmount + amount;
          const newPaymentStatus =
            newPaidAmount >= o.totalAmount
              ? "paid"
              : newPaidAmount > 0
              ? "partial"
              : "unpaid";

          return {
            ...o,
            paidAmount: newPaidAmount,
            paymentStatus: newPaymentStatus,
            paymentMethod: method,
            paymentDate: new Date().toISOString().split("T")[0],
            status: newPaymentStatus === "paid" && o.status === "pending" ? "processing" : o.status,
          };
        }
        return o;
      })
    );
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        paymentRequests,
        addPaymentRequest,
        approvePaymentRequest,
        rejectPaymentRequest,
        updateOrderPayment,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error("useOrders must be used within an OrderProvider");
  }
  return context;
}
