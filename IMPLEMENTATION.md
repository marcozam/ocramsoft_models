# ocramsoft_models — Implementation Tracker

Extracted from the POS system's BE (`ocramsoft_gateway`) and FE (`lock-security-portal`) to create a single source of truth for shared TypeScript models.

---

## Status

| Phase | Status |
|---|---|
| 1. Shared package bootstrap | ✅ Done |
| 2. Shared model source files | ✅ Done |
| 3. BE migration | ✅ Done |
| 4. FE migration | ✅ Done |
| 5. Compile verification | ✅ Done |
| 6. Shared utility layer bootstrap | ✅ Done |

---

## Package

- **Name:** `@ocramsoft/models`
- **Location:** `ocramsoft_models/` (sibling directory to `ocramsoft_gateway/` and `lock-security-portal/`)
- **Output:** `dist/` (compiled CommonJS + `.d.ts`)
- **Dev reference:** `"@ocramsoft/models": "file:../ocramsoft_models"` in both consumers' `package.json`

---

## Shared Models Inventory

### `src/core/base-entity.ts`
| Export | Notes |
|---|---|
| `BaseEntity` | `id?: string, createdAt?, updatedAt?` — optional id (FE narrows to required locally) |
| `SimpleEntity` | `extends BaseEntity` + `name: string` |
| `NamedItem` | Minimal `{ id?, name }` — replaces FE's named-item.model.ts |

### `src/entities/address.ts`
| Export | Notes |
|---|---|
| `Address` | Merged from BE's `IAddress` and FE's `Address`. Full field set. |
| `IAddress` | Type alias for `Address` — backward compat for BE |
| `AddressCountry` | Replaces BE's `IAddressCountry` |
| `IAddressCountry` | Type alias — backward compat |
| `AddressState` | Replaces both repos' `AddressState`/`IAddressState` |
| `IAddressState` | Type alias — backward compat |
| `CountryCodes` | Enum (US, CA, MX, ES, BR, AR, CO, CL) |
| `CommonCountries` | Enum of common country display names |

### `src/entities/person.ts`
| Export | Notes |
|---|---|
| `Person` | `name, paternalSurname?, maternalSurname?, dateOfBirth?, sexId?` |
| `Sexo` | Enum `Hombre=1, Mujer=2` — was FE-only, now shared |

### `src/entities/user.ts`
| Export | Notes |
|---|---|
| `UserRole` | **Enum** `SYSTEM, ADMIN, USER, LOCK, MANAGER` — replaces BE enum + FE's `USER_ROLES` |
| `User` | Core shape: `userName, name, roles?, isActive?, lastLogin?` |

> **FE note:** FE had a `UserRole` *interface* `{ id, name }` — this is now `RoleRecord` in FE's user.model.ts to avoid collision with the enum.

### `src/entities/branch.ts`
| Export | Notes |
|---|---|
| `Branch` | `name, phone?, email?, address?, isActive` — FE narrows `phone` to required |

### `src/entities/customer.ts`
| Export | Notes |
|---|---|
| `Customer` | `phone, email?, person?, businessName?, addresses?, isActive?, customerType?` — `person` for INDIVIDUAL, `businessName` for BUSINESS |
| `CustomerType` | Enum `INDIVIDUAL=1, BUSINESS=2` |

### `src/entities/product.ts`
| Export | Notes |
|---|---|
| `ProductBrand` | `extends SimpleEntity` — FE alias: `Brand` |
| `ProductCategory` | Core category shape |
| `ProductGroup` | `extends SimpleEntity` + `categoryId?` |
| `Product` | Core product shape: `name, sku?, isActive, category?, brand?, categoryId?, brandId?, groupId?, durationMinutes?` (service duration) + `description?, mainImageUrl?, images?, availableOnline?` |
| `ProductCategory.isSchedulable?` | When true, products in the category are schedulable services |
| `ProductCategory.icon?` / `iconColor?` / `backgroundColor?` | Category appearance (v4.23.0): Material icon name and `#RRGGBB` colours, all optional. Set and edited from the FE category form; the BE validates the hex format |
| `ProductCategory.isActive?` | Active state (v4.41.0). An inactive category is hidden from pickers and its products are inactive too; changed through `PATCH /products/categories/:id/active` |
| `ProductImage` | `{ id, url, isPrincipal, order }` — product image gallery item. BE re-exports it; FE keeps it via the `../products` barrel |
| `Product.parentId?` | Grouper this product is a variation of — set only on variations |
| `Product.isGrouper?` | Abstract grouper row: never sold on its own, only holds variations |
| `Product.variationCount?` | Active variations hanging off a grouper (0 for a plain product) |
| `Product.conditions?` | Rules deciding whether this product applies to a case; empty/absent = always applies |
| `Product.inventoryUnit?` | Unit stock is counted in (`ml`, `tableta`; at most 20 characters), from `ProductosServicios.UnidadInventario` (v4.59.3). `null` = pieza; set with `PUT /products/:id/inventory-unit`, refused once a set unit has stock history |
| `ContactProductMapping` | A contact's own catalog number for one of our products (v4.17.0): `{ id, partNumber, productId, productName?, barcode?, isActive, createdAt?, updatedAt? }`. Scoped per contact, so the same part number can mean different items for different contacts. Serves both directions — a customer's purchase order and a supplier's invoice |

### `src/entities/rules-engine.ts`
| Export | Notes |
|---|---|
| `RuleOperator` | `'eq'\|'ne'\|'lt'\|'lte'\|'gt'\|'gte'\|'between'\|'in'\|'nin'` |
| `Rule` | `{ field, operator, value }` — one condition |
| `ProductRules` | `Rule[]` — combined with a global AND; OR within a field via `in`/`nin` |
| `ProductWithRules` / `ProductEvaluation` | Batch shapes: `{ productId, rules? }` → `{ productId, met }` |
| `evaluateRule` / `evaluateRules` | Pure evaluators (single rule / product AND) |
| `evaluateProducts` / `filterMatchingProducts` | Batch: evaluate many products against one input object |

