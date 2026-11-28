import type { MedicalTestAiSuggestion, MedicalTestFileKind, MedicalTestValue, MedicalTestValueInput, TestAttribute } from './medical-test';
/**
 * Veterinary vertical — the clinical file (expediente) of a patient.
 *
 * A consultation (`HealthRecord`) is the clinical note of a visit. Sanitary
 * applications (vaccines, dewormers) and medical tests belong to the patient
 * and link to a consultation only optionally: most vaccines are applied
 * without one. Served under /veterinarian.
 */
/** A health-record type from the catalog (Consulta General, Seguimiento...). */
export interface HealthRecordType {
    id: number;
    name: string;
    /**
     * Product the vet POS charges for a consultation of this type («Cobrar»)
     * for the caller's account; `null` when the type is not charged.
     */
    productId?: string | null;
    productName?: string | null;
    /** Agenda default for a visit of this type (minutes); `null` when the account set none. */
    durationMinutes?: number | null;
}
/**
 * Body of PUT /veterinarian/record-types/:id/product. When the account has
 * consultation categories (`config/veterinary`), the product must belong to
 * one; `null` clears it. Same per-account setting as `VisitTypeSetting.productId`.
 */
export interface SetHealthRecordTypeProductRequest {
    productId: number | null;
}
/** A consultation: the dated clinical note of a visit. */
export interface HealthRecord {
    id: string;
    patientId: string;
    recordTypeId: number;
    recordType?: string;
    date: string | null;
    reason?: string | null;
    diagnosis?: string | null;
    treatment?: string | null;
    notes?: string | null;
    professionalUserId?: number | null;
    /** The appointment the consultation was started from, if any. */
    appointmentId?: string | null;
    /** When the complaint began (`yyyy-MM-dd`), as the tutor reports it. */
    onsetDate?: string | null;
    /** Diagnosis confirmed after the studies; `diagnosis` holds the presumptive one. */
    finalDiagnosis?: string | null;
    /** Active files (photos, PDFs) attached to the consultation. */
    filesCount?: number;
    /** The clinical case the visit belongs to (`ClinicalCase`); `null` for a loose visit. */
    caseId?: string | null;
    casePublicId?: string | null;
    caseTitle?: string | null;
    /**
     * The consultation's captured attributes (vital signs and any extra ones its
     * type asks for), in the type's order.
     */
    vitals?: MedicalTestValue[];
    isActive: boolean;
}
/** Body of POST /pets/:petId/records; PUT /records/:id takes it partially. */
export interface CreateHealthRecordRequest {
    recordTypeId: number;
    date?: string;
    reason?: string;
    diagnosis?: string;
    treatment?: string;
    notes?: string;
    professionalUserId?: number;
    /**
     * `yyyy-MM-dd`. On update, omitted keeps it and `null` clears it (the
     * same rule applies to `finalDiagnosis`).
     */
    onsetDate?: string | null;
    finalDiagnosis?: string | null;
    /**
     * Start the consultation from this appointment (create only): the pet must
     * attend it, and each pet gets at most one consultation per appointment.
     */
    appointmentId?: string;
    /**
     * The clinical case the visit belongs to (internal id or public GUID, as a
     * string). On create it defaults to the appointment's case when
     * `appointmentId` is given; on update `null` unlinks the visit. The case
     * must be the pet's and open: a closed case refuses the visit (409) until
     * it is reopened.
     */
    caseId?: string | null;
    /**
     * Values of the attributes linked to the consultation type. Each entry is
     * upserted; `value: null` clears it; attributes left out are untouched.
     */
    vitals?: MedicalTestValueInput[];
}
/**
 * One attribute a clinic captures in a consultation type
 * (PUT /veterinarian/record-types/:typeId/attributes).
 */
export interface RecordTypeAttributeSetting {
    /** A health attribute (GET /veterinarian/health-attributes). */
    attributeId: number;
    /** Capture order (integer >= 0); omitted = its position in the list, from 1. */
    order?: number;
    /**
     * Section header (max 100 characters); `''` = none; omitted or `null` keeps
     * the one it had (or, for a new attribute, the platform default of the type).
     */
    section?: string | null;
}
/**
 * Body of PUT /veterinarian/record-types/:typeId/attributes: the complete list
 * of attributes the clinic captures in the type (it replaces the previous one;
 * `[]` captures nothing). Values already captured keep reading back.
 */
export interface SetRecordTypeAttributesRequest {
    attributes: RecordTypeAttributeSetting[];
}
/**
 * A file attached to a consultation (clinical photo, external report). Files
 * are private: the bytes are only served by
 * GET /veterinarian/records/{recordId}/files/{id}/content to an authenticated
 * user, never through a public URL.
 */
