import { Car } from '../models/car.model';
import { CarStatus } from '../enums/car-status.enum';
import { FuelType } from '../enums/fuel-type.enum';

const MAKES = ['Toyota', 'Honda', 'Ford', 'BMW', 'Tesla', 'Audi', 'Mercedes', 'Nissan'];
const MODELS = ['Camry', 'Civic', 'F-150', '3 Series', 'Model 3', 'A4', 'C-Class', 'Altima'];
const COLORS = ['White', 'Black', 'Silver', 'Blue', 'Red', 'Gray'];
const FUELS = Object.values(FuelType);
const STATUSES = Object.values(CarStatus);

export function generateMockCars(count = 20): Car[] {
  const today = new Date().toISOString().split('T')[0];
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const make = MAKES[i % MAKES.length];
    const model = MODELS[i % MODELS.length];
    return {
      id: n,
      vin: `VIN${String(100000 + n).padStart(6, '0')}`,
      make,
      model,
      year: 2018 + (i % 7),
      color: COLORS[i % COLORS.length],
      mileage: Math.floor(Math.random() * 120_000) + 5_000,
      price: parseFloat((Math.random() * 45_000 + 8_000).toFixed(2)),
      fuelType: FUELS[i % FUELS.length],
      status: STATUSES[i % STATUSES.length],
      description: `${make} ${model} in excellent condition.`,
      imageUrl: `https://picsum.photos/id/${(i % 60) + 20}/400/240`,
      createdAt: today,
      updatedAt: today,
    };
  });
}
