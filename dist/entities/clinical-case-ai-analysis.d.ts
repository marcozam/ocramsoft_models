import type { CaseTimelineEventKind } from './clinical-case-timeline';
/**
 * «Analizar caso»: what the clinic's AI reads in a whole clinical case (its
 * visits, complementary tests, prescriptions, applications, diet and the
 * owner's prior treatments). POST /veterinarian/cases/{publicId}/ai-analysis
 * answers it; nothing is stored. It never proposes medicines or doses: the
 * vet takes a diagnosis from it to the suggested treatment protocol.
 */
export interface ClinicalCaseAiAnalysis {
    caseId: string;
    /** ISO 8601 UTC. */
    generatedAt: string;
    model: string;
    /** Short narrative of the case, for the vet. */
    summary: string;
    treatmentResponses: CaseAiTreatmentResponse[];
    /** Most likely first. */
    diagnoses: CaseAiDiagnosis[];
    missingTests: CaseAiSuggestion[];
    missingData: CaseAiSuggestion[];
    /** The case has too little to say much (e.g. one visit without tests). */
    limitedData: boolean;
}
/** An event of the case timeline a statement rests on. */
export interface CaseAiEvidence {
    kind: CaseTimelineEventKind;
    /** The visit the event belongs to. */
    recordId: string;
    /** For a `test`, the test; otherwise `null`. */
    testId: string | null;
    date: string | null;
    /** «Consulta 12 sep», «Citología 12 sep», «Receta RX-12». */
    label: string;
}
export type CaseAiTreatmentOutcome = 'improved' | 'no_change' | 'worse' | 'unknown';
export interface CaseAiTreatmentResponse {
    /** The treatment as the case records it. */
    treatment: string;
    outcome: CaseAiTreatmentOutcome;
    comment: string;
    evidence: CaseAiEvidence[];
}
export type CaseAiLikelihood = 'high' | 'medium' | 'low';
export interface CaseAiDiagnosis {
    /** The catalog name when it matched, else the model's wording. */
    name: string;
    /** `CatDiagnostico` id when the name matched the catalog, else `null` (free text). */
    diagnosisId: string | null;
    likelihood: CaseAiLikelihood;
    reasoning: string;
    evidence: CaseAiEvidence[];
}
/** A test to request or a piece of data to capture, and why. */
export interface CaseAiSuggestion {
    text: string;
    reason: string;
    evidence: CaseAiEvidence[];
}
//# sourceMappingURL=clinical-case-ai-analysis.d.ts.map