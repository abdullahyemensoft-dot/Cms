import { Injectable, signal } from '@angular/core';
import { SiteSettings } from '../models/settings.model';

/**
 * CONSTANT CONFIGURATION: Default Settings
 * 
 * WHY CONSTANT vs regular variable?
 * - const prevents reassignment (immutable reference)
 * - Defined outside class = shared across all instances
 * - Memory efficient (single copy in memory)
 * - Can't be accidentally modified at runtime
 * 
 * UNDER THE HOOD:
 * JavaScript stores this in the module's closure scope.
 * All service instances reference the same object.
 * Using { ...DEFAULT_SETTINGS } when initializing creates a copy,
 * preventing accidental mutations to the original constant.
 */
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

/**
 * SETTINGS SERVICE: Global Configuration Management
 * 
 * PURPOSE:
 * - Centralize application configuration
 * - Provide reactive settings access across the app
 * - Enable runtime configuration changes
 * - Persist user/admin preferences
 * 
 * USE CASES:
 * - Theme customization
 * - Feature toggles
 * - API endpoint configuration
 * - User preferences
 * - Regional settings (date format, timezone)
 * 
 * UNDER THE HOOD - Singleton Pattern:
 * 
 * @Injectable({ providedIn: 'root' }) ensures single instance.
 * 
 * DI Container internal process:
 * 1. Check if SettingsService exists in root injector cache
 * 2. If not, call factory function to create instance
 * 3. Store instance in WeakMap<token, instance>
 * 4. Return same instance on subsequent requests
 * 
 * Memory representation:
 * RootInjector {
 *   data: WeakMap[
 *     [SettingsService, instance1],
 *     [HttpClient, instance2],
 *     ...
 *   ]
 * }
 */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  /**
   * SIGNAL-BASED SETTINGS STORAGE
   * 
   * WHY COPY DEFAULT_SETTINGS with spread operator?
   * { ...DEFAULT_SETTINGS } creates a shallow copy
   * 
   * WITHOUT COPY (BAD):
   * private readonly settingsSignal = signal<SiteSettings>(DEFAULT_SETTINGS);
   * Problem: Mutations would modify the constant!
   * 
   * WITH COPY (GOOD):
   * private readonly settingsSignal = signal<SiteSettings>({ ...DEFAULT_SETTINGS });
   * Benefit: Original DEFAULT_SETTINGS remains pristine for resets
   * 
   * UNDER THE HOOD - Signal Internal State:
   * 
   * signal<T>(initialValue) creates:
   * {
   *   _value: T,              // Current value
   *   _version: number,       // Increments on each change
   *   _consumers: Set,        // Components reading this signal
   *   _producers: Set,        // Other signals this depends on
   *   _equal: (a,b) => boolean // Equality comparison function
   * }
   * 
   * When settings change, only components that READ this signal
   * will re-render (fine-grained reactivity).
   */
  private readonly settingsSignal = signal<SiteSettings>({ ...DEFAULT_SETTINGS });

  /**
   * READONLY EXPOSURE PATTERN
   * 
   * WHY expose as readonly?
   * - Components can subscribe to changes
   * - Cannot directly modify settings (must use service methods)
   * - Preserves single source of truth
   * - Enables validation/business logic in update methods
   * 
   * UNDER THE HOOD:
   * asReadonly() returns a new Signal<T> without write methods:
   * 
   * {
   *   get: () => this.settingsSignal.get(),
   *   // No set() or update() methods
   *   [SIGNAL_TYPE]: 1  // Internal marker
   * }
   * 
   * TypeScript enforces read-only at compile time
   */
  readonly settings = this.settingsSignal.asReadonly();

  /**
   * GET CURRENT SETTINGS (Snapshot)
   * 
   * USE CASE: When you need one-time config values
   * EXAMPLE: Generating a non-reactive report, API call config
   * 
   * VS using settings signal directly:
   * - This returns plain object (not signal)
   * - No reactivity tracking
   * - Better performance for one-time reads
   * 
   * UNDER THE HOOD:
   * this.settingsSignal() calls signal.get()
   * 
   * Signal.get() internal pseudocode:
   * 
   * get(): T {
   *   // Track dependency if in reactive context
   *   const consumer = getCurrentReactiveContext();
   *   if (consumer) {
   *     this._consumers.add(consumer);
   *     consumer._producers.add(this);
   *   }
   *   return this._value;
   * }
   * 
   * @returns Current settings object (not reactive)
   */
  get(): SiteSettings {
    return this.settingsSignal();
  }

  /**
   * PARTIAL UPDATE PATTERN
   * 
   * WHY Partial<T>?
   * - Allows updating only specific settings
   * - No need to pass entire settings object
   * - Type-safe: Only valid SiteSettings keys allowed
   * 
   * USAGE EXAMPLES:
   * update({ siteName: 'My New Site' })  // Update single field
   * update({ postsPerPage: 20, allowComments: false }) // Multiple fields
   * 
   * UNDER THE HOOD - Object Merging:
   * 
   * const next = { ...current, ...partial }
   * 
   * Spread order matters:
   * 1. {...current} - Copy all existing settings
   * 2. {...partial} - Override with new values
   * 
   * Example:
   * current = { siteName: 'Old', postsPerPage: 10, ... }
   * partial = { siteName: 'New' }
   * result = { siteName: 'New', postsPerPage: 10, ... }
   * 
   * This is a shallow merge (one level deep).
   * For nested objects, you'd need deep merge.
   * 
   * IMMUTABLE UPDATE PATTERN:
   * this.settingsSignal.set(next) vs update()
   * 
   * set() - Replace entire value:
   * settingsSignal.set(newValue)
   * 
   * update() - Transform current value:
   * settingsSignal.update(current => ({ ...current, ...partial }))
   * 
   * Both are fine here since we're not using current value
   * for complex transformations.
   * 
   * @param partial - Subset of settings to update
   * @returns Complete updated settings object
   */
  update(partial: Partial<SiteSettings>): SiteSettings {
    /**
     * MERGE STRATEGY:
     * 
     * Step 1: Get current settings
     * Step 2: Create new object with current + updates
     * Step 3: Replace entire signal value
     * Step 4: Return new settings
     * 
     * This creates a new object reference every time,
     * triggering change detection in all consumers.
     */
    const next = { ...this.settingsSignal(), ...partial };
    this.settingsSignal.set(next);
    return next;
  }

  /**
   * RESET TO DEFAULTS
   * 
   * USE CASE:
   * - "Restore default settings" button
   * - Factory reset functionality
   * - After major version updates
   * 
   * UNDER THE HOOD - Why create new copy?
   * { ...DEFAULT_SETTINGS } creates fresh copy
   * 
   * WITHOUT COPY (DANGEROUS):
   * this.settingsSignal.set(DEFAULT_SETTINGS)
   * Problem: Future mutations would modify the constant!
   * 
   * WITH COPY (SAFE):
   * this.settingsSignal.set({ ...DEFAULT_SETTINGS })
   * Benefit: Each reset creates independent copy
   * 
   * PERFORMANCE NOTE:
   * Object spread is O(n) where n = number of properties.
   * For tiny objects (<20 props), this is negligible.
   * For huge configs (>1000 props), consider performance.
   * 
   * @returns Fresh copy of default settings
   */
  reset(): SiteSettings {
    this.settingsSignal.set({ ...DEFAULT_SETTINGS });
    return this.settingsSignal();
  }
}