### `src/entities/appointment.ts`
| Export | Notes |
|---|---|
| `AppointmentStatus` | enum; values = CatStatus ids under IDUso 403 (40301 SCHEDULED … 40306 NO_SHOW) |
| `BookingChannel` | enum; values = CatCanalAgenda ids (1 SELF_SERVICE, 2 ON_BEHALF, 3 API) — how a booking was made |
| `AppointmentService` | One service line in an appointment: `serviceId, serviceName?, durationMinutes` |
| `Appointment` | Customer appointment: `branchId, customerId, customerPublicId? (Contacto.PublicId), services[], start, end, durationMinutes (Σ of services or manual), status, reason?, notes?, createdByUserId?, bookingChannel?, bookedByApiClientId?, resourceId?, resourceName?` (4.51.0: the agenda it is booked on, `null` = the branch's main agenda) |
| `AppointmentResource` / `AppointmentResourceKind` / `AppointmentResourceClass` (4.51.0, 4.52.0) | A bookable agenda of a branch besides its main one: `id, branchId, kind ('general' \| 'consultation' \| 'grooming' \| 'styling', groups on screen), resourceClass ('professional' = worked by a system user \| 'space' = a table, room or chair), name, isActive, order, userPublicId? (the professional's user; `null` = not linked yet, legacy agendas only), userName?`. Item of GET /appointments/resources; overlaps are checked per agenda |
| `ResourceWorkingHours` / `SetResourceWorkingHoursRequest` (4.55.0) | One opening range of an agenda's week: `dayOfWeek` (1 = Monday .. 7 = Sunday), `opensAt` / `closesAt` (`HH:mm`, branch-local), `intervalMinutes?` (default 30). GET/PUT /appointments/resources/{id}/hours (`{ hours }`; `[]` = the agenda follows the branch hours). Several ranges per day, never overlapping, inside the branch hours |
| `AgendaBlock` / `CreateAgendaBlockRequest` (4.55.0) | Blocked span of a branch or one agenda: `id, branchId, resourceId` (`null` = the whole branch), `resourceName?, start, end` (ISO UTC), `reason?, isActive, createdByUserId?, registeredAt?`. GET/POST /appointments/blocks, DELETE /appointments/blocks/{id}. Blocks stop self-service and API bookings; staff may still book over them |
| `AppointmentSlot` | Availability slot: `start, end, available, resourceId?` |
| `AppointmentRecordLink` (vet-appointment.ts, v4.22.0) | Item of GET /veterinarian/appointments/{id}/records: the consultation (`recordId`) a pet of the appointment already has, so the agenda offers «Ver consulta» instead of starting another |
| `AppointmentPetLink` (vet-appointment.ts) | Vet vertical: pet attending an appointment (`appointmentId, petId, petName, speciesName?`). Kept OFF the generic `Appointment` — whitelabel scheduling never embeds pet data; only `/veterinarian` endpoints speak this type |

### `src/entities/medical-test.ts`
| Export | Notes |
|---|---|
| `TestAttributeDataType` | `'numeric' \| 'text' \| 'boolean' \| 'option' \| 'multioption' \| 'bodymap'` — SQL `TipoDato` 1–6 (v4.17.1; `bodymap` 4.43.0) |
| `BodyMapValue` / `BodyMapMarker` / `BodyMapView` / `BodyMapSilhouette` (4.43.0) | Value of a `bodymap` attribute (lesion sites on a canine/feline silhouette, 4 views, `x`/`y` as 0..1 fractions, max 100 markers); sent as `MedicalTestValueInput.value`, read back as `MedicalTestValue.bodyMapValue` (`textValue` keeps the raw JSON) |
| `TestType` | Study type from the catalog (`id, name`), e.g. Reporte Citológico; 4.43.0: `suggested` / `suggestedOrder` when listed for a visit type (`?recordTypeId=`), suggested first |
| `NotifiableFinding` (4.43.0) | A study result matching the zoonotic / notifiable findings catalog (`disease, zoonosis, notifiable, authority, note`); `MedicalTest.notifiableFindings` on single-study reads |
| `TestAttribute` | One capturable attribute of a study or consultation type: `attributeId, name, dataType, unit, refMin, refMax, options[], section, order`; main v4.30.0 (MVP 4.32.0) adds optional `key` (stable code such as `peso`), `decimals` and the physical `limitMin`/`limitMax`; `refMin`/`refMax` are resolved for the patient's species when the catalog has a species range; MVP 4.33.0 added an optional `required`, removed in MVP 4.34.0 before any release (no vital is ever required; product decision 2026-10-15); main 4.59.8 (integration 4.71.0) adds the optional physical-exam metadata `normalOption` (the exclusive "normal" option of a system), `parentKey` and `showWhen[]` (a companion attribute captured only while its parent holds one of those findings, or any finding when empty) |
| `MedicalTestValue` | Captured value: `numericValue` / `textValue` (multioption `\|`-joined) / `boolValue`, plus `outOfRange` and per-value `observation` |
| `MedicalTest` | A patient's study with its `values[]`; `healthRecordId` links the originating visit; `fileCount` counts its attached files; `isDraft` marks a study started without results (type + photos) to be completed later |
| `MedicalTestOrigin` / `MedicalTestStatus` (v4.21.0) | `internal` (the vet captures the results) or `external` (sample sent to a lab: `laboratoryId` — a supplier — `laboratoryManager` (who signs the report, v4.59.5 on main / v4.70.0 on integration), `sentAt`, `expectedResultsAt`, `resultsReceivedAt` on `MedicalTest` and its create/update bodies). `productId`/`productName` is what the study is charged as, from the product configured per study type and origin. `status` is derived by the gateway: `pending_results`, `to_send`, `at_lab`, `to_interpret`, `completed` |
| `PendingMedicalTest` (v4.21.0) | Item of GET /veterinarian/tests/pending: a draft study plus `petId`, `petName`, `speciesName`, `tutorName`, `tutorPhone` and `overdue` (expected results date passed) |
| `MedicalTestAiAnalysis` / `MedicalTestAiSuggestion` / `MedicalTestAiConfidence` | Answer of POST /veterinarian/tests/{testId}/ai-analysis: values the vision model suggests from the study photos (never saved by themselves), plus interpretation, recommendations and warnings; `TestType.aiAnalysis` flags the types configured for it; 4.43.0: `diagnosisReview.usedCaseHistory` when the visit's clinical case history was considered |
| `MedicalTestFile` / `MedicalTestFileKind` | A photo or PDF attached to a study (`kind: 'image' \| 'pdf'`); bytes are private and served only by the authenticated `.../files/{id}/content` endpoint |
| `MedicalTestValueInput` | Value on create/update: `value: number \| string \| boolean \| string[] \| null` — the gateway routes it by `dataType`; `null` on update clears the value |
| `CreateMedicalTestRequest` / `UpdateMedicalTestRequest` | Bodies of POST /veterinarian/pets/{petId}/tests and PUT /veterinarian/tests/{testId}; the study type is immutable on update, and on update a header text field sent as `null` or `''` is cleared; `isDraft` creates a draft (values optional) and `isDraft: false` completes it |

### `src/entities/health-record.ts` (v4.20.0)
| Export | Notes |
|---|---|
| `HealthRecordType` | Consultation type from `CatTiposRegistroSalud` (`id, name`); `productId` / `productName` (main 4.29.0, released with the multi-tenancy MVP as 4.31.0): the product the vet POS charges for it **for the caller's account** (`CatTiposRegistroSaludXCuenta.IDProducto`, the same value as `VisitTypeSetting.productId`), `null` when unmapped |
| `SetHealthRecordTypeProductRequest` | Body of PUT /veterinarian/record-types/{id}/product (main 4.29.0 / 4.31.0): `productId` must be in a consultation category of `config/veterinary` when the account has any; `null` clears it. Writes the same per-account setting as PUT /veterinarian/settings/visit-types/{id} |
| `HealthRecord` / `CreateHealthRecordRequest` | A consultation (dated clinical note of a visit) and the body of POST /veterinarian/pets/{petId}/records. `appointmentId` (v4.22.0): the appointment it was started from — create only, the pet must attend it, one consultation per pet and appointment |
| `HealthRecord.vitals` / `CreateHealthRecordRequest.vitals` | The consultation's attributes (main v4.30.0, released with the multi-tenancy MVP as 4.32.0): vital signs and any extra attributes its type links (`CatTiposRegistroSaludAtributos`), as `MedicalTestValue[]` / `MedicalTestValueInput[]` — the same shapes as study values. Each input is upserted, `value: null` clears it, attributes left out are untouched |
| `RecordTypeAttributeSetting` / `SetRecordTypeAttributesRequest` | Body of PUT /veterinarian/record-types/{typeId}/attributes (MVP 4.33.0): the complete list of attributes the caller's account captures in a consultation type (`attributeId`, optional `order` and `section`; the `required` flag of 4.33.0 was removed in 4.34.0 before any release: every vital is optional), replacing the previous one. Only SYSTEM users may send it (403 otherwise). Per account (`CatTiposRegistroSaludAtributosXCuenta`); the platform links are only the template a new clinic starts from |
| `PetVitalsEntry` | One consultation's attribute values in a pet's history, newest first (GET /veterinarian/pets/{petId}/vitals, main v4.30.0 / MVP 4.32.0). In a pool gateway `date` is anchored to the zone of the consultation's appointment branch (the SP's `ZonaHoraria` column), as `HealthRecord.date` |
| `HealthApplicationKind` | `'vaccine' \| 'rabies' \| 'dewormer'` — fixed when the product is applied, so re-grouping the catalog does not rewrite history |
| `HealthRecordApplication` | A sanitary product applied to a patient; `recordId` is the consultation it was applied in, `null` when applied outside one; `quantity` is the doses applied (1 when absent; also on the create/update requests, v4.27.0); `productImageUrl` is the product's principal photo (v4.27.0) |
| `CreateHealthApplicationRequest` / `UpdateHealthApplicationRequest` / `LinkHealthApplicationRequest` | Bodies of POST /veterinarian/pets/{petId}/applications, PUT /veterinarian/pets/{petId}/applications/{id} and PUT /veterinarian/pets/{petId}/applications/{id}/record (`recordId: null` unlinks) |

### `src/entities/clinical-case.ts` (v4.40.0)
| Export | Notes |
|---|---|
| `ClinicalCaseStatus` | enum; values = CatStatus ids under IDUso 405 (40501 OPEN, 40502 FOLLOW_UP, 40503 RESOLVED, 40504 CHRONIC, 40505 CANCELLED); `ClinicalCaseClosingStatus` the three closing ones |
| `ClinicalCase` | A case (several visits of a pet under one problem): `id, publicId, petId, title, recordTypeId (specialty), status, onsetDate, openedAt, closedAt, presumptiveDiagnosis, finalDiagnosis, closingOutcome, professionalUserId, professionalName? (4.57.0, the responsible vet's display name), visitsCount, lastVisitId/Date/Evolution, nextAppointmentAt/PublicId, inactive`. Item of GET /veterinarian/pets/{petId}/cases (open first) |
| `ClinicalCaseDetail` / `CaseVisitSummary` / `CasePendingAppointment` | GET /veterinarian/cases/{publicId}: the header plus the visits (date, type, evolution, diagnoses, treatment, photos and tests counts) and the pending follow-up appointments |
| `CaseProgress` / `CaseProgressVisit` / `CaseTrendPoint` / `CaseVisitPhoto` / `CaseVisitTest` | GET /veterinarian/cases/{publicId}/progress: per-visit trend points (`trend` attributes, with `copied`), photos per visit (`description` = anatomical zone, for side-by-side), treatment per visit, studies per visit |
| `CaseLastVisit` | GET /veterinarian/cases/{publicId}/last-visit: the last visit as a `HealthRecord` with its `vitals` (each with `copied`), to prefill the follow-up; `null` without visits |
| `CreateClinicalCaseRequest` / `UpdateClinicalCaseRequest` / `CloseClinicalCaseRequest` | Bodies of POST /veterinarian/pets/{petId}/cases (`firstRecordId` links the visit the case opens from and lends its reason, onset date and diagnosis), PUT /veterinarian/cases/{publicId}, POST /veterinarian/cases/{publicId}/close (`cancelAppointments` cancels the pending follow-ups that otherwise block the close) |
| `ClinicalCaseCloseErrorCode` (4.57.0) | `errorCode` of the close's 409: `CASE_ALREADY_CLOSED` (reload the case) or `CASE_PENDING_APPOINTMENTS` (retry with `cancelAppointments`) |
| `AttachCaseVisitRequest` / `ClinicalCaseVisitErrorCode` (4.57.0) | Body `{ recordId }` of POST /veterinarian/cases/{publicId}/visits (adds an already saved visit of the pet; the same visit twice is a no-op), removed with DELETE /veterinarian/cases/{publicId}/visits/{recordId}; both answer the consolidated `ClinicalCaseDetail`. A new case from an existing visit is POST /veterinarian/pets/{petId}/cases with `firstRecordId`. The 409's `errorCode`: `CASE_VISIT_OTHER_PET`, `CASE_CLOSED` (reopen first), `CASE_VISIT_IN_OTHER_CASE` (remove it from that case first) |
| `HealthRecord.caseId/casePublicId/caseTitle`, `CreateHealthRecordRequest.caseId`, `Appointment.caseId/casePublicId/caseTitle`, `MedicalTestValue.copied` / `MedicalTestValueInput.copied` | v4.40.0: the case a visit or a follow-up appointment belongs to (the visit started from the appointment inherits it; a closed case refuses new visits and appointments), and the per-value "prefilled, not touched" flag |

