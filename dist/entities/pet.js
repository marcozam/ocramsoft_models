"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PET_CAUSE_OF_DEATH_MAX_LENGTH = exports.PET_TATTOO_MAX_LENGTH = exports.PET_MICROCHIP_PATTERN = void 0;
/** `Mascotas.Microchip varchar(20)`: 9 to 20 letters or digits. */
exports.PET_MICROCHIP_PATTERN = /^[0-9A-Za-z]{9,20}$/;
/** `Mascotas.Tatuaje varchar(30)`. */
exports.PET_TATTOO_MAX_LENGTH = 30;
/** `Mascotas.CausaDefuncion varchar(500)`. */
exports.PET_CAUSE_OF_DEATH_MAX_LENGTH = 500;
//# sourceMappingURL=pet.js.map