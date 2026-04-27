export interface PaymentRequest {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  notes?: string;
  requestedBy: string;
  requestedDate: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedDate?: string;
  rejectionReason?: string;
}

export interface Order {
  id: string;
  itemName: string;
  sku: string;
  supplier: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  orderDate: string;
  expectedDelivery: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  paymentStatus: "unpaid" | "partial" | "paid";
  paidAmount: number;
  paymentMethod?: string;
  paymentDate?: string;
  notes?: string;
  pendingPaymentRequests?: PaymentRequest[];
}

export const ordersData: Order[] = [
  {
    id: "ORD-001",
    itemName: "Cordless Drill - 20V",
    sku: "POWR-DRL-001",
    supplier: "DeWalt Industrial",
    quantity: 50,
    unitPrice: 8949.50,
    totalAmount: 447475.00,
    orderDate: "2026-04-15",
    expectedDelivery: "2026-04-25",
    status: "shipped",
    paymentStatus: "paid",
    paidAmount: 447475.00,
    paymentMethod: "Bank Transfer",
    paymentDate: "2026-04-16",
  },
  {
    id: "ORD-002",
    itemName: "Safety Helmet - Hard Hat",
    sku: "SAFE-HLM-002",
    supplier: "SafetyFirst Co.",
    quantity: 100,
    unitPrice: 1249.50,
    totalAmount: 124950.00,
    orderDate: "2026-04-18",
    expectedDelivery: "2026-04-28",
    status: "processing",
    paymentStatus: "partial",
    paidAmount: 62475.00,
    paymentMethod: "Credit Card",
    paymentDate: "2026-04-18",
  },
  {
    id: "ORD-003",
    itemName: "Work Gloves - Leather",
    sku: "SAFE-GLV-010",
    supplier: "SafetyFirst Co.",
    quantity: 200,
    unitPrice: 499.50,
    totalAmount: 99900.00,
    orderDate: "2026-04-19",
    expectedDelivery: "2026-04-29",
    status: "pending",
    paymentStatus: "unpaid",
    paidAmount: 0,
  },
];
