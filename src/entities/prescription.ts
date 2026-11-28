/**
 * Veterinary prescriptions (recetas): what the vet prescribes a pet, printed on
 * the clinic's letterhead with a consecutive `RX-` folio per account. A
 * prescription is never edited or deleted: it is annulled and keeps its folio.
 *
 * Ids follow the API's conventions: prescriptions by PublicId; pets,
 * products, branches and health records by their id as a string; users and
 * routes of administration by their numeric id.
 */

/** `RecetaDetalle.Unidad`: the code on the wire, without accents. */
export type PrescriptionDoseUnit =
  | 'ml'
  | 'tableta'
  | 'capsula'
  | 'mg'
  | 'gota'
  | 'aplicacion'
  | 'sobre'
  | 'pieza';

export const PRESCRIPTION_DOSE_UNITS: readonly PrescriptionDoseUnit[] = [
  'ml',
  'tableta',
  'capsula',
  'mg',
  'gota',
  'aplicacion',
  'sobre',
  'pieza',
];

/** Singular label of each unit, as printed («1 cápsula»). */
export const PRESCRIPTION_DOSE_UNIT_LABELS: Record<PrescriptionDoseUnit, string> = {
  ml: 'ml',
  tableta: 'tableta',
  capsula: 'cápsula',
  mg: 'mg',
  gota: 'gota',
  aplicacion: 'aplicación',
  sobre: 'sobre',
  pieza: 'pieza',
};

export type PrescriptionStatus = 'issued' | 'annulled';

/**
 * Longest `generalInstructions` (`Receta.IndicacionesGenerales nvarchar(4000)`).
 * The value is reduced Markdown, stored and sent as plain text: bold `**`,
 * italic `*`, underline `++`, `-` and `1.` lists.
 */
export const PRESCRIPTION_GENERAL_INSTRUCTIONS_MAX_LENGTH = 4000;

/**
 * Longest `instructions` of a line (`RecetaDetalle.Indicaciones nvarchar(1000)`).
 * Reduced Markdown, like `generalInstructions`.
 */
export const PRESCRIPTION_LINE_INSTRUCTIONS_MAX_LENGTH = 1000;

/** Longest `diagnosis` (`Receta.Diagnostico nvarchar(1000)`), plain text. */
export const PRESCRIPTION_DIAGNOSIS_MAX_LENGTH = 1000;

/**
 * One medicine of a prescription, in print order. `dose` and `doseUnit` go
 * together; without a dose, `instructions` is required.
 */
export interface PrescriptionLine {
  /** Clinic product, or `null` when the medicine was typed by hand. */
  productId: string | null;
  /** Medicine as printed. */
  name: string;
  activeIngredient: string | null;
  dose: number | null;
  doseUnit: PrescriptionDoseUnit | null;
  /** `AdministrationRoute.id`. */
  routeId: number | null;
  /** Read only: the route's name and printed abbreviation («Oral», «VO»). */
  routeName?: string | null;
  routeAbbreviation?: string | null;
  /** 1..168. */
  everyHours: number | null;
  /** 1..365. */
  durationDays: number | null;
  /** Reduced Markdown, up to `PRESCRIPTION_LINE_INSTRUCTIONS_MAX_LENGTH`. */
  instructions: string | null;
  /** `DoseReference.id` the line was proposed from, when it was. */
  doseReferenceId?: string | null;
  /** Clinical catalog version of that reference. */
  catalogVersion?: number | null;
  /** `true` when the vet changed the proposed dose or unit. */
  doseModified?: boolean;
  /** `TreatmentProtocolLine.id` the line was added from, when it was. */
  protocolLineId?: string | null;
}

/**
 * A prescription the clinic issued. `data` is the snapshot of what was
 * printed (letterhead, vet, licence, pet, owner), so a reprint is identical;
 * only on GET one and on the POST that issues it.
 */
export interface Prescription {
  /** Public GUID. */
  id: string;
  folio: string;
  petId: string;
  /** The consultation where it was issued. */
  recordId: string | null;
  branchId: string | null;
  /** ISO 8601 UTC. */
  date: string;
  vetUserId: number;
  vetName: string | null;
  lines: PrescriptionLine[];
  /** Reduced Markdown, up to `PRESCRIPTION_GENERAL_INSTRUCTIONS_MAX_LENGTH`. */
  generalInstructions: string | null;
  /** Printed under the patient when `printDiagnosis`; frozen when issued. */
  diagnosis?: string | null;
  /** Whether the sheet shows `diagnosis` (default true). */
  printDiagnosis?: boolean;
  status: PrescriptionStatus;
  annulReason: string | null;
  /** ISO 8601 UTC. */
  annulDate: string | null;
  data?: Record<string, unknown>;
}

/** Body of POST /veterinarian/pets/{petId}/prescriptions. */
export interface IssuePrescriptionRequest {
  recordId?: string | null;
  /** Defaults to the branch of the session. */
  branchId?: string | null;
  vetUserId: number;
  lines: PrescriptionLine[];
  generalInstructions?: string | null;
  /** Plain text, at most {@link PRESCRIPTION_DIAGNOSIS_MAX_LENGTH}; blank = none. */
  diagnosis?: string | null;
  /** Default true. */
  printDiagnosis?: boolean;
  data: Record<string, unknown>;
}

/** Body of POST /veterinarian/prescriptions/{id}/annul. */
export interface AnnulPrescriptionRequest {
  reason: string;
}

/** Which instructions «Mejorar redacción» rewrites: the general ones or one medicine's. */
export type PrescriptionWordingField = 'general' | 'line';

/** A medicine of the prescription, as context for the rewrite (never sent to the printer). */
export interface PrescriptionWordingMedicine {
  name: string;
  dose?: number | null;
  doseUnit?: PrescriptionDoseUnit | null;
  everyHours?: number | null;
  durationDays?: number | null;
}

/**
 * Body of POST /veterinarian/prescriptions/instructions/improve. `text` is the
 * reduced Markdown the vet wrote; the context carries no owner data.
 * `previous` is the proposal being replaced by «Otra versión».
 */
export interface ImprovePrescriptionWordingRequest {
  field: PrescriptionWordingField;
  text: string;
  species?: string | null;
  weightKg?: number | null;
  /** For `field = 'line'`: the medicine the instructions belong to. */
  medicine?: PrescriptionWordingMedicine | null;
  /** For `field = 'general'`: every medicine of the prescription. */
  medicines?: PrescriptionWordingMedicine[];
  previous?: string | null;
}

/**
 * The proposal: reduced Markdown within the field's limit, with exactly the
 * numbers of the original (`numbers`, in order of appearance).
 */
export interface ImprovePrescriptionWordingResponse {
  text: string;
  numbers: string[];
}
