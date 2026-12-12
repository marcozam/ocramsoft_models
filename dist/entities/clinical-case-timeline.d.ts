import type { CaseProgress, CaseVisitEvolution, ClinicalCaseDetail } from './clinical-case';
/**
 * GET /veterinarian/cases/{publicId}/timeline: everything that happened in a
 * clinical case, in one date-ordered list (oldest first). Built from the
 * case's active visits: their pruebas complementarias, prescriptions,
 * applications and the diet captured in them. Dates are UTC ISO instants.
 */
export interface ClinicalCaseTimeline {
    /** Public GUID of the case. */
    caseId: string;
    events: CaseTimelineEvent[];
}
export type CaseTimelineEventKind = 'visit' | 'test' | 'prescription' | 'application' | 'diet';
interface CaseTimelineEventBase {
    kind: CaseTimelineEventKind;
    date: string | null;
    /** Internal id (as a string) of the visit the event belongs to. */
    recordId: string;
}
export interface CaseTimelineVisitEvent extends CaseTimelineEventBase {
    kind: 'visit';
    recordTypeId: number;
    recordType: string | null;
    reason: string | null;
    evolution: CaseVisitEvolution | string | null;
    presumptiveDiagnosis: string | null;
    finalDiagnosis: string | null;
    treatment: string | null;
    /** «Tratamientos previos y respuesta» as told by the owner in that visit. */
    priorTreatments: string | null;
}
/** A numeric result outside the pet's species range (or the general one). */
export interface CaseTimelineOutOfRangeValue {
    attributeName: string;
    value: number;
    unit: string | null;
    refMin: number | null;
    refMax: number | null;
    direction: 'low' | 'high';
}
export interface CaseTimelineTestEvent extends CaseTimelineEventBase {
    kind: 'test';
    testId: string;
    testTypeId: number;
    testType: string | null;
    /** The test is ordered but its results are not captured yet. */
    pending: boolean;
    interpretation: string | null;
    outOfRange: CaseTimelineOutOfRangeValue[];
}
export interface CaseTimelinePrescriptionLine {
    medication: string;
    activeIngredient: string | null;
    dose: number | null;
    unit: string | null;
    route: string | null;
    everyHours: number | null;
    durationDays: number | null;
}
export interface CaseTimelinePrescriptionEvent extends CaseTimelineEventBase {
    kind: 'prescription';
    /** Public GUID of the prescription. */
    prescriptionId: string;
    folio: string | null;
    diagnosis: string | null;
    cancelled: boolean;
    lines: CaseTimelinePrescriptionLine[];
}
export interface CaseTimelineApplicationEvent extends CaseTimelineEventBase {
    kind: 'application';
    applicationId: string;
    /** `HealthRecordApplicationType` id; `null` for old rows without a type. */
    applicationType: number | null;
    product: string;
    dose: string | null;
    quantity: number | null;
}
/** The pet's elimination-diet trial as captured in a dermatology visit. */
export interface CaseTimelineEliminationDiet {
    diet: string | null;
    week: number | null;
    adherence: string | null;
    result: string | null;
    provocation: string | null;
}
/**
 * The diet captured in a visit, only when it is the first of the case or it
 * differs from the previous one (a value copied unchanged is not an event).
 */
export interface CaseTimelineDietEvent extends CaseTimelineEventBase {
    kind: 'diet';
    diet: string | null;
    eliminationDiet: CaseTimelineEliminationDiet | null;
    /** `false` for the first diet of the case, `true` when it changed. */
    changed: boolean;
}
export type CaseTimelineEvent = CaseTimelineVisitEvent | CaseTimelineTestEvent | CaseTimelinePrescriptionEvent | CaseTimelineApplicationEvent | CaseTimelineDietEvent;
/**
 * GET /veterinarian/cases/{publicId}/overview: what the case page draws, from
 * one read of the case and of its progress (the three reads of
 * `/cases/{publicId}`, `/progress` and `/timeline` in one answer).
 */
export interface ClinicalCaseOverview {
    case: ClinicalCaseDetail;
    progress: CaseProgress;
    timeline: ClinicalCaseTimeline;
}
export {};
//# sourceMappingURL=clinical-case-timeline.d.ts.map