### `src/entities/clinical-case-timeline.ts` (v5.22.0)
### `src/entities/clinical-case-timeline.ts` (v5.22.0; main twin v5.15.13)
| Export | Notes |
|---|---|
| `ClinicalCaseTimeline` / `CaseTimelineEvent` (`kind`: `visit` \| `test` \| `prescription` \| `application` \| `diet`) | GET /veterinarian/cases/{publicId}/timeline: everything in the case, oldest first, built from its active visits. `visit` adds the owner's prior treatments; `test` the interpretation, `pending` and the numeric results out of range (`CaseTimelineOutOfRangeValue`); `prescription` its lines (`CaseTimelinePrescriptionLine`) and `cancelled`; `application` product, dose, quantity; `diet` only when first or changed (`changed`), with the dermatology elimination diet (`CaseTimelineEliminationDiet`) |

### `src/entities/customer-auth.ts`
| Export | Notes |
|---|---|
| `CustomerOtpRequest` / `CustomerOtpVerifyRequest` | Public OTP flow bodies: `{ phone }` and `{ phone, code }` — phone verified via WhatsApp OTP |
| `VerifiedCustomer` | `{ exists, name?, email? }` — identity resolved after OTP verify; when `exists === false` the FE collects a name and calls register; `email` prefills the checkout (v5.6.0) |
| `CustomerTokenGrant` | `{ token, expiresIn, customer }` — full access grant; the token carries the customer PublicId, shared by every customer-facing flow (booking today, online sales next) |
| `CustomerGuestRequest` | `{ phone, name }` — POST /customer-auth/guest: buy without a WhatsApp code (v5.4.0) |
| `CustomerIdentifyRequest` / `CustomerIdentifyResponse` | `{ phone }` → `{ known, codeSent, retryAfterSeconds? }` — POST /customer-auth/identify: the checkout asks the phone first; a known phone gets the WhatsApp code right away, an unknown one buys as guest (v5.6.0) |
| `CustomerGuestGrant` | `{ token, expiresIn }` — guest grant: places an order and reads its status, never the saved addresses or cards; same answer whether or not the phone has a customer (v5.4.0) |
| `CustomerOtpVerifyResponse` | `{ customer }` + either the access grant (existing customer) or `registrationToken`/`registrationExpiresIn` (unknown phone — only authorizes register) |
| `RegisterCustomerRequest` | `{ name }` — creates the customer for the OTP-verified phone and returns the access grant |
| `CustomerFirebaseVerifyRequest` | `{ idToken, rememberDevice?, deviceName? }` — POST /customer-auth/firebase/verify: the phone proven by SMS with Firebase Phone Auth (v5.17.0) |
| `CustomerDeviceGrant` | `{ deviceToken, deviceExpiresAt }` — remembered device: `rememberDevice: true` on otp/verify, firebase/verify or register adds it to the grant; the storefront exchanges it for a customer token on the next visit without another code. Rotated on every exchange; `deviceExpiresAt` is fixed from the moment the phone was proven (v5.17.0) |
| `CustomerDeviceTokenRequest` / `CustomerDeviceRefreshResponse` / `CustomerDeviceRefusal` | `{ deviceToken }` → `CustomerTokenGrant & CustomerDeviceGrant` — POST /customer-auth/device/refresh and /device/revoke; refusals `device_retry` (another tab rotated it: read the newest and retry), `device_expired`, `device_revoked`, `device_unknown` (v5.17.0) |

### `src/entities/booking.ts`
| Export | Notes |
|---|---|
| `BookingAvailabilityDay` / `BookingAvailabilityWeek` | Week view of **open slots only** (`date` YYYY-MM-DD + `AppointmentSlot[]`; `weekStart`, `durationMinutes`) |
| `BookingAppointment` | Customer's own appointment; `id` is the Cita PublicId GUID (internal int id never exposed) |
| `CreateBookingRequest` | `{ start, customerName?, reason? }` — `customerName` required only for first-time customers |
| `RescheduleBookingRequest` | `{ start }` — new slot start from the availability endpoint |

### `src/entities/company-config.ts`
| Export | Notes |
|---|---|
| `CompanyConfig` | `{ name, vetName?, vetLicense?, logoUrl?, fiscal? }` — the business (gateway `config/company` document, `GET/PUT /config/company`): trade name, the clinic letterhead identity (`vetName`/`vetLicense` on veterinary certificates, `logoUrl` uploaded through `POST /config/company/logo`). Its fiscal data are not stored: `fiscal` (`CompanyFiscalIdentity`) is the main razón social read from billing on each read |
| `CompanyFiscalIdentity` | `{ razonSocialId, rfc, legalName, taxRegime, ownRfcs }` — the account's primary razón social in billing (`GET /issuers`), read-only; `ownRfcs` are the RFC of every razón social of the account (expense capture compares the CFDI receiver against them) |

### `src/entities/online-store-checkout.ts`
| Export | Notes |
|---|---|
| `OnlineOrderPaymentMethod` | `'bank_transfer' \| 'card'` — SPEI validated by staff, or a card paid on the processor's hosted page (Stripe Checkout) |
| `OnlineOrderItemRequest` | `{ productId, quantity }` — cart line; prices are always resolved server-side. `productId` is a plain product or a variation of a grouper — never the grouper itself |
| `PlaceOnlineOrderRequest` | `{ items, shippingAddressId? \| shippingAddress?, shippingReferences?, paymentMethod, email?, successUrl?, cancelUrl?, comment? }` — body of POST /online-store/orders; exactly one shipping destination (an address the customer already owns, or a new one linked as part of the order); identity comes from the customer-auth bearer token, never the body; `email` is required with `card` (confirmation e-mail); `successUrl` / `cancelUrl` are the storefront pages the payment page returns to (`{ORDER_ID}` placeholder) |
| `OnlineOrderStatus` | `'pending_payment' \| 'confirmed' \| 'cancelled'` — pending until the payment arrives (transfer validated by staff, card confirmed by the processor); cancelled when cancelled or the card page expired unpaid |
| `BankTransferInfo` | `{ bankName, accountHolder, clabe, cardNumber? }` — account the customer wires the total to |
| `EstimatedShippingDays` | `{ min, max }` business days counted from payment confirmation |
| `OnlineOrderConfirmation` | `{ orderId (OrdenVenta PublicId GUID), folio (transfer reference), status, total, currency, paymentMethod, bankTransfer? (transfer), checkoutUrl? (card: hosted payment page), estimatedShippingDays }` |
| `OnlineOrderStatusResponse` | `{ orderId, folio, status, total, currency }` — GET /online-store/orders/:id, the storefront's view of its own order after the payment page returns |

