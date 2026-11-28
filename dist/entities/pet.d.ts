import { BaseEntity } from '../core/base-entity';
import { ReproductiveStatus } from './pet-record';
/** A species of the catalog (`CatEspecies`: Canino, Felino…). */
export interface Species {
    id: number;
    name: string;
}
/** A breed of the catalog, always under one species (`CatRazas`). */
export interface Breed {
    id: number;
    name: string;
    speciesId: number;
}
/** A person linked to a pet (`MascotasXPersonas`). */
export interface PetOwner {
    personId: number;
    name?: string;
    paternalSurname?: string;
    maternalSurname?: string;
    isPrimary?: boolean;
    /** First active TELEFONO/CELULAR of the linked contact; absent when there is none. */
    phone?: string;
    /**
     * `Contacto.PublicId` of the person: the customer id the frontend opens in
     * the cash register. `null` when the person has no contact.
     */
    contactId?: string | null;
}
/** A pet: the animal a veterinary health record belongs to (`Mascotas`). */
export interface Pet extends BaseEntity {
    id: string;
    name: string;
    speciesId: number;
    speciesName?: string;
    breedId?: number | null;
    breedName?: string;
    /** CatSexo id: 1 = macho, 2 = hembra. */
    sexId?: number | null;
    sexName?: string;
    dateOfBirth?: string | null;
    color?: string | null;
    /**
     * `Mascotas.Peso`: a mirror of the sheet's `peso` kept by the database
     * (the latest consultation or sheet capture).
     */
    weight?: number | null;
    sterilized?: boolean;
    allergies?: string | null;
    /** ISO 11784/11785 code, unique per clinic among active pets ({@link PET_MICROCHIP_PATTERN}). */
    microchip?: string | null;
    /** `yyyy-MM-dd`. */
    microchipDate?: string | null;
    reproductiveStatusId?: ReproductiveStatus | null;
    reproductiveStatus?: string | null;
    chronicConditions?: string | null;
    currentMedication?: string | null;
    tattoo?: string | null;
    /**
     * `yyyy-MM-dd`. Read-only on create/update: set by
     * PUT /pets/{petId}/death or by the euthanasia record.
     */
    dateOfDeath?: string | null;
    /** Read-only, like `dateOfDeath`. */
    causeOfDeath?: string | null;
    isActive?: boolean;
    owners?: PetOwner[];
}
/**
 * A pet found by name: the light pet plus its primary owner (`null` when the
 * pet has no linked person).
 */
export interface PetSearchResult extends Pet {
    owner?: PetOwner | null;
}
/** `Mascotas.Microchip varchar(20)`: 9 to 20 letters or digits. */
export declare const PET_MICROCHIP_PATTERN: RegExp;
/** `Mascotas.Tatuaje varchar(30)`. */
export declare const PET_TATTOO_MAX_LENGTH = 30;
/** `Mascotas.CausaDefuncion varchar(500)`. */
export declare const PET_CAUSE_OF_DEATH_MAX_LENGTH = 500;
//# sourceMappingURL=pet.d.ts.map