/**
 * REAL-WORLD USAGE EXAMPLES:
 */

/**
 * EXAMPLE 1: Component with reactive settings
 * 
 * @Component({
 *   template: `
 *     <div *ngIf="settings().maintenanceMode" class="maintenance-banner">
 *       Site under maintenance
 *     </div>
 *     
 *     <h1>{{ settings().siteName }}</h1>
 *     <p>{{ settings().siteTagline }}</p>
 *     
 *     <div class="meta-info">
 *       <title>{{ settings().defaultMetaTitle }}</title>
 *       <meta name="description" content="{{ settings().defaultMetaDescription }}">
 *     </div>
 *   `
 * })
 * export class HeaderComponent {
 *   settings = this.settingsService.settings; // Reactive signal
 *   
 *   constructor(private settingsService: SettingsService) {}
 * }
 */

/**
 * EXAMPLE 2: Admin panel with settings management
 * 
 * @Component({...})
 * export class SettingsAdminComponent {
 *   settings = this.settingsService.get(); // Snapshot for form
 *   
 *   constructor(private settingsService: SettingsService) {}
 *   
 *   onSave(form: NgForm) {
 *     this.settingsService.update(form.value);
 *     this.toast.show('Settings saved successfully');
 *   }
 *   
 *   onReset() {
 *     if (confirm('Reset all settings to defaults?')) {
 *       const defaults = this.settingsService.reset();
 *       this.settings = defaults; // Update local copy
 *       this.toast.show('Settings reset to defaults');
 *     }
 *   }
 *   
 *   toggleMaintenanceMode() {
 *     this.settingsService.update({
 *       maintenanceMode: !this.settings.maintenanceMode
 *     });
 *   }
 * }
 */

/**
 * EXAMPLE 3: Feature guard using settings
 * 
 * @Injectable({ providedIn: 'root' })
 * export class MaintenanceGuard implements CanActivate {
 *   constructor(private settingsService: SettingsService) {}
 *   
 *   canActivate(): boolean {
 *     const settings = this.settingsService.get();
 *     
 *     if (settings.maintenanceMode) {
 *       this.router.navigate(['/maintenance']);
 *       return false;
 *     }
 *     return true;
 *   }
 * }
 */

/**
 * EXAMPLE 4: Blog component using multiple settings
 * 
 * @Component({...})
 * export class BlogListComponent implements OnInit {
 *   postsPerPage = computed(() => this.settingsService.settings().postsPerPage);
 *   allowComments = computed(() => this.settingsService.settings().allowComments);
 *   
 *   constructor(private settingsService: SettingsService) {}
 *   
 *   ngOnInit() {
 *     // Reactively load posts when postsPerPage changes
 *     effect(() => {
 *       const limit = this.postsPerPage();
 *       this.loadPosts(limit);
 *     });
 *   }
 * }
 */

