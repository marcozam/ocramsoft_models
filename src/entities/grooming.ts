/**
 * Grooming and bath service of one visit (ServicioEstetica): reception with a
 * check of the pet and a signed waiver, the day board, finishing with photos
 * and the hand-over. Served by /api/v1/grooming. Every datetime is an ISO 8601
 * UTC instant.
 */

/** The board column a grooming service is in. */
export enum GroomingStage {
  /** Received, waiting in a cage or about to go in. */
  Waiting = 1,
  /** Being bathed or groomed. */
  InBath = 2,
  /** Finished, waiting for the owner. */
  Ready = 3,
  /** Handed over to the owner. */
  Delivered = 4,
  Cancelled = 5,
}

export const GROOMING_STAGE_LABELS: Record<GroomingStage, string> = {
  [GroomingStage.Waiting]: 'En espera',
  [GroomingStage.InBath]: 'En baño',
  [GroomingStage.Ready]: 'Lista',
  [GroomingStage.Delivered]: 'Entregada',
  [GroomingStage.Cancelled]: 'Cancelada',
};

/** When a finding or a photo was taken. */
export enum GroomingMoment {
  /** At reception, before the service. */
  Reception = 1,
  /** During the bath. */
  During = 2,
  /** The finished look. */
  Exit = 3,
}

/**
 * What the check found. Reception codes describe how the pet arrived; the
 * groomer reports the others during the bath.
 */
export type GroomingFindingType =
  | 'mats'
  | 'fleas'
  | 'ticks'
  | 'wound'
  | 'irritated_skin'
  | 'dirty_ears'
  | 'long_nails'
  | 'ear_inflammation'
  | 'lump'
  | 'parasites'
  | 'skin'
  | 'incident'
  | 'other';

export const GROOMING_FINDING_LABELS: Record<GroomingFindingType, string> = {
  mats: 'Nudos',
  fleas: 'Pulgas',
  ticks: 'Garrapatas',
  wound: 'Heridas',
  irritated_skin: 'Piel irritada',
  dirty_ears: 'Oídos sucios',
  long_nails: 'Uñas largas',
  ear_inflammation: 'Oído inflamado',
  lump: 'Bolita o masa',
  parasites: 'Parásitos',
  skin: 'Piel',
  incident: 'Incidente durante el baño',
  other: 'Otro',
};

/** Body zones of the reception silhouette. */
export type GroomingBodyZone =
  | 'head'
  | 'left_ear'
  | 'right_ear'
  | 'neck'
  | 'back'
  | 'chest'
  | 'belly'
  | 'front_legs'
  | 'hind_legs'
  | 'tail';

/** How the pet behaves and what the groomer must take care of. */
export interface GroomingAlerts {
  nervous: boolean;
  /** Bites: use a muzzle. */
  bites: boolean;
  senior: boolean;
  heartCondition: boolean;
  shampooAllergy: boolean;
}

/** What the owner authorized at reception. */
export interface GroomingAuthorizations {
  /** Shave when the mats cannot be undone. */
  shaveIfMatted: boolean;
  /** Extras the clinic may add without calling; `null` = none. */
  extrasLimit: number | null;
  /** Call before doing anything not agreed. */
  callFirst: boolean;
}

/** A service or extra (a product of the grooming categories). */
export interface GroomingItem {
  productId: number;
  productName?: string;
  /** Price quoted at reception, or when added at the end. */
  price: number;
  isExtra: boolean;
  /** Added by the groomer when finishing, not agreed at reception. */
  addedAtFinish: boolean;
}

export interface GroomingFinding {
  /** Public GUID. */
  id: string;
  moment: GroomingMoment;
  type: GroomingFindingType;
  zone?: GroomingBodyZone | null;
  note?: string | null;
  notifyVet: boolean;
  notifyOwner: boolean;
  createdAt: string;
  createdByName?: string | null;
}

export interface GroomingFile {
  /** Public GUID; content at GET /grooming/services/{id}/files/{fileId}. */
  id: string;
  moment: GroomingMoment;
  /** The finding the photo shows, if any. */
  findingId?: string | null;
  fileName: string;
  contentType: string;
  size: number;
  createdAt: string;
}

