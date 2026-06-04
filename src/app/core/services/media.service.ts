import { Injectable, signal } from '@angular/core';
import { MediaItem, MediaInput } from '../models/media.model';

// @Injectable decorator makes this service available for dependency injection
// { providedIn: 'root' } means Angular creates a single, shared instance (singleton) 
// available throughout the entire application
@Injectable({ providedIn: 'root' })
export class MediaService {
  // SIGNAL: Reactive state management (Angular 16+ feature)
  // private - only accessible within this service
  // readonly - signal value cannot be reassigned (but its contents can be updated)
  // Initially populated with mock data from generateMock()
  private readonly items = signal<MediaItem[]>(this.generateMock());

  // EXPOSED READONLY SIGNAL: Components can subscribe to changes but cannot modify directly
  // This maintains encapsulation - only service methods can update the state
  readonly media = this.items.asReadonly();

  /**
   * Get all media items (non-reactive snapshot)
   * @returns Current array of all media items
   * Note: Use .asReadonly() signal for reactive updates
   */
  getAll(): MediaItem[] {
    return this.items();
  }

  /**
   * Find a single media item by its ID
   * @param id - Numeric ID of the media item
   * @returns Media item if found, undefined otherwise
   */
  getById(id: number): MediaItem | undefined {
    return this.items().find((m) => m.id === id);
  }

  /**
   * Create a new media item
   * @param input - Media data without id/created_at (using MediaInput type)
   * @returns The newly created MediaItem with generated id and timestamp
   * 
   * Process:
   * 1. Generate new ID (max existing ID + 1, handles empty array case)
   * 2. Merge input with generated id and current date
   * 3. Update signal state immutably (create new array)
   */
  create(input: MediaInput): MediaItem {
    // Calculate next ID: find max ID in current list, add 1
    // Math.max(0, ...) handles empty array by using 0 as fallback
    const id = Math.max(0, ...this.items().map((m) => m.id)) + 1;
    
    // Construct complete MediaItem with auto-generated fields
    const item: MediaItem = {
      id,
      ...input,                          // Spread all user-provided fields
      created_at: new Date().toISOString().split('T')[0], // YYYY-MM-DD format only
    };
    
    // Update state immutably: create new array with existing items + new item
    this.items.update((list) => [...list, item]);
    return item;
  }

  /**
   * Update an existing media item partially
   * @param id - ID of item to update
   * @param input - Partial update data (any subset of MediaInput fields)
   * @returns Updated item if found, undefined otherwise
   * 
   * Note: Using Partial<MediaInput> allows updating only specific fields
   * Example: update(1, { name: 'new-name.jpg' }) keeps all other fields
   */
  update(id: number, input: Partial<MediaInput>): MediaItem | undefined {
    let updated: MediaItem | undefined;
    
    // Update state immutably: map through array and replace matching item
    this.items.update((list) =>
      list.map((m) => {
        if (m.id !== id) return m;  // Leave unchanged items as-is
        // Create updated copy by merging existing item with new data
        updated = { ...m, ...input };
        return updated;
      })
    );
    return updated;
  }

  /**
   * Delete a media item by ID
   * @param id - ID of item to remove
   * 
   * Uses filter to create new array excluding the target item
   */
  delete(id: number): void {
    this.items.update((list) => list.filter((m) => m.id !== id));
  }

  /**
   * PRIVATE METHOD: Generate mock data for development/demo
   * @returns Array of 18 mock MediaItems
   * 
   * Mock data generation:
   * - Creates 18 items (Array.from length)
   * - Cycles through types: image, image, image, document, video (repeats every 5)
   * - Real image URLs from picsum.photos (LoremFlickr alternative)
   * - Random file sizes between 120-2520 KB
   * - Alternating uploaders (Abdullah/Ali)
   * - Created dates spread across last 18 days
   */
  private generateMock(): MediaItem[] {
    return Array.from({ length: 18 }, (_, i) => {
      const n = i + 1;
      // Cycle through media types: first 3 items are images, then document, then video
      // Index mod 5 ensures pattern repeats: image, image, image, document, video
      const type = (['image', 'image', 'image', 'document', 'video'] as const)[i % 5];
      
      return {
        id: n,
        // Dynamic file extension based on media type
        name: `asset-${n}.${type === 'image' ? 'jpg' : type === 'video' ? 'mp4' : 'pdf'}`,
        // Real image URL for images, placeholder '#' for other types
        url: type === 'image' ? `https://picsum.photos/id/${n + 30}/400/300` : '#',
        type,
        sizeKb: Math.floor(Math.random() * 2400) + 120, // Random size between 120-2520KB
        alt: `Media asset ${n}`,
        uploadedBy: ['Abdullah', 'Ali'][i % 2], // Alternates between two users
        created_at: new Date(Date.now() - n * 86400000).toISOString().split('T')[0], // n days ago
      };
    });
  }
}