### `src/entities/online-store.ts`
| Export | Notes |
|---|---|
| `OnlineStoreProductImage` | `{ url, isPrincipal? }` — one storefront-facing image |
| `OnlineStoreProduct` | Channel-agnostic catalog row: price and availability already resolved for the configured online-store branch. Groupers carry `isGrouper`, `variationCount`, `priceFrom` (the price is the cheapest variation's) and, on the detail endpoint, `variations` |
| `OnlineStoreProductVariation` | `{ id, name, description?, price, available, imageUrl?, images? }` — one selectable variation of a grouper; the storefront swaps the gallery to its `images` and appends its `description` to the grouper's (v4.14.0) |
| `OnlineStoreProductPage` | `{ items, total, skipped, nextPageToken? }` — one catalog page; `skipped` counts products left out for want of a branch price |
| `OnlineStoreCategory` | `{ id, name, icon?, iconColor?, backgroundColor?, productCount }` — item of GET /online-store/categories: a category the store has something to sell in, with its back-office look (v4.24.0) |
| `OnlineStorePricing` | `{ pricesIncludeTax, taxRate, fulfillment? }` — GET /online-store/pricing: whether catalog prices already include tax (POS `includeTaxInPrices`), the rate the checkout adds otherwise (v5.3.0) and the delivery and pickup rules (v5.5.0) |
| `OnlineStoreFulfillmentRules` | `{ delivery: { fee, freeFrom, city, state, postalCodePrefixes, promise }, pickup?: { name, address, discountRate, discountFrom, discountCap } }` — local delivery fee and free-delivery threshold, pickup discount (v5.5.0) |
| `OnlineOrderFulfillment` | `'delivery' \| 'pickup'` — `PlaceOnlineOrderRequest.fulfillment` (absent = delivery); the confirmation echoes it with `shippingFee` and `discount` (v5.5.0) |

### `src/entities/stock.ts`
| Export | Notes |
|---|---|
| `StockItem` | Canonical inventory item: `quantity, name?, min?, max?, categoryId?, categoryName?` (extends `BaseEntity`). `isActive?` (4.58.0): `false` for a deactivated product, which the stock lists keep only while its quantity is not 0. FE extends with required `id` + `product?`; BE extends with `locationId?` |
| `IStockItem` | Type alias for `StockItem` — backward compat for the BE name |
| `StockLocation` | `name, locationType?, locationTypeId?(string\|number), items?` (extends `BaseEntity`). BE narrows `locationTypeId` to required `number`; FE adds `itemsLoaded?, branchId?, branchName?` |

### `src/entities/physical-count.ts`
| Export | Notes |
|---|---|
| `PhysicalCountLine` | `{ productId, physicalQuantity }` — one counted product; `0` = not found on the shelf (v4.40.1) |
| `PhysicalCountCreate` | `{ categoryIds?, lines, notes? }` — body of POST /stock/:locationId/physical-counts; `categoryIds` = categories counted, absent = whole location; only `lines` are adjusted (v4.40.1) |
| `PhysicalCountResult` | `{ id, adjustedCount }` — the recorded count (v4.40.1) |
| `CategoryLastCount` | `{ categoryId, categoryName, countId, countedAt }` — last count per category of a location, null when never counted (v4.40.1) |

### `src/entities/optica-examen.ts`
| Export | Notes |
|---|---|
| `OpticaExamenOjo` | Eye measurement: esfera, cilindro, grados, distanciaInterPupilar |
| `OpticaExamen` | Full exam: patient, optometrista, mica refs, receta flags, both eyes |

### `src/entities/sale-order.ts`
| Export | Notes |
|---|---|
| `OpticaSaleOrder` | `extends SaleOrder` + `examen: OpticaExamen \| null` — sale order with the exam linked via OpticaExamenVenta (GET /optica/sale/:saleId) |
| `SaleReferenceMatch` | An existing sale found under a customer reference (v4.17.0): `{ publicId, folioNumber, dateTime?, total, statusId, statusName?, isCancelled, branchId, branchName?, reference }`. Backs the duplicate warning when importing a purchase order (GET /pos/sale/by-reference) |
| `RegisterSalePaymentsRequest` / `RegisterSalePaymentsData` | Payments to an existing sale, an «abono» (POST /pos/sale/:saleId/payments). 5.7.0: `sessionId?` optional (omitted = the caller's open cash session); the response adds `totalPaid?`, `balance?`, `sessionId?` (session PublicId) |
| `SessionReceivedPayment` | 5.7.0: an abono received in a cash session (GET /pos/sale/session/:sessionId/payments): `{ paymentId, dateTime, type, amount, received?, saleId, folioNumber, saleDateTime, customerName, saleTotal, saleBalance }` |

### `src/entities/sale-return.ts` (v5.19.0)
Partial returns of a POS sale; a cancellation is the return of everything left (same engine).

| Export | Notes |
|---|---|
| `SaleReturnReason` | 1 DEFECTIVE, 2 NOT_WANTED, 3 WRONG_PRODUCT, 4 WRONG_CHARGE, 5 OTHER (needs a note) |
| `SaleReturnOptions` / `ReturnableSaleItem` / `RefundableMethod` | GET /pos/sale/:saleId/returnable: each line with what earlier returns took (`controlled` = only whole, `managesStock` false = a service, never back to stock), and per method what was paid, refunded and is `available`; `canVoid` = the sale's corte is still open, so «Cancelar venta» voids it in one step |
| `CreateSaleReturnRequest` / `SaleReturnItemInput` / `SaleRefundInput` | POST /pos/sale/:saleId/returns: items (`restock` false = shrinkage), reason, note, refunds per method (positive), password |
| `SaleReturn` / `SaleReturnLine` / `CreateSaleReturnResult` | A return (folio per branch, `total` value, `refund` money given back) and the sale after it; GET /pos/sale/:saleId/returns lists them |
| `saleReturnLineValue(item, quantity)` | A line's share of its amount, the last units take the rest (the rule of `SALES_CreateReturn`) |
| `saleRefundAmount(sale, value)` | Money given back: `min(value, max(0, totalPaid - (total - value)))` |
| `SALE_STATUS_PARTIALLY_RETURNED` (40104), `SALE_STATUS_RETURNED` (40105) | External statuses set by returns |

### `src/entities/sale-report.ts` (v4.3.0)
| Export | Notes |
|---|---|
| `SaleSummaryIncomeByPaymentMethod` | Income aggregated by payment method for a period |
| `SaleSummaryReport` | Monthly branch summary (GET /pos/sale/report/summary) |
| `ProductSoldByBranchReportItem` | Row of the products-sold-by-branch report: per-branch/product quantity, revenue, current stock, and `unitCost`/`totalCost`/`lastPurchaseDate`/`supplierId`/`supplierName` from the latest purchase on or before the range end, all null when never bought; `averagePrice` (price charged per unit) and `supplierOptions` (every supplier's latest price, cheapest first) (v4.25.0) (GET /pos/sale/report/products-sold) |
| `ProductsSoldReportFilters` | Query filters for the products-sold report (date range, branchId, categoryId, inStockOnly) |

### `src/entities/production-recipe.ts` (v4.13.2)
| Export | Notes |
|---|---|
| `ProductRecipe` | A finished product's bill of materials: own `lines` + the grouper's `inheritedLines` (variation recipes are additive) (GET/PUT /production/recipe/:productId) |
| `ProductRecipeLine` | One insumo and its quantity per finished unit |
| `ProductRecipeSummary` | List row of a base recipe — grouper or standalone product, with `variationRecipeCount` rolled up from its variations (GET /production/recipe) |
| `SaveProductRecipeRequest` / `SaveProductRecipeLine` | Body of PUT /production/recipe/:productId; empty `lines` clears the recipe |

### `src/entities/purchase-order-preview.ts` (v4.19.0)
| Export | Notes |
|---|---|
| `PurchaseOrderPreviewParameters` | Tunable inputs of the replenishment formula (coverage days, lead time, periods, safety factor, minimum stock of active products, on-order window) |
| `PurchaseOrderPreviewQuery` | Query of GET /purchasing/order-preview: `branchId` + optional parameters, `categoryId`, `supplierId`, `asOfDate` |
| `PurchaseOrderPreview` | Suggested orders grouped by supplier, products without supplier, dead stock and totals |
| `PurchaseOrderPreviewSupplierOrder` / `PurchaseOrderPreviewTotals` | One supplier's suggested order and its totals |
| `PurchaseSuggestionLine` | Per product: sales per period, forecast, safety stock, target, on hand/on order, suggested quantity, cost and flags |
| `PurchaseSupplierCost` / `PurchaseSuggestionFlag` | Latest purchase cost per supplier; line warnings |

### `src/entities/purchase-order.ts` (v5.26.0)
### `src/entities/purchase-order.ts` (v5.16.1)
| Export | Notes |
|---|---|
| `PurchaseOrderCreateRequest` / `PurchaseOrderUpdateRequest` / `PurchaseOrderLineInput` | Body of POST /purchasing/orders and PUT /purchasing/orders/:id (lines in purchased units, cost per purchased unit before taxes, null = no price) |
| `PurchaseOrderListQuery` / `PurchaseOrderListStatus` | Query of GET /purchasing/orders (`open`, `received`, `cancelled`, branch, supplier, saved between) |
| `PurchaseOrderSummary` / `PurchaseOrderStatus` | List row: folio, supplier, branch, dates, derived status (`sent`, `partial`, `received`, `closed`, `cancelled`), `late`, totals |
| `PurchaseOrder` / `PurchaseOrderLine` / `PurchaseOrderExpense` | One order with ordered / received / pending per product (inventory units) and the expenses that received it |
| `PurchaseOrderRef` | The oldest open order waiting for a product: `PurchaseSuggestionLine.openOrder` |

### `src/http/api-response.ts`
| Export | Notes |
|---|---|
| `ResponseCode` | Enum of application response codes |
| `HttpApiResponse<T>` | Single-item response envelope |
| `HttpQueryResponse<T>` | List response envelope (new — was implied by FE's BaseRepository) |

### `src/utils/person.utils.ts`
| Export | Notes |
|---|---|
| `formatPersonFullName` | Shared full-name composition for BE/FE (accepts `undefined`, yielding `''`) |
| `normalizeText` | Safe trim helper for optional text inputs |
| `normalizeOptionalDate` | Parses optional date-like values to `Date \| undefined` |
| `normalizeOptionalPositiveInt` | Shared positive integer parser/validator |

### `src/utils/customer.utils.ts`
| Export | Notes |
|---|---|
| `formatCustomerDisplayName` | Trade name for a BUSINESS customer, person full name otherwise — use instead of `formatPersonFullName(customer.person)`, which renders empty for businesses |
| `isBusinessCustomer` | `customerType === CustomerType.BUSINESS` predicate |

### `src/utils/address.utils.ts`
| Export | Notes |
|---|---|
| `formatAddress` | Shared compact address formatter |
| `normalizeAddress` | Shared address normalization helper |
| `getCountryCodeFromName` | Country name → `CountryCodes` mapping |
| `areAddressesSimilar` | Approximate duplicate-address detection helper |

---

## Migration Strategy

Both repos use a **re-export wrapper** approach:
- Model files in BE/FE import from `@ocramsoft/models` and re-export
- Existing imports in the rest of each codebase remain unchanged
- BE/FE-specific extensions (extra fields, stricter id, Firestore types) stay local

This minimizes the diff and avoids touching controllers, services, repositories.

---

## BE File Changes

| File | Change |
|---|---|
| `package.json` | Added `@ocramsoft/models` to `dependencies` |
| `src/models/nosql.model.ts` | Import+re-export `BaseEntity`, `SimpleEntity` from shared; keep Firestore types |
| `src/models/address.ts` | Import+re-export `IAddress`, `IAddressCountry`, `IAddressState`, `CountryCodes`, `CommonCountries` from shared; keep `validateZipCodeByCountry` locally |
| `src/types/http-response.types.ts` | Import+re-export `HttpApiResponse`, `ResponseCode` from shared; add `HttpQueryResponse` |
| `src/modules/person/models/person.model.ts` | Re-export `Person` from shared |
| `src/modules/user/models/user.model.ts` | Import `UserRole` enum from shared; keep BE-specific `UserResponse`, `User`, request DTOs |
| `src/modules/branch/models/branch.ts` | Import shared `Branch`, extend with BE fields (`code`, `coordinates`, `configuration`) |
| `src/modules/customer/models/customer.ts` | Import shared `Customer`, `CustomerType`; extend with BE fields |
| `src/modules/product/models/product.ts` | Import shared base types; extend `ProductCategory` and `Product` with BE fields; re-export shared `ProductImage` (local dup removed, v2.6.0) |
| `src/modules/stock/models/stock.ts` | `IStockItem` now extends shared `StockItem` + BE-only `locationId?`; `StockMovement`/`StockOperationType`/`StockValidation*` stay local (v2.6.0) |
| `src/modules/stock/models/stock-location.ts` | `StockLocation` extends shared `StockLocation`, narrows `locationTypeId` to required `number` (v2.6.0) |

## FE File Changes

| File | Change |
|---|---|
| `package.json` | Added `@ocramsoft/models` to `dependencies` |
| `src/app/models/entities.ts` | Import `BaseEntity` from shared; re-export with `id: string` (narrowed to required) |
| `src/shared/models/named-item.model.ts` | Re-export `NamedItem` from shared |
| `src/shared/models/address-state.model.ts` | Re-export `AddressState` from shared |
| `src/shared/models/addresses.models.ts` | Import `Address` from shared; extend with `id: string` |
| `src/shared/models/person.models.ts` | Re-export `Person`, `Sexo` from shared |
| `src/auth/models/user.model.ts` | Import shared `User`; extend with FE fields; rename `UserRole` interface to `RoleRecord` |
| `src/app/system/models/branch.model.ts` | Import shared `Branch`; extend with FE fields |
| `src/app/customers/models/customer.models.ts` | Import shared `Customer`; extend with FE-specific fields |
| `src/app/products/models/product.models.ts` | Import shared base types; extend with FE-specific fields; re-export shared `ProductImage` (local dup + `description`/`mainImageUrl`/`images` removed, v2.6.0) |
| `src/app/stock/models/index.ts` | `StockItem`/`StockLocation` extend shared types; FE keeps `BaseStockItem`, `StockMovement`, `NoStockProduct`, `LocationListResponse` local (v2.6.0) |

---

## Adding New Models (Quick Reference)

See `CLAUDE.md` for full instructions.

1. Add to `src/entities/{name}.ts`
2. Export from `src/index.ts`
3. Run `npm run build` in this repo
4. Import in BE/FE consumer(s)
5. Bump version: patch (new file), minor (new field), major (breaking)

---

## Evaluated but Kept Local (v2.6.0 Tier-1 review)

These Tier-1 candidates were diffed BE↔FE and deliberately **not** promoted — no clean shared superset exists, or the guardrails apply.

| Candidate | Why it stays local |
|---|---|
| `StockMovement` | BE shape is a write-command DTO (`{ productId, quantity, locationId? }`); FE shape is a transfer view-model (`extends StockItem { fromLocationId?, toLocationId? }`). Disjoint beyond `quantity`. Command/DTO guardrail → both stay local. |
| `StockOperationType` (enum) | Used only by BE stock repos/services; no FE consumer. |
| `StockValidationItem` / `StockValidationResult` / `IStockItem` extra fields | BE validation/repo-only shapes; not dual-consumed. |
| Optica mica catalog (`TipoMica`/`OpticaMicaTipo`, `MaterialMica`, `TratamientoMica`, price shapes) | Not the same shape across repos: BE (MSSQL) uses English field names + price-detail recordsets (`name`, `tipoMica: string\|null`, `tipoMicaId`); FE (Firebase legacy) uses Spanish names + `keyFB` Firebase keys (`nombre`, `tipoMica: number`, `tipoMicaID`). Field-name + type conflicts and Firebase document shapes → guardrail (Firestore shapes stay local). No clean superset. |
| `CustomerSearchFilters` | Disjoint field sets — BE `{ customerType?, isActive?, searchTerm?, hasAddress?, ageRange? }` vs FE `{ phone?, name?, email? }`. Filter/query shape, not identical/superset → kept local per the customer rule. |
| Lock `Device` / `DeviceLock` | No common identity field (BE `DeviceLock` keys off `BaseEntity.id`; FE `Device` keys off `uuid` with no `id`). BE shape carries a behavior method `isLocked()` + lock-domain fields; FE is a 3-field read view with response wrappers. Overlap (`model`, `status`) too thin to justify a shared entity. BE `IDeviceLock`/`DeviceLogs` and FE `DeviceListResponse`/`OTPResponse` stay local regardless. |

### `src/entities/vet-settings.ts` (v4.29.0)
| Export | Notes |
|---|---|
| `VisitTypeSetting` | Visit type with per-account settings: `id, name, isGlobal, enabled, order, productId, durationMinutes` |
| `UpdateVisitTypeSettingRequest` | Body of PUT /veterinarian/settings/visit-types/:id |
| `CreateVisitTypeRequest` | Body of POST /veterinarian/settings/visit-types (private type) |
| `TestTypeSetting` | Test type with per-account settings: `id, name, enabled, order, internalProductId, externalProductId` |
| `UpdateTestTypeSettingRequest` | Body of PUT /veterinarian/settings/test-types/:id |
| `SpeciesSetting` | Species with per-account settings: `id, name, enabled, order` |
| `UpdateSpeciesSettingRequest` | Body of PUT /veterinarian/settings/species/:id |
| `TimeZoneOption` | IANA time zone option for branch picker: `id, iana, name` |

### `src/entities/branch.ts` (v4.29.0 update)
| Export | Notes |
|---|---|
| `Branch.timeZone?` | IANA time zone string added to the existing Branch interface (optional, backward compatible) |

### `src/entities/branch.ts` (v4.61.0 update)
| Export | Notes |
|---|---|
| `Branch.razonSocialId?` | Billing razón social the branch invoices and receives expenses with (`GET /issuers` id); `null` = the account's primary one |

### `src/entities/stock-lot.ts` (v4.39.0, lots and expiry)
| Export | Notes |
|---|---|
| `StockLotStatus` | `'valid' \| 'expiring' \| 'expired' \| 'no-expiry'`; `expiring` = within the account's alert days |
| `StockLot` | A lot of a product: `id` (PublicId), `productId`, `code`, `expirationDate?` (`yyyy-MM-dd`, `null` = no expiry), `supplierId?` |
| `StockLotBalance` | `StockLot` + `locationId`, `quantity`, `status`, `daysToExpiry?`, display names (`productName?`, `categoryName?`, `branchName?`) |
| `StockLotDetail` | A lot with its `productName` and per-location `balances` |
| `StockLotMovement` | One movement of a lot: `id, dateTime` (ISO UTC), `movementTypeId, movementType, quantity, reference, locationId`, `locationName?`, `userName?` |
| `LotRef` | Lot on a stock operation: `lotId?` or `lotCode?` + `expirationDate?` |
| `LotQuantity` | Quantity of one lot on a purchase line: `lotCode, expirationDate?, quantity` |
| `ExpiredLotWarning` | An expired lot a sale consumed: `productId, productName?, lotId, lotCode, expirationDate, quantity` |
| `InventoryConfig` | Account inventory settings: `expiryAlertDays` (default 30) |

### Lot fields on existing types (v4.39.0, all optional)
| Type | Fields |
|---|---|
| `ProductCategory` (`product.ts`) | `lotControl?`, `manualLotSelection?`, `expiryAlertDays?` (`null` = account default) |
| `Product` (`product.ts`) | `lotControl?`, `manualLotSelection?` |
| `StockItem` (`stock.ts`) | `lotControl?`, `manualLotSelection?`, `unassignedQuantity?`, `nextExpirationDate?`, `expiryStatus?` |
| `SaleOrderItem` (`sale-order.ts`, the item type of `CreateSaleRequest.items`) | `lotId?`; `lotCode?`, `lotExpirationDate?` (4.59.0): a lot typed by hand, read only without `lotId` |
| `HealthRecordApplication`, `CreateHealthApplicationRequest`, `UpdateHealthApplicationRequest` (`health-record.ts`) | `lotId?` (`string \| null`) |

### Prescriptions, simple (v4.59.1, `prescription.ts`, new file)
| Type | Notes |
|---|---|
| `PrescriptionDoseUnit`, `PRESCRIPTION_DOSE_UNITS`, `PRESCRIPTION_DOSE_UNIT_LABELS` | `RecetaDetalle.Unidad` codes without accents (`ml`, `tableta`, `capsula`, `mg`, `gota`, `aplicacion`, `sobre`, `pieza`); the labels carry the accents |
| `PrescriptionLine` | One medicine (`RecetaDetalle`): `productId` null when typed by hand; `dose` + `doseUnit` together, else `instructions`; `routeId` from `AdministrationRoute` (`routeName` / `routeAbbreviation` read only) |
| `Prescription` | `Receta` + its lines; `id` PublicId, `petId`/`recordId`/`branchId` ids as strings, `status` `issued` / `annulled`; `data` (print snapshot) only on GET one and the issuing POST |
| `IssuePrescriptionRequest` | `POST /veterinarian/pets/:petId/prescriptions` |
| `AnnulPrescriptionRequest` | `POST /veterinarian/prescriptions/:id/annul` |
| `AdministrationRoute` (`administration-route.ts`) | Platform catalog `CatViaAdministracion` (`GET /veterinarian/administration-routes`): `id`, `code`, `name`, printed `abbreviation`, `isActive`. Prescriptions use it first; applications, euthanasia and controlled dispensing will move to it |

### Dose formulary and catalog diagnoses (v4.59.2, main line)
Same types as 4.61.0 (`controlled-medication.ts`), 4.63.0 (`dose-reference.ts`, `PrescriptionLine` origin fields) and 4.64.0 (`diagnosis.ts`) on the integration line, brought to main for the dose formulary release.
| Type | Notes |
|---|---|
| `ActiveIngredient`, `NomRiskGroup`, `CofeprisClass` and the rest of `controlled-medication.ts` (new file) | Global active ingredient catalog; `riskGroup` `null` = not controlled. The dispensing types ride along unused until the controlled-medication release |
| `dose-reference.ts` (new file) | `DoseReference`, `ProductActiveIngredient(Input)`, `ProductActiveIngredientsResult`, `DoseRecommendation`, `DoseSuggestion(Reason)`, … |
| `diagnosis.ts` (new file) | `Diagnosis`, `RecordDiagnosis`, `RecordDiagnosisInput`, `DiagnosisKind` |
| `PrescriptionLine` | `doseReferenceId?`, `catalogVersion?`, `doseModified?` |

Also in 4.63.0: `ActiveIngredient.riskGroup` may be `null` (non-controlled ingredients); `PrescriptionLine` gains optional `doseReferenceId`, `catalogVersion`, `doseModified`.

In 5.16.0 (formatted instructions): `PRESCRIPTION_GENERAL_INSTRUCTIONS_MAX_LENGTH` (4000, `Receta.IndicacionesGenerales nvarchar(4000)`) and `PRESCRIPTION_LINE_INSTRUCTIONS_MAX_LENGTH` (1000, `RecetaDetalle.Indicaciones nvarchar(1000)`). `generalInstructions` and a line's `instructions` are reduced Markdown, plain text on the wire: bold `**`, italic `*`, underline `++`, `-` and `1.` lists.

### Diagnosis catalog (v4.64.0, `diagnosis.ts`, new file)

| Type | Notes |
|---|---|
| `DiagnosisKind` | `presumptive` / `definitive` (`ExpedienteClinicoDiagnostico.Tipo` 1 / 2) |
| `Diagnosis` | Global `CatDiagnostico` row from `GET /veterinarian/diagnoses` (search by name or synonym, `matchedSynonym`) |
| `RecordDiagnosis`, `RecordDiagnosisInput` | `GET`/`PUT /veterinarian/records/:recordId/diagnoses`: several per consultation; the free-text diagnosis stays |

### Service charges (v4.65.0, `service-charge.ts`, new file)

| Type | Notes |
|---|---|
| `ChargedServiceKind` | `consultation` / `application` / `test` (health record, health application, medical test) |
| `ChargedServiceRef` | `{ kind, id }`; `id` = the id the API already exposes for the service. Sent on `SaleOrderItem.sources` (new optional field) |
| `ServiceChargeStatus` | `charged` (linked to a sale that is not cancelled) / `waived` («Sin cargo» with a reason) / `pending` |
| `ServiceChargeEntry` | `GET /veterinarian/pets/:petId/charges` and `GET /veterinarian/pending-charges?customerId=`: one tracked service with its product, quantity, state, sale (PublicId + folio + balance flag) and, for applications, the lot |
| `WaiveServiceChargeRequest` | `POST /veterinarian/charges/waive` (elevated roles) |

Services dated before the account's start date (`CuentaConfiguracion` key `cobro-servicios`) are not tracked and have no entry.

### Lab result trends (v4.66.0, `medical-test.ts`)

| Type | Notes |
|---|---|
| `PetLabResultEntry` | `GET /veterinarian/pets/:petId/lab-trends`: one complementary test (id, date, type) with its numeric `MedicalTestValue[]` (species range, `outOfRange`), newest test first; drafts left out. `date` is anchored like `MedicalTest.date` |
In 5.15.3 (formatted instructions, main line; 5.16.0 on integration): `PRESCRIPTION_GENERAL_INSTRUCTIONS_MAX_LENGTH` (4000, `Receta.IndicacionesGenerales nvarchar(4000)`) and `PRESCRIPTION_LINE_INSTRUCTIONS_MAX_LENGTH` (1000, `RecetaDetalle.Indicaciones nvarchar(1000)`). `generalInstructions` and a line's `instructions` are reduced Markdown, plain text on the wire: bold `**`, italic `*`, underline `++`, `-` and `1.` lists.

### Studies linked to a consultation (v4.67.0, optional)

`UpdateMedicalTestRequest.healthRecordId?: number | string | null`: links a study (prueba complementaria) to another active consultation of the same patient after it was created; `null` unlinks it, left out keeps it. `CreateMedicalTestRequest.healthRecordId` already existed.

### Category features (v4.59.7, main line, `product.ts`)

| Type | Notes |
|---|---|
| `CategoryFeature` | `activeIngredients` / `riskGroup` / `presentations` (SQL `CatFuncionCategoria.Clave` `PRINCIPIO_ACTIVO` / `CONTROL_SANITARIO` / `PRESENTACIONES`; the gateway maps them) |
| `ProductCategory.features?` | Features the category uses, on every category read |
| `CategoryFeaturesInput` | `PUT /products/categories/:id/features` (elevated roles): replaces the list. Saving non-empty data for a section whose feature is off answers 409 `CATEGORY_FEATURE_DISABLED`; clearing is always allowed |

### Account features (v4.59.9, `account-features.ts`, new file)

| Type | Notes |
|---|---|
| `AccountFeaturesConfig` | Settings key `features` (`GET/PUT /config/features`, also in `GET /config`). `onlineStore`: the account uses the online store; off hides every store reference in the web (product switch, «En línea» tag and filter, Meta export) and the Meta export answers 404. `onlineStoreAvailable` (read-only): false in the pool, where `onlineStore` is always false. `cashSessions` (5.9.0 on main, 5.8.0 on integration, optional, absent = on): «corte de caja»; off, the web opens the cashier's session on its own at $0 and never asks to close it. `orderNotificationEmails` (5.16.0, optional): addresses e-mailed when the online store receives an order; empty = none |
| `SaveAccountFeaturesConfigRequest` | `PUT /config/features` body (ADMIN); only the fields sent change, at least one |

### Active ingredient suggestions (v4.59.10, main line, `dose-reference.ts`)

| Type | Notes |
|---|---|
| `ActiveIngredientSuggestionSource` / `ActiveIngredientSuggestionStatus` | `catalog` / `ai`; `pending` / `accepted` / `rejected` (SQL `ProductoSugerencia.Origen` / `Estado` 0-1-2) |
| `ActiveIngredientSuggestionLine` | Proposed ingredient; `activeIngredientId` `null` when the name is not in the catalog; `concentrationUnit` is `ConcentrationUnit` |
| `ActiveIngredientSuggestion` | `GET /products/active-ingredient-suggestions?status=`: product, category, current and suggested inventory unit, confidence (0-1), lines |
| `AcceptActiveIngredientSuggestionInput` | `POST /products/active-ingredient-suggestions/:id/accept`: `ingredients` (`ProductActiveIngredientInput[]`, same as `PUT /products/:id/active-ingredients`) + optional `inventoryUnit` (left out = unchanged) |
| `GenerateActiveIngredientSuggestionsResult` | `POST /products/active-ingredient-suggestions/generate`: `{ created, unmatched }` |

A suggestion never writes `ProductoPrincipioActivo` or the inventory unit by itself; only accepting it does, through the existing saves.

### Access claims and permission codes (v4.60.0, `auth/`, new folder)

| Type | Notes |
|---|---|
| `Module`, `Feature`, `Permission`, `RoleTemplate` (+ `ModuleCode`, `FeatureCode`, `PermissionCode`, `RoleTemplateCode`) | `auth/permissions.ts`, **generated** by `SQL_Scripts/scripts/permisos_catalogo.py --ts` from `databases/SIOS_AUTH/catalogo/permisos.json` (the same source as the SIOS_AUTH seed). Never edit by hand |
| `SENSITIVE_PERMISSIONS` | Permissions flagged `sensible` in the catalog (highlighted in the role editor) |
| `AccessClaims` | The access token's `mods`, `perms`, `feats`, `beta` (auth service, `SYS_GetAccesoUsuario`). Plain `string[]`: the database can hold codes newer than the package |
| `readAccessClaims`, `hasAccessClaims`, `hasPermission` (any-of), `hasModule`, `hasFeature`, `isBeta` | Pure helpers shared by the gateways and the web |

### Password reset and verification codes (v4.62.0, `auth/password-reset.ts`)

| Type | Notes |
|---|---|
| `PasswordResetRequest`, `PasswordResetStarted` | `POST /auth/password-reset` (auth service): always 202, blind for users that can't recover |
| `VerificationConfirmRequest`, `VerificationConfirmed` | `POST /auth/verifications/:requestId/confirm`, any purpose of the SIOS_AUTH engine; `token` only for purposes with a last step |
| `PasswordResetCompleteRequest` | `POST /auth/password-reset/complete` (204) |
| `VerificationErrorCode` | The `errorCode` values of a refused step |

### User access by e-mailed link (v4.68.0, optional)

| Type | Notes |
|---|---|
| `User.email`, `emailConfirmed`, `pendingEmail`, `access` (`UserAccess`), `invitationExpiresAt` | The linked e-mail (where access links go; login stays by `userName`) and how the user gets in |
| `CreateUserRequest`, `UpdateUserRequest` (`entities/user.ts`) | `POST /users` with `email` + `access` (`invite` / `password`); `PUT /users/:id` with `email` |
| `AccessLinkSent`, `PasswordResetLinkRequest`, `UserAccessErrorCode` (`auth/user-access.ts`) | Admin invitation, reset link and e-mail confirmation endpoints |
| `VerificationPeek`, `VerificationLinkPurpose` | `GET /auth/verifications/:requestId`, read only, for the page a link opens |

### AI interpretation of numeric studies (v5.10.0, new type)

`MedicalTestAiInterpretation`: answer of `POST /veterinarian/tests/:testId/ai-interpretation` (draft `interpretation`, `recommendations`, `warnings`, `model`, `diagnosisReview`). The diagnosis review of both AI endpoints now also weighs the consultation's catalog diagnoses (`RecordDiagnosis`), not only the free-text diagnosis.

### Team members linked to users (v5.7.0, `staff.ts`, new file)

| Type | Notes |
|---|---|
| `StaffMember` | `GET /staff` (gateway): an account user (auth service) joined to what the clinic database links to it: professional data (`ProfesionalSalud`), its own agenda (`RecursoAgenda` Clase PROFESIONAL) and hours. `userPublicId` `null` = a PROFESIONAL agenda with no user (from before); `isSelf` = the signed-in user |
| `StaffFunction` | `vet` → role `veterinarian`, `groomer` → `groomer`, `reception` → `receptionist`, `other` → `otherRole` |
| `StaffProfessional`, `StaffAgenda`, `StaffHoursRange` | `StaffAgenda.kind` is the agenda kind (`AppointmentResourceKind`: a groomer's is `grooming`, a vet's `consultation`; v5.12.0); a lunch break is two ranges on one day; `day` 1 = Monday |
| `StaffAccess` | Same values as `UserAccess` |
| `StaffCreateRequest`, `StaffUpdateRequest` | `POST /staff`, `PUT /staff/:userPublicId`, `PUT /staff/me`; `userPublicId` on a create retries after the user step succeeded |
| `StaffSaveResult`, `StaffStepResult`, `StaffStepId` | Per-step result of a save (`user`, `reference`, `professional`, `agenda`, `hours`) |

### «Arma tu clínica» contract (v5.11.0–5.14.0, `clinic-setup.ts`, new file)

| Type | Notes |
|---|---|
| `ClinicSetupTemplate`, `ClinicKindTemplate`, `ClinicSpecialtyTemplate`, `ClinicSetupGroupTemplate`, `ClinicSetupTemplateItem` | GET /veterinarian/settings/clinic-setup/template: clinic kinds, specialties (`estetica` since 5.13.0) and the catalog groups the wizard proposes |
| `ClinicSetupRequest`, `ClinicSetupItemInput` | POST /veterinarian/settings/clinic-setup; `pricesIncludeTax?` (5.14.0): `true` = the captured prices include IVA, the gateway stores them before tax and saves the POS flag |
| `ClinicSetupResult`, `ClinicSetupStepResult`, `ClinicSetupStepId` | Per-step result of applying the setup |
| `ClinicSetupFacts` | GET /veterinarian/settings/clinic-setup: what the clinic already has, to prefill the wizard |

### Consultation dictation (v5.15.0, `health-record.ts`)

| Type | Notes |
|---|---|
| `HealthRecordFileKind` | `MedicalTestFileKind \| 'audio'`; `HealthRecordFile.kind` widened to it (an FE `switch` on the kind needs an `audio` case) |
| `HealthRecordFile` | Optional audio fields: `durationSeconds`, `ownerNotified`, `hasTranscript`, `availableUntil` (bytes deleted after `CONSULT_DICTATION_RETENTION_DAYS`, the transcript stays) |
| `UploadConsultDictationFields` | Multipart fields of `POST /veterinarian/records/:recordId/dictations` (`file` + `durationSeconds`, `ownerNotified` = true) |
| `ConsultDictationDraft` | `POST …/dictations/:fileId/ai-draft`: transcript + form fields + attribute `values` (`MedicalTestAiSuggestion`) as a draft the vet reviews; never a prescription |
| `ConsultDictationTranscript` | `GET …/dictations/:fileId/transcript` |
| `CONSULT_DICTATION_RETENTION_DAYS` (90), `CONSULT_DICTATION_DEFAULT_MAX_MINUTES` (30) | Constants shared by gateway and web |

### Cancelled medical tests (v5.17.0, `medical-test.ts`)
### Cancelled medical tests (v5.17.0; main twin v5.15.1, `medical-test.ts`)

| Type | Notes |
|---|---|
| `MedicalTest.cancellation` | Optional `MedicalTestCancellation` (`cancelledAt`, `reason`, `note`, `cancelledBy`); only reads that ask for cancelled studies return them |
| `MedicalTestCancellationReason` | `ordered_by_mistake`, `duplicate`, `owner_declined`, `unsuitable_sample`, `other` (needs a note) |
| `CancelMedicalTestRequest` | Body of `POST /veterinarian/tests/:testId/cancel` |

### Live dictation transcript (v5.18.0, `health-record.ts`)
### Live dictation transcript (v5.18.0; main twin v5.15.2, `health-record.ts`)

| Type | Notes |
|---|---|
| `ConsultDictationLiveFields` | Multipart fields of `POST /veterinarian/records/:recordId/dictations/live-transcript` (`file` = a self-contained piece, `ownerNotified` = true, optional `previous` text) |
| `ConsultDictationLiveTranscript` | Its response: `text` of the piece; nothing is stored |
| `ConsultDictationDraftRequest` | Optional body of `…/ai-draft`: `transcript` made while recording; the draft reads it instead of the audio and stores it |
| `CONSULT_DICTATION_LIVE_MAX_BYTES` (4 MB) | Largest piece |

### Prescription wording AI (v5.18.1, `prescription.ts`)
### Prescription wording AI (v5.18.1 integration, v5.15.4 main, `prescription.ts`)

| Type | Notes |
|---|---|
| `PrescriptionWordingField` | `'general'` \| `'line'` |
| `PrescriptionWordingMedicine` | Medicine as context (name, dose, unit, every hours, days) |
| `ImprovePrescriptionWordingRequest` | Body of `POST /veterinarian/prescriptions/instructions/improve`: `field`, `text` (reduced Markdown), `species`, `weightKg`, `medicine` / `medicines`, `previous` (for «Otra versión») |
| `ImprovePrescriptionWordingResponse` | `text` (reduced Markdown) and the `numbers` it kept, the same as the original's |

### Diagnosis on the prescription (v5.19.0, `prescription.ts`)
### Diagnosis on the prescription (v5.19.0 integration, v5.15.4 main, `prescription.ts`)

| Field | Notes |
|---|---|
| `Prescription.diagnosis?`, `printDiagnosis?` | The diagnosis printed under the patient (`Receta.Diagnostico`) and whether the sheet shows it (`ImprimirDiagnostico`, default true) |
| `IssuePrescriptionRequest.diagnosis?`, `printDiagnosis?` | Same, when issuing |
| `PRESCRIPTION_DIAGNOSIS_MAX_LENGTH` (1000) | Longest diagnosis |

### Pet entity (v5.21.0, `pet.ts`, new file)
### Purchase presentations (v4.60.0 integration, v5.15.5 main, all optional)

| Type | Notes |
|---|---|
| `ProductPresentation` (`product.ts`) | A unit a product is bought in: `id` (PublicId), `name`, `factor` (inventory units per presentation), `isDefault`, `isActive` |
| `SaveProductPresentationRequest` (`product.ts`) | Create/update body: `name`, `factor`, `isDefault?` (true clears the previous default) |
| `PresentationRef` (`purchase-order-preview.ts`) | `{ id, name, factor }` reference to a presentation |
| `PurchaseSuggestionLine` | `inventoryUnit?`, `defaultPresentation?: PresentationRef \| null`; `onOrder` is in inventory units |
| `PurchaseSupplierCost` | `presentation?: PresentationRef \| null` (latest purchase line); `unitCost` is per inventory unit |

Expense (Gasto / GastoProgramado) line types are not shared here; their presentation fields live in the gateway and web.

### Pet entity (v5.21.0; main twin v5.15.7, `pet.ts`, new file)

Moved from the gateway (`veterinarian/models/pet.ts`) and the web (`veterinarian/models/pet.models.ts`), which each had a copy that had drifted.

| Export | Notes |
|---|---|
| `Pet` | The wire shape: `id: string` (PublicId), dates as `yyyy-MM-dd` strings, `reproductiveStatusId: ReproductiveStatus \| null`. The gateway widens `id` (optional on partial rows) and `dateOfBirth` (`Date` from the driver) locally |
| `PetOwner` | `personId`, name parts, `isPrimary`, `phone`, `contactId` (`Contacto.PublicId`) |
| `PetSearchResult` | `Pet` + `owner?: PetOwner \| null`; replaces both consumers' `PetSearchOwner`, which only redeclared `contactId` |
| `Species` | `{ id: number; name }` |
| `Breed` | `{ id: number; name; speciesId }` |
| `PET_MICROCHIP_PATTERN`, `PET_TATTOO_MAX_LENGTH` (30), `PET_CAUSE_OF_DEATH_MAX_LENGTH` (500) | Column limits of `Mascotas` |

### Clinical limits shared by both consumers (v5.21.0)
### Clinical limits shared by both consumers (v5.21.0; main twin v5.15.7)

| Export | File | Notes |
|---|---|---|
| `VACCINATION_RECORD_TYPE_ID` (4), `DEWORMING_RECORD_TYPE_ID` (5), `APPLICATION_RECORD_TYPE_IDS` | `health-record.ts` | Legacy application record types, never created or offered |
| `HEALTH_RECORD_FINAL_DIAGNOSIS_MAX_LENGTH` (1000), `HEALTH_RECORD_FILE_DESCRIPTION_MAX_LENGTH` (200) | `health-record.ts` | |
| `CLINICAL_CASE_TITLE_MAX_LENGTH` (200), `CLINICAL_CASE_DIAGNOSIS_MAX_LENGTH` (1000), `CLINICAL_CASE_OUTCOME_MAX_LENGTH` (500) | `clinical-case.ts` | |
| `MEDICAL_TEST_CANCELLATION_NOTE_MAX_LENGTH` (300) | `medical-test.ts` | |

### Current user among the professionals (v5.23.0; main twin v5.15.8, `pet-record.ts`)

`VetProfessional.isCurrentUser?: boolean`: set by `GET /veterinarian/professionals` on the signed-in user's row, so a client can preselect them (the session's user id is a PublicId; professionals carry the numeric `userId`).

### Responsable sanitario from the team (v5.24.0)
### Responsable sanitario from the team (v5.15.10, main twin of 5.24.0)

| Export | File | Notes |
|---|---|---|
| `CompanyConfig.vetUserId?` | `company-config.ts` | PublicId of the team member chosen as responsable sanitario; `PUT /config/company` accepts only an active member with the `vet` function and a cédula, `null` clears it |
| `CompanyConfig.vetResponsible?`, `CompanyVetResponsible`, `CompanyVetResponsibleProblem` | `company-config.ts` | Read-only resolution: the chosen member or the only eligible one (`chosen: false`); `problem` when the chosen one stopped qualifying. `vetName` / `vetLicense` are served from it when it qualifies |
| `ClinicSetupFacts.vetResponsible?`, `activeStaffCount?`, `licensedVetCount?` | `clinic-setup.ts` | «Tus médicos y su cédula» is done with a responsable; the counts let «Primeros pasos» ask whether the user works alone |

### Products added by hand to the purchase suggestion (v5.25.0; main twin v5.15.9, `purchase-order-preview.ts`)

`PurchaseOrderPreviewQuery.productIds?: number[]` (query `productIds=1,2,3`) and the `'added'` `PurchaseSuggestionFlag`: a product the user added is computed like the rest whatever the category filter, and its suggested quantity is at least one presentation (one unit without one).

### Products added by hand to the purchase suggestion (v5.15.11; integration v5.25.0, `purchase-order-preview.ts`)

`PurchaseOrderPreviewQuery.productIds?: number[]` (query `productIds=1,2,3`) and the `'added'` `PurchaseSuggestionFlag`: a product the user added is computed like the rest whatever the category filter, and its suggested quantity is at least one presentation (one unit without one).

### Controlled medication cut 1 (main twin v5.15.12, all optional)

| Type | Notes |
|---|---|
| `Product.riskGroup` / `activeIngredientId` / `activeIngredientName` | Sanitary control of the product (`PUT /products/:id/risk-group`); `null` = not controlled |
| `SaleOrderItem.dispensing?: ControlledDispensingInput[]` | Controlled dispensing rows sent with a sale line; required on Group I |
| `VetProfessional.isCurrentUser` | Set by `GET /veterinarian/professionals` on the signed-in user's row, to preselect the prescriber |
| `SaleOrderItemDetail` | Sale line read with `details=true`, with `dispensing?: ControlledDispensing[]`; `SaleOrder.items` uses it |

## Breaking Change Log

| Change | Reason |
|---|---|
| `UserRole` interface in FE renamed to `RoleRecord` | Collided with `UserRole` enum from shared package |
| `BaseEntity.id` is now `id?: string` in shared | BE always had it optional; FE narrows back to required locally |
| `Address` gains `colonyId?`, `latitude?`, `longitude?` | BE had these fields; added to shared for completeness |
| `Sexo` enum is now shared | Was FE-only; BE now references it too via shared package |
| `SaleOrderSummary.customerId` is now `string \| null` (v4.0.0) | Customer IDs exposed by the API are now the contact's public GUID (`Contacto.PublicId`), never the internal numeric ID (IDOR/enumeration hardening). `Customer.id` and `CreateSaleRequest.customerId` were already `string` and now carry the GUID. |
| `SaleOrderSummary.id` documented as the sale's public GUID (v4.7.1) | Sale IDs exposed by the API are now the order's public GUID (`OrdenVenta.PublicId`), never the internal numeric ID (IDOR/enumeration hardening). The type was already `id?: string`, so this is a doc-only clarification — no consumer code change required. |

### Company fiscal data only from billing (v5.0.0, breaking)

| Type | Notes |
|---|---|
| `CompanyConfig` | `razonSocial`, `rfc`, `taxRegime` and `razonSocialId` removed: billing is the only fiscal record. Read `fiscal` instead |
| `CompanyFiscalIdentity` (new) | The main razón social in billing, filled in by the gateway on `GET /config/company` and `/config` |

### `src/entities/clinical-case-ai-analysis.ts` (v5.27.0)

| Type | Use |
|---|---|
| `ClinicalCaseAiAnalysis` | POST /veterinarian/cases/{publicId}/ai-analysis («Analizar caso»): summary, `treatmentResponses` (`CaseAiTreatmentResponse`, `outcome` improved \| no_change \| worse \| unknown), `diagnoses` (`CaseAiDiagnosis`, catalog `diagnosisId` or free text, `likelihood` high \| medium \| low), `missingTests` / `missingData` (`CaseAiSuggestion`), `limitedData`. Every item cites timeline events (`CaseAiEvidence`). Never medicines or doses; not stored. |

### Clinical case page in one read (v5.28.0, `clinical-case-timeline.ts`)

| Type | Use |
|---|---|
| `ClinicalCaseOverview` | GET /veterinarian/cases/{publicId}/overview: `case` (`ClinicalCaseDetail`), `progress` (`CaseProgress`) and `timeline` (`ClinicalCaseTimeline`) built from one read of the case and of its progress. The separate endpoints stay |

### Expected option of a test value (v5.29.0, `medical-test.ts`)
### Clinical case page in one read (v5.20.1, `clinical-case-timeline.ts`)

| Type | Use |
|---|---|
| `ClinicalCaseOverview` | GET /veterinarian/cases/{publicId}/overview: `case` (`ClinicalCaseDetail`), `progress` (`CaseProgress`) and `timeline` (`ClinicalCaseTimeline`) built from one read of the case and of its progress. It replaces the separate `/progress` and `/timeline` reads |

### Expected option of a test value (v5.20.2, `medical-test.ts`)

| Type | Use |
|---|---|
| `MedicalTestValue.normalOption` | Optional. The option a single-option study result is expected to hold (`CatAtributosSalud.OpcionNormal`, `NEGATIVO` on the rapid FIV / FeLV, 4Dx and Parvovirus / Distemper tests). The printed test report shows it as the reference and flags a different value |

### Accountant role (v5.33.0, `user.ts`, `auth/permissions.ts`)

| Type | Use |
|---|---|
| `UserRole.ACCOUNTANT` | `accountant`, «Contador»: the account's external accountant. Sees issued and received invoices and works on the monthly declaration; never stamps, cancels or touches seals, the e.firma or another module |
| `Permission.BILLING_DECLARATIONS_READ` / `_PREPARE` | Feature `billing.declarations`: see the monthly declarations; classify received invoices, adjust the fiscal profile and confirm a declaration (SIOS_AUTH `54_Upgrade_RolContador`) |

### Signature of a team member (v5.30.0, `staff.ts`)

| Type | Use |
|---|---|
| `StaffProfessional.signature` | Optional. The saved signature (data URL), only in GET /staff/{userPublicId}, so the edit screen opens with it; lists send just `hasSignature` |
| `StaffCreateRequest.professional.clearSignature` | Optional. On PUT, removes the saved signature. Without it, an omitted `signature` keeps the saved one |
### Clinical case AI analysis (v5.20.3, `clinical-case-ai-analysis.ts`)

| Type | Use |
|---|---|
| `ClinicalCaseAiAnalysis` | POST /veterinarian/cases/{publicId}/ai-analysis («Analizar caso»): summary, `treatmentResponses` (`CaseAiTreatmentResponse`, `outcome` improved \| no_change \| worse \| unknown), `diagnoses` (`CaseAiDiagnosis`, catalog `diagnosisId` or free text, `likelihood` high \| medium \| low), `missingTests` / `missingData` (`CaseAiSuggestion`), `limitedData`. Every item cites timeline events (`CaseAiEvidence`). Never medicines or doses; not stored. |

### Accountant role (v5.21.0, `user.ts`, `auth/permissions.ts`)

| Type | Use |
|---|---|
| `UserRole.ACCOUNTANT` | `accountant`, «Contador»: the account's external accountant. Sees issued and received invoices and works on the monthly declaration; never stamps, cancels or touches seals, the e.firma or another module |
| `Permission.BILLING_DECLARATIONS_READ` / `_PREPARE` | Feature `billing.declarations`: see the monthly declarations; classify received invoices, adjust the fiscal profile and confirm a declaration (SIOS_AUTH `54_Upgrade_RolContador`) |

### Grooming and bath visits (v5.34.0, `grooming.ts`, `pet-record.ts`)

| Type | Use |
|---|---|
| `GroomingStage` | Board column of a grooming visit: Waiting 1, InBath 2, Ready 3, Delivered 4, Cancelled 5 (`GROOMING_STAGE_LABELS`) |
| `GroomingBoard` | GET /grooming/board?branchId&date: the day's grooming appointments nobody was received for yet (`GroomingArrival`) and the visits (`GroomingServiceSummary`) |
| `GroomingService` | GET /grooming/services/{id}: alerts, authorizations, belongings, items, findings (`GroomingFinding`), photos (`GroomingFile`), stage times |
| `CreateGroomingServiceRequest` | POST /grooming/services (reception), with the signed waiver (`GroomingWaiverRequest`, stored as a consent of type 7) |
| `MoveGroomingStageRequest` / `FinishGroomingRequest` / `DeliverGroomingRequest` / `CancelGroomingRequest` | Bodies of the stage changes |
| `ConsentType.Grooming` | 7, «Estética y baño» |

### Vet tutor and pet search (v5.35.0, `vet-search.ts`)

| Type | Use |
|---|---|
| `VetOwnerPetSearchResult` | GET /veterinarian/search?q=: the vet screens' one search field in one call — `customers` (tutors, at most 50) and `pets` (at most 50, each with its primary owner) |
| `VetSearchType` | `phone` (digits only, 7 or more: tutors by phone, no pets) or `name` (tutors and pets by name) |

### Test type of attached files (v5.36.0, `medical-test.ts`)

| Type | Use |
|---|---|
| `MedicalTestFilesClassification` | POST /veterinarian/pets/{petId}/tests/classify-files: the AI reads the files (lab PDF, photos) before any test exists and says which test types each holds (`MedicalTestFileClassification.matches`, `MedicalTestFileMatch` with `enabled`, `confidence` high \| medium \| low, PDF `pages`, `reason`), plus the printed sample date and patient name (`patientNameMatches` is only a warning). Not stored |

### Vaccination and deworming reminders (v5.37.0, `vaccination-reminder.ts`)

| Type | Use |
|---|---|
| `VaccinationReminder` | GET /veterinarian/reminders: one per pet and kind (vaccine, rabies, dewormer), from the latest active application of that kind and its `nextApplicationDate`; with the primary tutor's phone, the pet's next appointment and the last notice |
| `ReminderNotice`, `ReminderNoticeResult`, `ReminderNoticeChannel` | What the team recorded: notified (WhatsApp / phone), applied elsewhere, no longer a patient, postponed |
| `CreateReminderNoticeRequest` | POST /veterinarian/reminders/notices: one notice for several applications (a tutor's pets) |
| `VaccinationReminderSettings` | GET/PUT /veterinarian/reminders/settings: days before the due date (default 7) and the clinic's WhatsApp text |

### Booking times in the branch zone (v5.38.0, `booking.ts`)

`BookingAvailabilityWeek.timeZone` and `BookingAppointment.timeZone` are optional. Each holds the IANA zone of the branch, for example `America/Tijuana`. The customer portal shows slot and appointment times in that zone, not in the device's zone. When the value is `null` or absent, the branch has no zone and the portal falls back to the device's zone.
