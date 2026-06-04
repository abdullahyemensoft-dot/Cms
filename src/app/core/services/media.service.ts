import { Injectable, signal } from '@angular/core';
import { MediaItem, MediaInput } from '../models/media.model';

@Injectable({ providedIn: 'root' })
export class MediaService {
  private readonly items = signal<MediaItem[]>(this.generateMock());

  readonly media = this.items.asReadonly();

  getAll(): MediaItem[] {
    return this.items();
  }

  getById(id: number): MediaItem | undefined {
    return this.items().find((m) => m.id === id);
  }

  create(input: MediaInput): MediaItem {
    const id = Math.max(0, ...this.items().map((m) => m.id)) + 1;
    const item: MediaItem = {
      id,
      ...input,
      created_at: new Date().toISOString().split('T')[0],
    };
    this.items.update((list) => [...list, item]);
    return item;
  }

  update(id: number, input: Partial<MediaInput>): MediaItem | undefined {
    let updated: MediaItem | undefined;
    this.items.update((list) =>
      list.map((m) => {
        if (m.id !== id) return m;
        updated = { ...m, ...input };
        return updated;
      })
    );
    return updated;
  }

  delete(id: number): void {
    this.items.update((list) => list.filter((m) => m.id !== id));
  }

  private generateMock(): MediaItem[] {
    return Array.from({ length: 18 }, (_, i) => {
      const n = i + 1;
      const type = (['image', 'image', 'image', 'document', 'video'] as const)[i % 5];
      return {
        id: n,
        name: `asset-${n}.${type === 'image' ? 'jpg' : type === 'video' ? 'mp4' : 'pdf'}`,
        url: type === 'image' ? `https://picsum.photos/id/${n + 30}/400/300` : '#',
        type,
        sizeKb: Math.floor(Math.random() * 2400) + 120,
        alt: `Media asset ${n}`,
        uploadedBy: ['Abdullah', 'Ali'][i % 2],
        created_at: new Date(Date.now() - n * 86400000).toISOString().split('T')[0],
      };
    });
  }
}
