import { PaymentMethodType } from './payment';

/** Why products came back (DevolucionVenta.Motivo). */
export enum SaleReturnReason {
  DEFECTIVE = 1,
  NOT_WANTED = 2,
  WRONG_PRODUCT = 3,
  WRONG_CHARGE = 4,
  OTHER = 5,
}

/** A product of a sale and how much of it earlier returns already took. */
export interface ReturnableSaleItem {
  productId: number;
  description: string;
  sku?: string;
  /** Quantity sold. */
  quantity: number;
  returnedQuantity: number;
  /** What the customer paid per unit, discounts applied. */
  unitPrice: number;
  /** The line's amount after discounts. */
  amount: number;
  returnedAmount: number;
  /**
   * Controlled medicine with dispensing rows: returned only whole (every unit
   * still left), because a dispensing row cannot be split.
   */
  controlled?: boolean;
  /** false for a service (its category keeps no stock): it never goes back to stock. */
  managesStock: boolean;
}

/** Money paid with one method, net of earlier refunds: the most a refund can give back in it. */
export interface RefundableMethod {
  type: PaymentMethodType;
  paid: number;
  refunded: number;
  available: number;
}

/** GET /pos/sale/:saleId/returnable: what a return of this sale can take and give back. */
export interface SaleReturnOptions {
  saleId: string;
  folioNumber: number;
  total: number;
  totalPaid: number;
  isCancelled: boolean;
  /**
   * true while the sale's own corte (its cashier's session) is still open:
   * it may be cancelled in one step (void), everything refunded the way it
   * was paid and every stock product back. Once that corte closes, the whole
   * sale goes back through the return flow.
   */
  canVoid?: boolean;
  items: ReturnableSaleItem[];
  methods: RefundableMethod[];
}

export interface SaleReturnItemInput {
  productId: number;
  quantity: number;
  /** true = back to stock; false = shrinkage (damaged), no stock movement. */
  restock: boolean;
}

/** A refund in one method; `amount` is positive. */
export interface SaleRefundInput {
  type: PaymentMethodType;
  amount: number;
}

/** POST /pos/sale/:saleId/returns. */
export interface CreateSaleReturnRequest {
  items: SaleReturnItemInput[];
  reason: SaleReturnReason;
  /** Required for `OTHER`; max 500 chars. */
  note?: string;
  /** Must add up to `saleRefundAmount` of the return; each method within its `available`. */
  refunds: SaleRefundInput[];
  /** The acting user's password, as for a cancellation. */
  password: string;
}

export interface SaleReturnLine {
  productId: number;
  description: string;
  quantity: number;
  amount: number;
  restock: boolean;
}

/** A return of a sale (a partial return, or the rest of the sale when it was cancelled). */
export interface SaleReturn {
  /** Public GUID of the return (DevolucionVenta.PublicId). */
  id: string;
  saleId: string;
  /** Per-branch return folio (D-0001). */
  folioNumber: number;
  dateTime: string;
  reason: SaleReturnReason;
  note?: string;
  /** Value of the products returned. */
  total: number;
  /** Money given back; less than `total` when the sale still owed. */
  refund: number;
  isCancellation: boolean;
  processedBy?: string;
  items: SaleReturnLine[];
  refunds: SaleRefundInput[];
}

/** Response of POST /pos/sale/:saleId/returns. */
export interface CreateSaleReturnResult {
  saleReturn: SaleReturn;
  /** The sale after the return: total, balance and status updated. */
  saleTotal: number;
  saleBalance: number;
  statusId: number;
}

const roundMoney = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * Value of returning `quantity` units of a line: its share of the line amount,
 * and the rest of the line for the last units, so the returns of a line add up
 * to it. The same rule as `SALES_CreateReturn`.
 */
export function saleReturnLineValue(
  item: Pick<ReturnableSaleItem, 'quantity' | 'returnedQuantity' | 'amount' | 'returnedAmount'>,
  quantity: number
): number {
  if (quantity <= 0 || item.quantity <= 0) return 0;
  if (quantity >= item.quantity - item.returnedQuantity) {
    return roundMoney(item.amount - item.returnedAmount);
  }
  return roundMoney((item.amount * quantity) / item.quantity);
}

/**
 * Money given back for a return worth `returnValue`: what the customer paid
 * beyond what the sale is worth after the return, never more than the value.
 * A sale that still owes more than the value refunds nothing.
 */
export function saleRefundAmount(
  sale: Pick<SaleReturnOptions, 'total' | 'totalPaid'>,
  returnValue: number
): number {
  const owedAfter = sale.total - returnValue;
  return roundMoney(Math.min(returnValue, Math.max(0, sale.totalPaid - owedAfter)));
}

/** External sale statuses set by returns (CatStatus IDUso 401). */
export const SALE_STATUS_PARTIALLY_RETURNED = 40104;
export const SALE_STATUS_RETURNED = 40105;
