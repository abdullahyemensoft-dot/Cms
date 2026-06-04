import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SiteSettings } from '../../core/models/settings.model';
import { SettingsService } from '../../core/services/settings.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css',
})
export class SettingsComponent {
  private readonly settingsService = inject(SettingsService);

  form = signal<SiteSettings>({ ...this.settingsService.get() });
  saved = signal(false);

  save(): void {
    this.settingsService.update(this.form());
    this.saved.set(true);
    setTimeout(() => this.saved.set(false), 2500);
  }

  reset(): void {
    const defaults = this.settingsService.reset();
    this.form.set({ ...defaults });
  }

  updateField<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]): void {
    this.form.update((f) => ({ ...f, [key]: value }));
  }
}