export interface HealthRecordFile {
    /** Public GUID of the file. */
    id: string;
    recordId: string;
    fileName: string;
    contentType: string;
    kind: HealthRecordFileKind;
    /** Size in bytes. */
    size: number;
    uploadedAt: string | null;
    /** Caption (up to 200 characters), e.g. the lesion the photo shows. */
    description?: string | null;
    /** Audio only: length of the recording in seconds. */
    durationSeconds?: number | null;
    /** Audio only: the owner was told the visit is recorded (always `true` on an audio). */
    ownerNotified?: boolean | null;
    /** Audio only: a transcript is stored (the AI draft writes it). */
    hasTranscript?: boolean;
    /**
     * Audio only: last moment the recording can be played; the bytes are
     * deleted after {@link CONSULT_DICTATION_RETENTION_DAYS} days, the
     * transcript is kept. `null` for photos and PDFs.
     */
    availableUntil?: string | null;
}
/**
 * How a consultation file is shown: an inline photo, a PDF document, or the
 * audio of the consultation's dictation.
 */
export type HealthRecordFileKind = MedicalTestFileKind | 'audio';
/** Days a consultation's dictation audio is kept; its transcript stays. */
export declare const CONSULT_DICTATION_RETENTION_DAYS = 90;
/** Default length limit of one dictation, in minutes; the vet may extend it. */
export declare const CONSULT_DICTATION_DEFAULT_MAX_MINUTES = 30;
/**
 * Multipart fields of POST /veterinarian/records/{recordId}/dictations
 * besides `file` (the audio: `audio/mp4` from iPad Safari, `audio/webm` from
 * Chrome). Sent as strings in the form.
 */
export interface UploadConsultDictationFields {
    /** Length of the recording in seconds. */
    durationSeconds: number;
    /** Must be `true`: the owner was told the visit is being recorded. */
    ownerNotified: boolean;
}
/**
 * Response of POST /veterinarian/records/{recordId}/dictations/{fileId}/ai-draft:
 * what the model heard in the consultation, as a draft the vet reviews field
 * by field before saving. The model only orders what was said: a field that
 * was not mentioned is `null` (or absent from `values`). It never proposes a
 * prescription. The transcript is also stored with the audio.
 */
export interface ConsultDictationDraft {
    fileId: string;
    transcript: string;
    reason: string | null;
    /** `YYYY-MM-DD`, e.g. from «desde hace 3 días» relative to the visit date. */
    onsetDate: string | null;
    diagnosis: string | null;
    finalDiagnosis: string | null;
    treatment: string | null;
    notes: string | null;
    /**
     * Values of the attributes the visit type captures (vitals, physical exam
     * by systems), validated against each attribute's type, options and limits.
     */
    values: MedicalTestAiSuggestion[];
    /** What the model could not judge, or suggestions that were dropped. */
    warnings: string[];
    model: string;
}
/**
 * Multipart fields of POST /veterinarian/records/{recordId}/dictations/live-transcript,
 * beside `file` (a short, self-contained piece of the recording). Nothing is stored.
 */
export interface ConsultDictationLiveFields {
    ownerNotified: true;
    /** The end of the text transcribed so far, so speakers and words carry over. */
    previous?: string;
}
/** Response of POST /veterinarian/records/{recordId}/dictations/live-transcript. */
export interface ConsultDictationLiveTranscript {
    /** What was said in the piece; `''` when nothing was. */
    text: string;
}
/**
 * Optional body of POST …/dictations/{fileId}/ai-draft: the transcript
 * already made while recording. The draft is then read from the text, faster
 * than listening to the audio again, and stored as the audio's transcript.
 */
export interface ConsultDictationDraftRequest {
    transcript?: string;
}
/** Longest piece of a recording sent for a live transcript (bytes). */
export declare const CONSULT_DICTATION_LIVE_MAX_BYTES: number;
/** Response of GET /veterinarian/records/{recordId}/dictations/{fileId}/transcript. */
export interface ConsultDictationTranscript {
    fileId: string;
    transcript: string | null;
}
/**
 * Body of PATCH /veterinarian/records/{recordId}/files/{fileId}: `null` or
 * `''` clears the caption.
 */
export interface UpdateHealthRecordFileRequest {
    description: string | null;
}
/** One consultation's captured attributes in a pet's history (GET /veterinarian/pets/:petId/vitals). */
export interface PetVitalsEntry {
    healthRecordId: string;
    date: string;
    values: MedicalTestValue[];
}
/**
 * One line of a pet's clinical sheet (GET /veterinarian/pets/:petId/sheet):
 * a health attribute flagged for the sheet (weight, diet, lives with other
 * animals, environment...) with the pet's latest value. The sheet is kept by
 * the database: a consultation that captures the attribute, its date change
 * or its deletion updates the line (newest by date wins); a value captured on
 * the sheet itself (PUT) counts as captured now.
 */
