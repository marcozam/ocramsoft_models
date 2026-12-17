/**
 * Passwordless customer identity for public storefront flows.
 *
 * A customer proves who they are with only their phone number: they request a
 * WhatsApp OTP, verify it, and receive a short-lived token scoped to that
 * verified phone. The same token then authorizes any customer-facing flow —
 * appointment booking today, online sales/checkout next — so each flow only
 * consumes the identity, never re-implements it.
 */
/** Request body for POST /customer-auth/otp/request. */
export interface CustomerOtpRequest {
    /** Customer phone number in local digits (10-digit MX) — normalized server-side. */
    phone: string;
}
/** Request body for POST /customer-auth/otp/verify. */
export interface CustomerOtpVerifyRequest {
    phone: string;
    /** The 6-digit code received over WhatsApp. */
    code: string;
    /** Remember this browser: the grant also carries a `deviceToken`. */
    rememberDevice?: boolean;
    /** «Safari en iPhone», shown to staff next to the remembered device. */
    deviceName?: string;
}
/** Request body for POST /customer-auth/firebase/verify. */
export interface CustomerFirebaseVerifyRequest {
    /** Firebase ID token of the phone sign-in the storefront just completed. */
    idToken: string;
    rememberDevice?: boolean;
    deviceName?: string;
}
/**
 * A remembered browser: where the customer proved the phone and asked to be
 * remembered. The storefront keeps `deviceToken` (never sent anywhere but
 * POST /customer-auth/device/refresh and /device/revoke) and exchanges it for
 * a customer token on the next visit, without another code. Every exchange
 * returns a NEW device token: the previous one stops working.
 */
export interface CustomerDeviceGrant {
    deviceToken: string;
    /** ISO 8601 (UTC): a code is asked again after this, however often the device is used. */
    deviceExpiresAt: string;
}
/**
 * The customer identity resolved after OTP verification.
 * When `exists` is false the frontend must collect the customer's name and
 * call POST /customer-auth/register — the access token is only ever issued
 * to an existing customer.
 */
export interface VerifiedCustomer {
    exists: boolean;
    /** Display name, present only when the customer already exists. */
    name?: string;
    /** E-mail on file, present only when the customer exists and has one (checkout prefill). */
    email?: string;
}
/**
 * A full customer access grant. The token carries the customer identifier
 * (PublicId GUID), so every customer-facing API extracts the customer from
 * the token itself.
 */
export interface CustomerTokenGrant extends Partial<CustomerDeviceGrant> {
    /** Bearer token scoped to the identified customer. */
    token: string;
    /** Token lifetime in seconds. */
    expiresIn: number;
    customer: VerifiedCustomer;
}
/**
 * Response body for POST /customer-auth/otp/verify.
 *
 * Exactly one of the two grants is present:
 * - existing customer → `token` + `expiresIn` (full access grant);
 * - unknown phone → `registrationToken` + `registrationExpiresIn`, which only
 *   authorizes POST /customer-auth/register.
 */
export interface CustomerOtpVerifyResponse extends Partial<CustomerDeviceGrant> {
    customer: VerifiedCustomer;
    /** Access token; present only when the customer exists. */
    token?: string;
    expiresIn?: number;
    /** Registration-only token; present only when the customer does not exist. */
    registrationToken?: string;
    registrationExpiresIn?: number;
}
/** Request body for POST /customer-auth/register (registration token required). */
export interface RegisterCustomerRequest {
    /** Customer display name captured by the frontend after OTP verification. */
    name: string;
    rememberDevice?: boolean;
    deviceName?: string;
}
/** Request body for POST /customer-auth/device/refresh and /device/revoke. */
export interface CustomerDeviceTokenRequest {
    deviceToken: string;
}
/**
 * Why POST /customer-auth/device/refresh refused a device token (`errorCode`
 * of the 401). `device_retry` alone is not final: another tab of the same
 * browser rotated the token a moment ago, so read the newest one and retry.
 * Every other reason means the phone must be proven with a code again.
 */
export type CustomerDeviceRefusal = 'device_retry' | 'device_expired' | 'device_revoked' | 'device_unknown';
/** Answer of POST /customer-auth/device/refresh: a fresh customer token and the next device token. */
export type CustomerDeviceRefreshResponse = CustomerTokenGrant & CustomerDeviceGrant;
/**
 * Body of `POST /customer-auth/guest`: a shopper buying without a WhatsApp
 * code. The phone is not verified, so the grant never shows saved data.
 */
export interface CustomerGuestRequest {
    phone: string;
    name: string;
}
/**
 * Guest grant: places an order and reads its status. It never lists saved
 * addresses or cards; that takes the OTP grant (`CustomerTokenGrant`). The
 * response is the same whether or not the phone already has a customer.
 */
export interface CustomerGuestGrant {
    token: string;
    /** Token lifetime in seconds. */
    expiresIn: number;
}
/** Request body for POST /customer-auth/identify: the phone typed first at checkout. */
export interface CustomerIdentifyRequest {
    phone: string;
}
/**
 * Response body for POST /customer-auth/identify. A known phone is a returning
 * customer: the WhatsApp code is sent right away (`codeSent`), and verifying it
 * opens the saved data. An unknown phone buys without a code
 * (POST /customer-auth/guest with the name).
 */
export interface CustomerIdentifyResponse {
    known: boolean;
    /** A code went out now; false when known but another was asked for too soon. */
    codeSent: boolean;
    /** Known and throttled: seconds until a new code may be sent. */
    retryAfterSeconds?: number;
}
//# sourceMappingURL=customer-auth.d.ts.map