/**
 * PERSISTENCE PATTERNS (Add these for production):
 * 
 * 1. Local Storage Sync:
 * 
 * constructor() {
 *   const saved = localStorage.getItem('app_settings');
 *   if (saved) {
 *     this.settingsSignal.set(JSON.parse(saved));
 *   }
 * }
 * 
 * update(partial: Partial<SiteSettings>): SiteSettings {
 *   const next = { ...this.settingsSignal(), ...partial };
 *   this.settingsSignal.set(next);
 *   localStorage.setItem('app_settings', JSON.stringify(next));
 *   return next;
 * }
 * 
 * 2. Backend API Sync:
 * 
 * constructor(private http: HttpClient) {
 *   this.http.get<SiteSettings>('/api/settings')
 *     .subscribe(settings => this.settingsSignal.set(settings));
 * }
 * 
 * update(partial: Partial<SiteSettings>): Observable<SiteSettings> {
 *   return this.http.patch<SiteSettings>('/api/settings', partial)
 *     .pipe(tap(newSettings => this.settingsSignal.set(newSettings)));
 * }
 * 
 * 3. Multiple Environment Support:
 * 
 * const DEFAULT_SETTINGS = environment.production 
 *   ? PROD_DEFAULTS 
 *   : DEV_DEFAULTS;
 */

/**
 * UNDER THE HOOD - CHANGE DETECTION WITH SIGNALS:
 * 
 * When settings change:
 * 
 * 1. Service: settingsSignal.set(newSettings)
 * 2. Signal: compares old vs new (using default equality)
 * 3. Signal: if different, marks as dirty
 * 4. Signal: notifies all consumer components
 * 5. Components: schedule re-render
 * 6. Components: read new value via .settings().property
 * 
 * This is more efficient than traditional Angular change detection:
 * - No zone.js polling
 * - Only affected components update
 * - No deep object comparison by default
 */

/**
 * TIPS FOR EXTENDING THIS SERVICE:
 * 
 * 1. Add validation:
 * update(partial: Partial<SiteSettings>): SiteSettings {
 *   if (partial.postsPerPage && partial.postsPerPage < 1) {
 *     throw new Error('postsPerPage must be at least 1');
 *   }
 *   if (partial.siteUrl && !this.isValidUrl(partial.siteUrl)) {
 *     throw new Error('Invalid URL format');
 *   }
 *   // ... rest of update logic
 * }
 * 
 * 2. Add computed settings:
 * readonly fullSiteTitle = computed(() => 
 *   `${this.settings().siteName} - ${this.settings().siteTagline}`
 * );
 * 
 * 3. Add setting change events:
 * private changes = new Subject<Partial<SiteSettings>>();
 * onChanges = this.changes.asObservable();
 * 
 * update(partial: Partial<SiteSettings>): SiteSettings {
 *   const next = { ...this.settingsSignal(), ...partial };
 *   this.settingsSignal.set(next);
 *   this.changes.next(partial);
 *   return next;
 * }
 * 
 * 4. Add batch updates:
 * updateMultiple(updates: Partial<SiteSettings>[]): SiteSettings {
 *   const merged = updates.reduce((acc, curr) => ({ ...acc, ...curr }), {});
 *   return this.update(merged);
 * }
 * 
 * 5. Add feature flags pattern:
 * isFeatureEnabled(feature: string): boolean {
 *   return this.settings().features?.[feature] ?? false;
 * }
 */

/**
 * PERFORMANCE CONSIDERATIONS:
 * 
 * 1. Signal reads are cheap (property access)
 * 2. Signal writes cause re-renders (avoid excessive updates)
 * 3. Use debounce for rapid updates (typing in forms)
 * 4. Consider using computed() for derived values
 * 5. settingsSignal.get() is O(1) - no performance concerns
 * 6. Object spread for settings is O(n) - fine for small objects
 */

/**
 * TESTING PATTERNS:
 * 
 * describe('SettingsService', () => {
 *   let service: SettingsService;
 *   
 *   beforeEach(() => {
 *     TestBed.configureTestingModule({});
 *     service = TestBed.inject(SettingsService);
 *   });
 *   
 *   it('should update single setting', () => {
 *     service.update({ siteName: 'Test Site' });
 *     expect(service.get().siteName).toBe('Test Site');
 *   });
 *   
 *   it('should reset to defaults', () => {
 *     service.update({ siteName: 'Modified' });
 *     service.reset();
 *     expect(service.get()).toEqual(DEFAULT_SETTINGS);
 *   });
 *   
 *   it('should maintain immutability', () => {
 *     const original = service.get();
 *     service.update({ siteName: 'Changed' });
 *     expect(original.siteName).not.toBe(service.get().siteName);
 *   });
 * });
 */