import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FuelType } from '../../enums/fuel-type.enum';
import { Car, CarInput } from '../../models/car.model';
import { CarEntity } from '../../classes/car.entity';
import { CarService } from '../../services/car.service';
import { CarModalState } from '../../types/modal-mode.type';
import { DataTableAction, DataTableColumn } from '../../../../shared/types/table.types';
import { searchCars } from '../../utilities/car-search.util';
import { downloadCarsAsJson, parseCarsFromJson } from '../../utilities/json-io.util';
import { CarStatus } from '../../enums/car-status.enum';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { CarFormComponent } from '../../components/car-form/car-form.component';

@Component({
  selector: 'app-cars-page',
  standalone: true,
  imports: [
    DecimalPipe,
    FormsModule,
    DataTableComponent,
    PaginationComponent,
    ModalComponent,
    CarFormComponent,
  ],
  templateUrl: './cars-page.component.html',
  styleUrl: './cars-page.component.css',
})
export class CarsPageComponent {
  /** Dependency Injection — inject() replaces constructor injection in modern Angular. */
  private readonly carService = inject(CarService);

  searchTerm = signal('');
  currentPage = signal(1);
  readonly pageSize = 8;

  modalMode = signal<CarModalState>(null);
  selectedId = signal<number | null>(null);
  formValue = signal<CarInput>(this.emptyForm());
  importError = signal<string | null>(null);

  readonly filtered = computed(() =>
    searchCars(this.carService.cars(), this.searchTerm())
  );

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filtered().length / this.pageSize))
  );

  readonly paginated = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  readonly selected = computed(() => {
    const id = this.selectedId();
    return id != null ? this.carService.getById(id) : undefined;
  });

  readonly columns: DataTableColumn<Car>[] = [
    { key: 'vin', label: 'VIN' },
    { key: 'make', label: 'Make' },
    { key: 'model', label: 'Model' },
    { key: 'year', label: 'Year', hideOnMobile: true },
    { key: 'color', label: 'Color', hideOnMobile: true },
    {
      key: 'price',
      label: 'Price',
      format: (v) => `$${Number(v).toLocaleString()}`,
    },
    {
      key: 'status',
      label: 'Status',
      format: (v) => String(v),
      hideOnMobile: true,
    },
  ];

  readonly rowActions: DataTableAction<Car>[] = [
    { id: 'view', label: 'View', handler: (row) => this.openView(row.id) },
    { id: 'edit', label: 'Edit', handler: (row) => this.openEdit(row.id) },
    {
      id: 'delete',
      label: 'Delete',
      variant: 'danger',
      handler: (row) => this.openDelete(row.id),
    },
  ];

  onSearch(value: string): void {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  resetSearch(): void {
    this.searchTerm.set('');
    this.currentPage.set(1);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  openCreate(): void {
    this.formValue.set(this.emptyForm());
    this.selectedId.set(null);
    this.modalMode.set('create');
  }

  openView(id: number): void {
    const car = this.carService.getById(id);
    if (!car) return;
    this.selectedId.set(id);
    this.modalMode.set('view');
  }

  openEdit(id: number): void {
    const car = this.carService.getById(id);
    if (!car) return;
    this.selectedId.set(id);
    this.formValue.set(this.carToInput(car));
    this.modalMode.set('edit');
  }

  openDelete(id: number): void {
    this.selectedId.set(id);
    this.modalMode.set('delete');
  }

  closeModal(): void {
    this.modalMode.set(null);
    this.selectedId.set(null);
    this.importError.set(null);
  }

  onFormSaved(input: CarInput): void {
    const mode = this.modalMode();
    const id = this.selectedId();
    if (mode === 'create') {
      this.carService.create(input);
    } else if (mode === 'edit' && id != null) {
      this.carService.update(id, input);
    }
    this.closeModal();
  }

  confirmDelete(): void {
    const id = this.selectedId();
    if (id != null) this.carService.delete(id);
    this.closeModal();
  }

  exportJson(): void {
    downloadCarsAsJson(this.filtered());
  }

  onImportFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (): void => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseCarsFromJson(text);
      if (!result.success) {
        this.importError.set(result.error);
        return;
      }
      this.carService.importAll(result.cars);
      this.currentPage.set(1);
      this.importError.set(null);
      input.value = '';
    };
    reader.readAsText(file);
  }

  statusClass(status: CarStatus): string {
    switch (status) {
      case CarStatus.Available:
        return 'badge badge-success';
      case CarStatus.Sold:
        return 'badge badge-muted';
      case CarStatus.Reserved:
        return 'badge badge-warning';
      default:
        return 'badge';
    }
  }

  displayName(car: Car): string {
    return new CarEntity(car).displayName;
  }

  private carToInput(car: Car): CarInput {
    const { id, createdAt, updatedAt, ...rest } = car;
    return rest;
  }

  private emptyForm(): CarInput {
    return {
      vin: CarEntity.suggestVin(),
      make: '',
      model: '',
      year: new Date().getFullYear(),
      color: '',
      mileage: 0,
      price: 0,
      fuelType: FuelType.Petrol,
      status: CarStatus.Available,
      description: '',
      imageUrl: 'https://picsum.photos/id/30/400/240',
    };
  }
}
