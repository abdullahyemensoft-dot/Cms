import { Car } from '../models/car.model';
import { CarStatus } from '../enums/car-status.enum';
import { FuelType } from '../enums/fuel-type.enum';

/** Type guard — narrows `unknown` to `Car` when structure matches. */
export function isCar(value: unknown): value is Car {
  if (!value || typeof value !== 'object') return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c['id'] === 'number' &&
    typeof c['vin'] === 'string' &&
    typeof c['make'] === 'string' &&
    typeof c['model'] === 'string' &&
    typeof c['year'] === 'number' &&
    typeof c['mileage'] === 'number' &&
    typeof c['price'] === 'number' &&
    Object.values(FuelType).includes(c['fuelType'] as FuelType) &&
    Object.values(CarStatus).includes(c['status'] as CarStatus)
  );
}

/** Type guard for JSON import arrays. */
export function isCarArray(value: unknown): value is Car[] {
  return Array.isArray(value) && value.every(isCar);
}
