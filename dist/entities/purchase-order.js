"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
//# sourceMappingURL=purchase-order.js.map