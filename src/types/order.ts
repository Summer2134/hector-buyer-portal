export type ItemStatus = 'matched' | 'pending';

export type OrderStage =
  | 'received'
  | 'partially_matched'
  | 'ready_for_approval'
  | 'in_fulfillment'
  | 'completed';

export type PaymentStatus = 'not_invoiced' | 'unpaid' | 'partially_paid' | 'paid';

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
  isDemoSimulation?: boolean;
}

export interface RawOrderData {
  number: string;
  paymentStatus: 'unpaid' | 'paid' | 'partially_paid';
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  items: OrderItem[];
  processingNote: string;
}

export interface StageDefinition {
  id: OrderStage;
  shortLabel: string;
  title: string;
  badgeLabel: string;
  defaultPaymentStatus: PaymentStatus;
  whatHappensNow: string;
  whatHappensNext: string;
  actionRequired: 'none' | 'optional' | 'required';
  actionBadge: string;
  actionDescription: string;
  invoiceAvailable: boolean;
  isDefaultDataset?: boolean;
}

export interface ComputedOrderSummary {
  matchedCount: number;
  pendingCount: number;
  totalCount: number;
  matchedTotalKopecks: number;
  progressPercent: number;
  isFinalTotal: boolean;
  shippingGroups: Array<{
    eta: string;
    count: number;
    isPending: boolean;
  }>;
}
