"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HEALTH_RECORD_FILE_DESCRIPTION_MAX_LENGTH = exports.HEALTH_RECORD_FINAL_DIAGNOSIS_MAX_LENGTH = exports.APPLICATION_RECORD_TYPE_IDS = exports.DEWORMING_RECORD_TYPE_ID = exports.VACCINATION_RECORD_TYPE_ID = exports.CONSULT_DICTATION_LIVE_MAX_BYTES = exports.CONSULT_DICTATION_DEFAULT_MAX_MINUTES = exports.CONSULT_DICTATION_RETENTION_DAYS = void 0;
/** Days a consultation's dictation audio is kept; its transcript stays. */
exports.CONSULT_DICTATION_RETENTION_DAYS = 90;
/** Default length limit of one dictation, in minutes; the vet may extend it. */
exports.CONSULT_DICTATION_DEFAULT_MAX_MINUTES = 30;
/** Longest piece of a recording sent for a live transcript (bytes). */
exports.CONSULT_DICTATION_LIVE_MAX_BYTES = 4 * 1024 * 1024;
/**
 * Record types 4 (Vacunacion) and 5 (Desparasitacion): containers of a single
 * application from the previous model. Kept in the catalog for the history,
 * never created or offered again.
 */
exports.VACCINATION_RECORD_TYPE_ID = 4;
exports.DEWORMING_RECORD_TYPE_ID = 5;
exports.APPLICATION_RECORD_TYPE_IDS = [
    exports.VACCINATION_RECORD_TYPE_ID,
    exports.DEWORMING_RECORD_TYPE_ID,
];
/** Longest `finalDiagnosis` (`ExpedienteClinico.DiagnosticoDefinitivo varchar(1000)`). */
exports.HEALTH_RECORD_FINAL_DIAGNOSIS_MAX_LENGTH = 1000;
/** Longest file caption (`ExpedienteClinicoArchivo.Descripcion nvarchar(200)`). */
exports.HEALTH_RECORD_FILE_DESCRIPTION_MAX_LENGTH = 200;
//# sourceMappingURL=health-record.js.map