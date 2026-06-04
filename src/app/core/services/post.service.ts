import { Injectable, signal } from '@angular/core';
import { Post, PostInput } from '../models/post.model';

@Injectable({ providedIn: 'root' })
export class PostService {
  private readonly items = signal<Post[]>(this.generateMock());

  readonly posts = this.items.asReadonly();

  getAll(): Post[] {
    return this.items();
  }

  getById(id: number): Post | undefined {
    return this.items().find((p) => p.id === id);
  }

  create(input: PostInput): Post {
    const id = Math.max(0, ...this.items().map((p) => p.id)) + 1;
    const today = new Date().toISOString().split('T')[0];
    const post: Post = { id, ...input, created_at: today, updated: today };
    this.items.update((list) => [...list, post]);
    return post;
  }

  update(id: number, input: Partial<PostInput>): Post | undefined {
    const today = new Date().toISOString().split('T')[0];
    let updated: Post | undefined;
    this.items.update((list) =>
      list.map((p) => {
        if (p.id !== id) return p;
        updated = { ...p, ...input, updated: today };
        return updated;
      })
    );
    return updated;
  }

  delete(id: number): void {
    this.items.update((list) => list.filter((p) => p.id !== id));
  }

  private generateMock(): Post[] {
    const titles = [
      'Getting Started with Angular 19',
      'Building a CMS Dashboard',
      'TypeScript Best Practices',
      'Responsive Admin UI Patterns',
      'State Management with Signals',
    ];
    return titles.map((title, i) => {
      const n = i + 1;
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      return {
        id: n,
        title,
        slug,
        excerpt: `A short introduction to ${title.toLowerCase()}.`,
        content: `Full article content for "${title}". Lorem ipsum dolor sit amet.`,
        author: ['Abdullah', 'Ali', 'Sara'][i % 3],
        tagIds: [(i % 5) + 1, ((i + 1) % 5) + 1],
        status: (['published', 'draft', 'published', 'archived', 'published'] as const)[i % 5],
        featuredImage: `https://picsum.photos/id/${n + 20}/400/240`,
        created_at: new Date(Date.now() - n * 172800000).toISOString().split('T')[0],
        updated: new Date().toISOString().split('T')[0],
      };
    });
  }
}
