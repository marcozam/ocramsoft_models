import { Customer } from './customer';
import { PetSearchResult } from './pet';
/**
 * How GET /veterinarian/search read the term: `phone` (only digits and
 * phone separators, at least 7 digits) searches tutors by phone and returns
 * no pets; `name` searches tutors by name and pets by name.
 */
export type VetSearchType = 'phone' | 'name';
/**
 * GET /veterinarian/search?q=: the vet screens' one search field, tutors and
 * pets in one call. Each list holds at most 50 rows, best matches first.
 */
export interface VetOwnerPetSearchResult {
    searchType: VetSearchType;
    customers: Customer[];
    pets: PetSearchResult[];
}
//# sourceMappingURL=vet-search.d.ts.map