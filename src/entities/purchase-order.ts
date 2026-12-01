// src/entities/purchase-order.ts
//
// Purchase orders to a supplier, saved from the purchase suggestion
// (Reportes › Compras) and followed in Gastos › Pedidos:
//   POST   /purchasing/orders              save an order
//   GET    /purchasing/orders              list
//   GET    /purchasing/orders/:id          one order with its lines and expenses
//   PUT    /purchasing/orders/:id          edit, while nothing has arrived
//   POST   /purchasing/orders/:id/cancel   cancel, while nothing has arrived
//   POST   /purchasing/orders/:id/close    close, once part has arrived
// The goods arrive as an expense created with `purchaseOrderId`, which links it
// to the order; an order may be received over several expenses.

import type { PresentationRef } from './purchase-order-preview';

/**
 * Derived from the expenses linked to the order:
 * `sent` nothing bought yet, `partial` part bought, `received` nothing pending,
 * `closed` part arrived and the rest will not, `cancelled` nothing arrived.
 */
export type PurchaseOrderStatus = 'sent' | 'partial' | 'received' | 'closed' | 'cancelled';

/** List filter: `open` = sent or partial, `received` = received or closed. */
export type PurchaseOrderListStatus = 'open' | 'received' | 'cancelled';

export interface PurchaseOrderLineInput {
  productId: number;
  /** Presentation PublicId; null/absent = the product's inventory unit. */
  presentationId?: string | null;
  /** In purchased units (presentations, or inventory units without one). */
  quantity: number;
  /** Per purchased unit, before taxes; null = sent without a price. */
  unitCost?: number | null;
  /** 0.16, 0 or null (exento / unknown). */
  taxRate?: number | null;
}

export interface PurchaseOrderCreateRequest {
  /** Supplier public id. */
  supplierId: string;
  branchId: number;
  /** YYYY-MM-DD; past it an open order is late. */
  expectedDate?: string | null;
  notes?: string | null;
  lines: PurchaseOrderLineInput[];
}

/** Replaces delivery date, notes and every line (only while nothing has arrived). */
export interface PurchaseOrderUpdateRequest {
  expectedDate?: string | null;
  notes?: string | null;
  lines: PurchaseOrderLineInput[];
}

export interface PurchaseOrderListQuery {
  status?: PurchaseOrderListStatus;
  branchId?: number;
  supplierId?: string;
  /** YYYY-MM-DD, on the day the order was saved. */
  from?: string;
  to?: string;
}

export interface PurchaseOrderSummary {
  /** PublicId. */
  id: string;
  /** Consecutive per account; shown as OC-0001. */
  folio: number;
  supplierId: string;
  supplierName: string;
  supplierPhone: string | null;
  branchId: number;
  branchName: string;
  /** ISO 8601 UTC. */
  createdAt: string;
  /** YYYY-MM-DD. */
  expectedDate: string | null;
  status: PurchaseOrderStatus;
  /** Sent or partial and past expectedDate. */
  late: boolean;
  lineCount: number;
  /** Lines sent without a price (not in the totals). */
  noCostCount: number;
  subtotal: number;
  tax: number;
  total: number;
  /** Non-cancelled expenses that received it. */
  expenseCount: number;
}

export interface PurchaseOrderLine {
  productId: number;
  productName: string;
  barcode: string | null;
  /** Unit stock is counted in; null means pieza. */
  inventoryUnit: string | null;
  presentation: PresentationRef | null;
  /** In purchased units. */
  quantity: number;
  /** Per purchased unit, before taxes; null = no price. */
  unitCost: number | null;
  taxRate: number | null;
  /** quantity × factor, in inventory units. */
  ordered: number;
  /** Bought on the order's non-cancelled expenses, in inventory units. */
  received: number;
  /** ordered − received, never below 0, in inventory units. */
  pending: number;
}

export interface PurchaseOrderExpense {
  /** Expense public id. */
  id: string;
  /** YYYY-MM-DD. */
  date: string;
  total: number;
  cancelled: boolean;
  invoiceFolio: string | null;
}

export interface PurchaseOrder extends PurchaseOrderSummary {
  notes: string | null;
  createdBy: string | null;
  updatedAt: string | null;
  /** When it was closed or cancelled. */
  closedAt: string | null;
  lines: PurchaseOrderLine[];
  expenses: PurchaseOrderExpense[];
}

/** The oldest open order still waiting for a product of the suggestion. */
export interface PurchaseOrderRef {
  id: string;
  folio: number;
  /** YYYY-MM-DD, the day it was saved. */
  date: string;
}
