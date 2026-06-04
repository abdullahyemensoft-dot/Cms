import { Component, effect, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CarInput } from '../../models/car.model';
import { CarStatus } from '../../enums/car-status.enum';
import { FuelType } from '../../enums/fuel-type.enum';

@Component({
  selector: 'app-car-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './car-form.component.html',
  styleUrl: './car-form.component.css',
})
export class CarFormComponent {
  /** Two-way binding via input + save output (presentational component). */
  value = input.required<CarInput>();
  submitLabel = input('Save');
  saved = output<CarInput>();
  cancelled = output<void>();

  readonly fuelOptions = Object.values(FuelType);
  readonly statusOptions = Object.values(CarStatus);

  /** Local copy mutated by ngModel — synced when parent value input changes. */
  model: CarInput = this.empty();

  constructor() {
    effect(() => {
      this.model = { ...this.value() };
    });
  }

  onSubmit(): void {
    this.saved.emit({ ...this.model });
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  private empty(): CarInput {
    return {
      vin: '',
      make: '',
      model: '',
      year: new Date().getFullYear(),
      color: '',
      mileage: 0,
      price: 0,
      fuelType: FuelType.Petrol,
      status: CarStatus.Available,
      description: '',
      imageUrl: '',
    };
  }
}
