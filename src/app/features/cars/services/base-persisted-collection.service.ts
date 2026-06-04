import { signal, WritableSignal } from '@angular/core';
import { readFromStorage, writeToStorage } from '../../../core/utilities/local-storage.util';

export interface PersistedCollectionConfig<T extends { id: number }> {
  storageKey: string;
  isValid: (value: unknown) => value is T[];
  createMock: () => T[];
}

/**
 * Abstract class — shared persistence + signal CRUD.
 * Config is passed to super() so abstract fields are not read before subclass init.
 */
export abstract class BasePersistedCollection<T extends { id: number }> {
  private readonly items: WritableSignal<T[]>;
  private readonly storageKey: string;

  readonly collection;

  protected constructor(config: PersistedCollectionConfig<T>) {
    this.storageKey = config.storageKey;
    const initial = readFromStorage(
      config.storageKey,
      config.isValid,
      config.createMock()
    );
    this.items = signal(initial);
    this.collection = this.items.asReadonly();
    this.persist();
  }

  protected getSnapshot(): T[] {
    return this.items();
  }

  protected setAll(items: T[]): void {
    this.items.set(items);
    this.persist();
  }

  protected updateItems(updater: (list: T[]) => T[]): void {
    this.items.update(updater);
    this.persist();
  }

  protected persist(): void {
    writeToStorage(this.storageKey, this.items());
  }

  protected nextId(list: T[]): number {
    return Math.max(0, ...list.map((item) => item.id)) + 1;
  }

  static todayIsoDate(): string {
    return new Date().toISOString().split('T')[0];
  }
}
