import { Car, CarInput } from '../models/car.model';
import { CarStatus } from '../enums/car-status.enum';

/**
 * Class — encapsulates car behavior and validation beyond plain interfaces.
 * Demonstrates: access modifiers, constructor, getters/setters, static methods.
 */
export class CarEntity implements Car {
  readonly id: number;
  private _vin: string;
  private _price: number;
  private _status: CarStatus;

  make: string;
  model: string;
  year: number;
  color: string;
  mileage: number;
  fuelType: Car['fuelType'];
  description?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;

  constructor(data: Car) {
    this.id = data.id;
    this._vin = data.vin;
    this.make = data.make;
    this.model = data.model;
    this.year = data.year;
    this.color = data.color;
    this.mileage = data.mileage;
    this._price = data.price;
    this.fuelType = data.fuelType;
    this._status = data.status;
    this.description = data.description;
    this.imageUrl = data.imageUrl;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  get vin(): string {
    return this._vin;
  }

  set vin(value: string) {
    this._vin = value.trim().toUpperCase();
  }

  get price(): number {
    return this._price;
  }

  set price(value: number) {
    this._price = Math.max(0, value);
  }

  get status(): CarStatus {
    return this._status;
  }

  set status(value: CarStatus) {
    this._status = value;
  }

  get displayName(): string {
    return `${this.year} ${this.make} ${this.model}`;
  }

  /** Static method — factory from form input before persistence assigns id. */
  static fromInput(input: CarInput, id: number, timestamps: { createdAt: string; updatedAt: string }): CarEntity {
    return new CarEntity({
      id,
      ...input,
      createdAt: input.createdAt ?? timestamps.createdAt,
      updatedAt: input.updatedAt ?? timestamps.updatedAt,
    });
  }

  /** Static helper — placeholder VIN for new records in forms. */
  static suggestVin(): string {
    return `TMP${Date.now().toString(36).toUpperCase()}`;
  }

  toPlain(): Car {
    return {
      id: this.id,
      vin: this.vin,
      make: this.make,
      model: this.model,
      year: this.year,
      color: this.color,
      mileage: this.mileage,
      price: this.price,
      fuelType: this.fuelType,
      status: this.status,
      description: this.description,
      imageUrl: this.imageUrl,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
