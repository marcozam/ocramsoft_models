/**
 * Optional modules an account turns on or off (settings key `features`:
 * `GET/PUT /config/features`, also listed by `GET /config`). The web hides
 * every reference to a module that is off.
 */
export interface AccountFeaturesConfig {
    /**
     * The account sells through the online store: products show the «Disponible
     * en tienda en línea» switch, the «En línea» tag and filter, and the Meta
     * catalog export. Off leaves each product's own `availableOnline` untouched.
     */
    onlineStore: boolean;
    /**
     * Read-only: whether this service can run an online store at all (false on
     * the shared pool). While false, `onlineStore` is always false and cannot
     * be turned on.
     */
    onlineStoreAvailable: boolean;
    /**
     * Cashiers open a cash session with the starting cash and close it with the
     * counted cash («corte de caja»). Off: the web opens the cashier's session on
     * its own at $0, sells right away and never asks to close it; sales and
     * payments still belong to that session. Absent means on.
     */
    cashSessions?: boolean;
    /**
     * Addresses e-mailed when the online store receives an order (every payment
     * method, as soon as it is placed). Empty or absent: no e-mail is sent.
     */
    orderNotificationEmails?: string[];
}
/** Only the fields sent are changed; at least one is required. */
export type SaveAccountFeaturesConfigRequest = Partial<Pick<AccountFeaturesConfig, 'onlineStore' | 'cashSessions' | 'orderNotificationEmails'>>;
//# sourceMappingURL=account-features.d.ts.map