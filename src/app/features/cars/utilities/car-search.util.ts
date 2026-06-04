import { Car, CarSearchField } from '../models/car.model';

/** Generic utility — filter any list by string fields on T. */
export function filterByFields<T extends object>(
  items: readonly T[],
  fields: readonly (keyof T)[],
  term: string
): T[] {
  const normalized = term.trim().toLowerCase();
  if (!normalized) return [...items];

  return items.filter((item) =>
    fields.some((field) => {
      const value = item[field];
      return (
        typeof value === 'string' &&
        value.toLowerCase().includes(normalized)
      );
    })
  );
}

/** Car-specific search using Pick-derived field keys. */
export function searchCars(cars: readonly Car[], term: string): Car[] {
  const fields: (keyof CarSearchField)[] = ['vin', 'make', 'model', 'color'];
  return filterByFields(cars, fields, term);
}
