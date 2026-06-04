import { CarStatus } from '../enums/car-status.enum';
import { FuelType } from '../enums/fuel-type.enum';

/** Interface — describes the shape of a persisted car record. */
export interface Car {
  readonly id: number;
  vin: string;
  make: string;
  model: string;
  year: number;
  color: string;
  mileage: number;
  price: number;
  fuelType: FuelType;
  status: CarStatus;
  description?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Utility type Omit — exclude auto-managed fields from user input.
 * Optional properties (?) allow partial forms before save.
 */
export type CarInput = Omit<Car, 'id' | 'createdAt' | 'updatedAt'> & {
  createdAt?: string;
  updatedAt?: string;
};

/** Partial — every field optional; used for PATCH-style updates. */
export type CarUpdate = Partial<CarInput>;

/**
 * Pick — select only fields we search against.
 * Record — keys are field names, values are string labels for UI.
 */
export type CarSearchField = Pick<Car, 'vin' | 'make' | 'model' | 'color'>;
export const CAR_SEARCH_FIELDS: Record<keyof CarSearchField, string> = {
  vin: 'VIN',
  make: 'Make',
  model: 'Model',
  color: 'Color',
};

/** Mapped type — same keys as CarSearchField, values are string (searchable). */
export type CarSearchableValues = {
  [K in keyof CarSearchField]: string;
};
