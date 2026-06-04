import { Injectable, signal } from '@angular/core';
import { SiteSettings } from '../models/settings.model';

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'NewAngular CMS',
  siteTagline: 'Content management made simple',
  siteUrl: 'https://localhost:4200',
  adminEmail: 'admin@cms.local',
  postsPerPage: 10,
  allowComments: true,
  maintenanceMode: false,
  defaultMetaTitle: 'NewAngular CMS',
  defaultMetaDescription: 'A modern content management dashboard built with Angular.',
  timezone: 'UTC',
  dateFormat: 'YYYY-MM-DD',
};

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly settingsSignal = signal<SiteSettings>({ ...DEFAULT_SETTINGS });

  readonly settings = this.settingsSignal.asReadonly();

  get(): SiteSettings {
    return this.settingsSignal();
  }

  update(partial: Partial<SiteSettings>): SiteSettings {
    const next = { ...this.settingsSignal(), ...partial };
    this.settingsSignal.set(next);
    return next;
  }

  reset(): SiteSettings {
    this.settingsSignal.set({ ...DEFAULT_SETTINGS });
    return this.settingsSignal();
  }
}
