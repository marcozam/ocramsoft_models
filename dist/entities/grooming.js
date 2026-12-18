"use strict";
/**
 * Grooming and bath service of one visit (ServicioEstetica): reception with a
 * check of the pet and a signed waiver, the day board, finishing with photos
 * and the hand-over. Served by /api/v1/grooming. Every datetime is an ISO 8601
 * UTC instant.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.GROOMING_FINDING_LABELS = exports.GroomingMoment = exports.GROOMING_STAGE_LABELS = exports.GroomingStage = void 0;
/** The board column a grooming service is in. */
var GroomingStage;
(function (GroomingStage) {
    /** Received, waiting in a cage or about to go in. */
    GroomingStage[GroomingStage["Waiting"] = 1] = "Waiting";
    /** Being bathed or groomed. */
    GroomingStage[GroomingStage["InBath"] = 2] = "InBath";
    /** Finished, waiting for the owner. */
    GroomingStage[GroomingStage["Ready"] = 3] = "Ready";
    /** Handed over to the owner. */
    GroomingStage[GroomingStage["Delivered"] = 4] = "Delivered";
    GroomingStage[GroomingStage["Cancelled"] = 5] = "Cancelled";
})(GroomingStage || (exports.GroomingStage = GroomingStage = {}));
exports.GROOMING_STAGE_LABELS = {
    [GroomingStage.Waiting]: 'En espera',
    [GroomingStage.InBath]: 'En baño',
    [GroomingStage.Ready]: 'Lista',
    [GroomingStage.Delivered]: 'Entregada',
    [GroomingStage.Cancelled]: 'Cancelada',
};
/** When a finding or a photo was taken. */
var GroomingMoment;
(function (GroomingMoment) {
    /** At reception, before the service. */
    GroomingMoment[GroomingMoment["Reception"] = 1] = "Reception";
    /** During the bath. */
    GroomingMoment[GroomingMoment["During"] = 2] = "During";
    /** The finished look. */
    GroomingMoment[GroomingMoment["Exit"] = 3] = "Exit";
})(GroomingMoment || (exports.GroomingMoment = GroomingMoment = {}));
exports.GROOMING_FINDING_LABELS = {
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
//# sourceMappingURL=grooming.js.map