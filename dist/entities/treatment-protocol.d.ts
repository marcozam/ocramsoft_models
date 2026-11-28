/**
 * Suggested treatment protocols per catalog diagnosis, maintained centrally
 * with the clinical formulary. A protocol says which active ingredients, their
 * role, route, frequency and duration; the amount always comes from the dose
 * formulary. A suggestion only: the vet chooses and edits every line.
 */
import type { ClinicalCatalogVersion, ClinicalSource, IngredientContraindication, IngredientDoseRecommendation } from './dose-reference';
export type TreatmentProtocolLineRole = 'first_choice' | 'alternative' | 'optional';
/** The best product in stock at the branch for the line's active ingredient. */
export interface TreatmentProtocolProduct {
    id: string;
    name: string;
    stock: number;
}
export interface TreatmentProtocolLine {
    id: string;
    order: number;
    role: TreatmentProtocolLineRole;
    /** `order` of the line this one replaces (alternatives only). */
    alternativeToOrder: number | null;
    activeIngredientId: string;
    activeIngredientName: string;
    /** 1–3; 1 and 2 are controlled and are never selected by default. */
    riskGroup: number | null;
    routeId: number | null;
    routeName: string | null;
    routeAbbreviation: string | null;
    /** The protocol's frequency and duration win over the formulary's. */
    everyHoursMin: number | null;
    everyHoursMax: number | null;
    durationDaysMin: number | null;
    durationDaysMax: number | null;
    /** How to use what is not dosed by weight (topicals): «Baño 2 a 3 veces por semana». */
    posology: string | null;
    instructions: string | null;
    source: ClinicalSource;
    /** The requested diagnoses whose protocol asks for this ingredient. */
    diagnosisIds: string[];
    product: TreatmentProtocolProduct | null;
    /** Formulary dose for this line (one route); `null` = not dosed by weight or no reference for the species. */
    dose: IngredientDoseRecommendation | null;
    contraindications: IngredientContraindication[];
    selectedByDefault: boolean;
}
export interface TreatmentProtocol {
    id: string;
    diagnosisId: string;
    diagnosisName: string;
    presumptive: boolean;
    generalInstructions: string | null;
    source: ClinicalSource;
    sinceVersion: number;
    lines: TreatmentProtocolLine[];
}
/** Response of `GET /veterinarian/pets/:petId/treatment-protocol`. */
export interface TreatmentProtocolProposal {
    petId: string;
    species: string | null;
    weightKg: number | null;
    /** ISO 8601 UTC. */
    weightDate: string | null;
    /** The last weight is older than 30 days. */
    weightStale: boolean;
    catalog: ClinicalCatalogVersion;
    protocols: TreatmentProtocol[];
    /** Requested diagnoses with no protocol in force for the pet's species. */
    diagnosisIdsWithoutProtocol: string[];
}
//# sourceMappingURL=treatment-protocol.d.ts.map