/** A card of the board. */
export interface GroomingServiceSummary {
  /** Public GUID. */
  id: string;
  branchId: number;
  stage: GroomingStage;
  petId: number;
  petName: string;
  speciesName?: string | null;
  breedName?: string | null;
  ownerName?: string | null;
  ownerPhone?: string | null;
  /** The owner's customer GUID (Contacto.PublicId). */
  ownerContactPublicId?: string | null;
  appointmentId?: number | null;
  /** Groomer agenda (RecursoAgenda). */
  resourceId?: number | null;
  resourceName?: string | null;
  cage?: string | null;
  /** What the owner was told: pick-up time. */
  promisedAt: string;
  receivedAt: string;
  bathStartedAt?: string | null;
  readyAt?: string | null;
  /** When the owner was told the pet is ready. */
  notifiedAt?: string | null;
  deliveredAt?: string | null;
  /** Someone else picks the pet up; `null` = the owner. */
  pickupBy?: string | null;
  alerts: GroomingAlerts;
  /** Finding types of the reception, for the card's badges. */
  findingTypes: GroomingFindingType[];
  /** Findings flagged for the vet. */
  vetFindings: number;
  /** Names of the services (not extras), joined for the card. */
  serviceNames?: string | null;
  estimatedTotal: number;
}

/** GET /grooming/services/{id}. */
export interface GroomingService extends GroomingServiceSummary {
  authorizations: GroomingAuthorizations;
  /** Things the owner left: collar, leash… */
  belongings: string[];
  belongingsReturned: boolean;
  instructions?: string | null;
  receptionNotes?: string | null;
  /** For the next visit ("se estresa con la secadora"). */
  nextVisitNotes?: string | null;
  /** The type-7 waiver signed at reception (public GUID). */
  consentId?: string | null;
  nextAppointmentId?: number | null;
  items: GroomingItem[];
  findings: GroomingFinding[];
  files: GroomingFile[];
  receivedByName?: string | null;
  deliveredByName?: string | null;
  cancelReason?: string | null;
}

/** A grooming appointment of the day with nobody received for it yet. */
export interface GroomingArrival {
  appointmentId: number;
  appointmentPublicId?: string | null;
  start: string;
  end: string;
  resourceId?: number | null;
  resourceName?: string | null;
  customerName?: string | null;
  customerPublicId?: string | null;
  /** Pets attached to the appointment, when any. */
  petId?: number | null;
  petName?: string | null;
  speciesName?: string | null;
  reason?: string | null;
}

/** GET /grooming/board?branchId&date. */
export interface GroomingBoard {
  /** `yyyy-MM-dd`, the branch's day. */
  date: string;
  arrivals: GroomingArrival[];
  /** Received that day, plus any earlier one not delivered or cancelled. */
  services: GroomingServiceSummary[];
}

/** The waiver signed at reception, stored as a consent of type 7. */
export interface GroomingWaiverRequest {
  text: string;
  signerName: string;
  signerRelationship?: string | null;
  personId?: number | null;
  /** `data:image/png;base64,…`, at most 300 KB. */
  signature: string;
}

export interface GroomingFindingInput {
  type: GroomingFindingType;
  zone?: GroomingBodyZone | null;
  note?: string | null;
  notifyVet?: boolean;
  notifyOwner?: boolean;
}

/** Body of POST /grooming/services (reception). */
export interface CreateGroomingServiceRequest {
  branchId: number;
  petId: number;
  appointmentId?: number | null;
  resourceId?: number | null;
  cage?: string | null;
  /** ISO 8601 UTC pick-up time. */
  promisedAt: string;
  pickupBy?: string | null;
  alerts: GroomingAlerts;
  authorizations: GroomingAuthorizations;
  belongings?: string[];
  instructions?: string | null;
  receptionNotes?: string | null;
  items: Array<Pick<GroomingItem, 'productId' | 'price' | 'isExtra'>>;
  findings?: GroomingFindingInput[];
  waiver: GroomingWaiverRequest;
}

/** Body of POST /grooming/services/{id}/stage: Waiting → InBath, or back. */
export interface MoveGroomingStageRequest {
  stage: GroomingStage.Waiting | GroomingStage.InBath;
  resourceId?: number | null;
  cage?: string | null;
}

/** Body of POST /grooming/services/{id}/finish: InBath (or Waiting) → Ready. */
export interface FinishGroomingRequest {
  /** Extras done beyond what was agreed. */
  extraItems?: Array<Pick<GroomingItem, 'productId' | 'price'>>;
  nextVisitNotes?: string | null;
}

/** Body of POST /grooming/services/{id}/deliver: Ready → Delivered. */
export interface DeliverGroomingRequest {
  belongingsReturned: boolean;
  /** Someone else picked the pet up (overrides the reception's). */
  pickupBy?: string | null;
  /** The next bath, booked from the hand-over. */
  nextAppointmentId?: number | null;
}

/** Body of POST /grooming/services/{id}/cancel. */
export interface CancelGroomingRequest {
  reason: string;
}

/** Last services of a pet, newest first: GET /grooming/pets/{petId}/services. */
export type GroomingPetHistory = GroomingService[];
