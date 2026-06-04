import { Injectable, signal } from '@angular/core';
import { Tag, TagInput } from '../models/tag.model';

@Injectable({ providedIn: 'root' })
export class TagService {
  private readonly items = signal<Tag[]>([
    { id: 1, name: 'Angular', slug: 'angular', color: '#dd0031', description: 'Angular framework', postCount: 4 },
    { id: 2, name: 'TypeScript', slug: 'typescript', color: '#3178c6', description: 'Typed JavaScript', postCount: 6 },
    { id: 3, name: 'Tutorial', slug: 'tutorial', color: '#10b981', description: 'How-to guides', postCount: 8 },
    { id: 4, name: 'News', slug: 'news', color: '#f59e0b', description: 'Announcements', postCount: 3 },
    { id: 5, name: 'Design', slug: 'design', color: '#8b5cf6', description: 'UI and UX', postCount: 2 },
  ]);

  readonly tags = this.items.asReadonly();

  getAll(): Tag[] {
    return this.items();
  }

  getById(id: number): Tag | undefined {
    return this.items().find((t) => t.id === id);
  }

  create(input: TagInput): Tag {
    const id = Math.max(0, ...this.items().map((t) => t.id)) + 1;
    const tag: Tag = { id, ...input, postCount: 0 };
    this.items.update((list) => [...list, tag]);
    return tag;
  }

  update(id: number, input: Partial<TagInput>): Tag | undefined {
    let updated: Tag | undefined;
    this.items.update((list) =>
      list.map((t) => {
        if (t.id !== id) return t;
        updated = { ...t, ...input };
        return updated;
      })
    );
    return updated;
  }

  delete(id: number): void {
    this.items.update((list) => list.filter((t) => t.id !== id));
  }

  syncPostCounts(postTagMap: Map<number, number>): void {
    this.items.update((list) =>
      list.map((t) => ({ ...t, postCount: postTagMap.get(t.id) ?? 0 }))
    );
  }
}
