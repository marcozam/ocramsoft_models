"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SALE_STATUS_RETURNED = exports.SALE_STATUS_PARTIALLY_RETURNED = exports.SaleReturnReason = void 0;
exports.saleReturnLineValue = saleReturnLineValue;
exports.saleRefundAmount = saleRefundAmount;
/** Why products came back (DevolucionVenta.Motivo). */
var SaleReturnReason;
(function (SaleReturnReason) {
    SaleReturnReason[SaleReturnReason["DEFECTIVE"] = 1] = "DEFECTIVE";
    SaleReturnReason[SaleReturnReason["NOT_WANTED"] = 2] = "NOT_WANTED";
    SaleReturnReason[SaleReturnReason["WRONG_PRODUCT"] = 3] = "WRONG_PRODUCT";
    SaleReturnReason[SaleReturnReason["WRONG_CHARGE"] = 4] = "WRONG_CHARGE";
    SaleReturnReason[SaleReturnReason["OTHER"] = 5] = "OTHER";
})(SaleReturnReason || (exports.SaleReturnReason = SaleReturnReason = {}));
const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
/**
 * Value of returning `quantity` units of a line: its share of the line amount,
 * and the rest of the line for the last units, so the returns of a line add up
 * to it. The same rule as `SALES_CreateReturn`.
 */
function saleReturnLineValue(item, quantity) {
    if (quantity <= 0 || item.quantity <= 0)
        return 0;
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
function saleRefundAmount(sale, returnValue) {
    const owedAfter = sale.total - returnValue;
    return roundMoney(Math.min(returnValue, Math.max(0, sale.totalPaid - owedAfter)));
}
/** External sale statuses set by returns (CatStatus IDUso 401). */
exports.SALE_STATUS_PARTIALLY_RETURNED = 40104;
exports.SALE_STATUS_RETURNED = 40105;
//# sourceMappingURL=sale-return.js.map