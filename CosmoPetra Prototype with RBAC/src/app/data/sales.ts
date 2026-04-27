export interface SaleRecord {
  id: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: "Cash" | "Credit Card" | "Bank Transfer" | "Check";
  paymentStatus: "paid" | "partial" | "unpaid";
  paidAmount: number;
  saleDate: string;
  salesPerson: string;
  notes?: string;
}

export interface SaleItem {
  itemId: string;
  itemName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export const salesData: SaleRecord[] = [
  {
    id: "SAL-001",
    customerName: "Ahmed Construction Co.",
    customerPhone: "+20 10 1234 5678",
    customerEmail: "ahmed@constructionco.com",
    items: [
      {
        itemId: "1",
        itemName: "Cordless Drill - 20V",
        sku: "POWR-DRL-001",
        quantity: 5,
        unitPrice: 10000.00,
        totalPrice: 50000.00,
      },
      {
        itemId: "6",
        itemName: "Hammer - Claw 16oz",
        sku: "HAND-HAM-006",
        quantity: 10,
        unitPrice: 750.00,
        totalPrice: 7500.00,
      },
    ],
    totalAmount: 57500.00,
    paymentMethod: "Bank Transfer",
    paymentStatus: "paid",
    paidAmount: 57500.00,
    saleDate: "2026-04-15",
    salesPerson: "Sales Rep 1",
  },
  {
    id: "SAL-002",
    customerName: "Nile Building Materials",
    customerPhone: "+20 12 9876 5432",
    items: [
      {
        itemId: "2",
        itemName: "Safety Helmet - Hard Hat",
        sku: "SAFE-HLM-002",
        quantity: 50,
        unitPrice: 1400.00,
        totalPrice: 70000.00,
      },
    ],
    totalAmount: 70000.00,
    paymentMethod: "Cash",
    paymentStatus: "partial",
    paidAmount: 35000.00,
    saleDate: "2026-04-18",
    salesPerson: "Sales Rep 2",
  },
  {
    id: "SAL-003",
    customerName: "Pyramid Contractors",
    customerPhone: "+20 11 5555 1234",
    customerEmail: "info@pyramidcontractors.com",
    items: [
      {
        itemId: "10",
        itemName: "Work Gloves - Leather",
        sku: "SAFE-GLV-010",
        quantity: 100,
        unitPrice: 550.00,
        totalPrice: 55000.00,
      },
      {
        itemId: "7",
        itemName: "Safety Vest - High Visibility",
        sku: "SAFE-VST-007",
        quantity: 80,
        unitPrice: 800.00,
        totalPrice: 64000.00,
      },
    ],
    totalAmount: 119000.00,
    paymentMethod: "Credit Card",
    paymentStatus: "unpaid",
    paidAmount: 0,
    saleDate: "2026-04-20",
    salesPerson: "Sales Rep 1",
  },
];
