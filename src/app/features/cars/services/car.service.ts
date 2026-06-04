import { Injectable } from '@angular/core';
import { Car, CarInput, CarUpdate } from '../models/car.model';
import { CarEntity } from '../classes/car.entity';
import { generateMockCars } from '../data/car.mock';
import { isCarArray } from '../utilities/type-guards.util';
import { BasePersistedCollection } from './base-persisted-collection.service';

const STORAGE_KEY = 'cms_cars_v1';

/**
 * Dependency Injection — @Injectable({ providedIn: 'root' }) registers a singleton.
 * inject(CarService) in components resolves this instance.
 */
@Injectable({ providedIn: 'root' })
export class CarService extends BasePersistedCollection<Car> {
  readonly cars = this.collection;

  constructor() {
    super({
      storageKey: STORAGE_KEY,
      isValid: isCarArray,
      createMock: () => generateMockCars(20),
    });
  }

  getById(id: number): Car | undefined {
    return this.getSnapshot().find((c) => c.id === id);
  }

  create(input: CarInput): Car {
    const today = BasePersistedCollection.todayIsoDate();
    const id = this.nextId(this.getSnapshot());
    const entity = CarEntity.fromInput(input, id, { createdAt: today, updatedAt: today });
    const car = entity.toPlain();
    this.updateItems((list) => [...list, car]);
    return car;
  }

  update(id: number, patch: CarUpdate): Car | undefined {
    const today = BasePersistedCollection.todayIsoDate();
    let updated: Car | undefined;
    this.updateItems((list) =>
      list.map((c) => {
        if (c.id !== id) return c;
        updated = { ...c, ...patch, updatedAt: today };
        return updated;
      })
    );
    return updated;
  }

  delete(id: number): void {
    this.updateItems((list) => list.filter((c) => c.id !== id));
  }

  /** Replace entire collection (e.g. after JSON import). */
  importAll(cars: Car[]): void {
    const reindexed = cars.map((c, i) => ({ ...c, id: i + 1 }));
    this.setAll(reindexed);
  }

  resetToMock(): void {
    this.setAll(generateMockCars(20));
  }
}
