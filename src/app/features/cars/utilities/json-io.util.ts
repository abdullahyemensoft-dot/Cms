import { Car } from '../models/car.model';
import { isCarArray } from './type-guards.util';

export type JsonImportResult =
  | { success: true; cars: Car[] }
  | { success: false; error: string };

/** Read and validate JSON file from user upload. */
export function parseCarsFromJson(text: string): JsonImportResult {
  try {
    const parsed: unknown = JSON.parse(text);
    if (!isCarArray(parsed)) {
      return {
        success: false,
        error: 'JSON must be an array of valid car objects.',
      };
    }
    return { success: true, cars: parsed };
  } catch {
    return { success: false, error: 'Invalid JSON syntax.' };
  }
}

/** Export cars as downloadable JSON blob. */
export function downloadCarsAsJson(cars: readonly Car[], filename?: string): void {
  const json = JSON.stringify(cars, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(blob);
  anchor.download = filename ?? `cars_${Date.now()}.json`;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}