export interface PetSheetEntry extends TestAttribute {
    /**
     * The latest value, decoded by `dataType` the way `MedicalTestValueInput`
     * takes it: number, text, boolean, an option label or the labels of a
     * multioption. `null` when the pet has no value yet.
     */
    value: number | string | boolean | string[] | null;
    /** When the value was captured (ISO); `null` without a value. */
    capturedAt: string | null;
    /**
     * Consultation the value comes from; `null` when it was captured on the
     * sheet (or there is no value).
     */
    recordId: string | null;
}
/**
 * Body of PUT /veterinarian/pets/:petId/sheet. Each entry is captured on the
 * sheet against the attribute's definition (same rules as a consultation's
 * `vitals`); `value: null` clears the sheet capture, after which the line
 * falls back to the latest consultation value. Attributes left out are kept.
 */
export interface UpdatePetSheetRequest {
    values: MedicalTestValueInput[];
}
/**
 * What an applied product is, fixed when it is applied. `rabies` is a vaccine
 * the travel certificate asks for by name.
 */
export type HealthApplicationKind = 'vaccine' | 'rabies' | 'dewormer';
/** A sanitary product applied to a patient. */
export interface HealthRecordApplication {
    id: string;
    /** Consultation it was applied in; `null` = applied outside a consultation. */
    recordId: string | null;
    /** Date of application. */
    date: string | null;
    /** `null` when the product's category is not classified in `config/veterinary`. */
    kind: HealthApplicationKind | null;
    productId: string;
    product?: string;
    categoryId: number;
    category?: string;
    /** Product brand — the laboratory the airline asks for. */
    brand?: string | null;
    /** The product's principal photo; `null` when it has none. */
    productImageUrl?: string | null;
    batch?: string | null;
    /** Expiry of the applied vial, not a booster date. */
    validUntil?: string | null;
    /** When the vaccine's booster is due (`YYYY-MM-DD`); dewormers keep theirs in `validUntil`. */
    nextApplicationDate?: string | null;
    /** Stock lot (PublicId) the applied product came from. */
    lotId?: string | null;
    route?: string | null;
    dose?: string | null;
    /** Doses of the product applied (what the visit charges); 1 when absent. */
    quantity?: number;
    notes?: string | null;
    professionalUserId?: number | null;
    isActive: boolean;
}
/**
 * Body of POST /pets/:petId/applications. `recordId` links it to a
 * consultation of the same pet; omitted, the application stands alone.
 * POST /records/:recordId/applications takes the same body minus `recordId`
 * (the date defaults to the consultation's).
 */
export interface CreateHealthApplicationRequest {
    productId: number;
    recordId?: number | string | null;
    /** Defaults to now; back-dating is allowed. */
    date?: string;
    batch?: string | null;
    /** Stock lot (PublicId) the applied product came from. */
    lotId?: string | null;
    validUntil?: string | null;
    /** `YYYY-MM-DD`; see {@link HealthRecordApplication.nextApplicationDate}. */
    nextApplicationDate?: string | null;
    route?: string | null;
    dose?: string | null;
    /** Doses applied, a positive integer; defaults to 1. */
    quantity?: number;
    notes?: string | null;
    professionalUserId?: number | null;
}
/**
 * Body of PUT /pets/:petId/applications/:id. Product, date, quantity and professional keep their
 * value when omitted; the vial fields (batch, validUntil, route, dose, notes)
 * and nextApplicationDate are replaced as sent, so omitting one clears it.
 */
export interface UpdateHealthApplicationRequest {
    productId?: number;
    date?: string;
    batch?: string | null;
    /** Stock lot (PublicId) the applied product came from. */
    lotId?: string | null;
    validUntil?: string | null;
    /** `YYYY-MM-DD`; see {@link HealthRecordApplication.nextApplicationDate}. */
    nextApplicationDate?: string | null;
    route?: string | null;
    dose?: string | null;
    quantity?: number;
    notes?: string | null;
    professionalUserId?: number | null;
}
/** Body of PUT /pets/:petId/applications/:id/record: `null` unlinks the application. */
export interface LinkHealthApplicationRequest {
    recordId: number | string | null;
}
/**
 * Record types 4 (Vacunacion) and 5 (Desparasitacion): containers of a single
 * application from the previous model. Kept in the catalog for the history,
 * never created or offered again.
 */
export declare const VACCINATION_RECORD_TYPE_ID = 4;
export declare const DEWORMING_RECORD_TYPE_ID = 5;
export declare const APPLICATION_RECORD_TYPE_IDS: readonly number[];
/** Longest `finalDiagnosis` (`ExpedienteClinico.DiagnosticoDefinitivo varchar(1000)`). */
export declare const HEALTH_RECORD_FINAL_DIAGNOSIS_MAX_LENGTH = 1000;
/** Longest file caption (`ExpedienteClinicoArchivo.Descripcion nvarchar(200)`). */
export declare const HEALTH_RECORD_FILE_DESCRIPTION_MAX_LENGTH = 200;
//# sourceMappingURL=health-record.d.ts.map