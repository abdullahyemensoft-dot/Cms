import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PostInput, PostStatus } from '../../core/models/post.model';
import { PostService } from '../../core/services/post.service';
import { TagService } from '../../core/services/tag.service';
import { ModalComponent } from '../../shared/components/modal/modal.component';

type ModalMode = 'create' | 'edit' | 'delete' | null;

@Component({
  selector: 'app-posts',
  standalone: true,
  imports: [FormsModule, ModalComponent],
  templateUrl: './posts.component.html',
  styleUrl: './posts.component.css',
})
export class PostsComponent {
  private readonly postService = inject(PostService);
  private readonly tagService = inject(TagService);

  searchTerm = signal('');
  statusFilter = signal<PostStatus | 'all'>('all');
  modalMode = signal<ModalMode>(null);
  selectedId = signal<number | null>(null);
  form: PostInput = this.emptyForm();

  readonly tags = this.tagService.tags;
  readonly filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    return this.postService.posts().filter((p) => {
      const matchesTerm =
        !term ||
        p.title.toLowerCase().includes(term) ||
        p.slug.toLowerCase().includes(term) ||
        p.author.toLowerCase().includes(term);
      const matchesStatus = status === 'all' || p.status === status;
      return matchesTerm && matchesStatus;
    });
  });

  readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? this.postService.getById(id) : undefined;
  });

  tagName(id: number): string {
    return this.tagService.getById(id)?.name ?? `#${id}`;
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  openCreate(): void {
    this.form = this.emptyForm();
    this.selectedId.set(null);
    this.modalMode.set('create');
  }

  openEdit(id: number): void {
    const post = this.postService.getById(id);
    if (!post) return;
    this.selectedId.set(id);
    this.form = { ...post };
    this.modalMode.set('edit');
  }

  openDelete(id: number): void {
    this.selectedId.set(id);
    this.modalMode.set('delete');
  }

  closeModal(): void {
    this.modalMode.set(null);
    this.selectedId.set(null);
  }

  save(): void {
    const mode = this.modalMode();
    const id = this.selectedId();
    if (!this.form.slug && this.form.title) {
      this.form.slug = this.form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    if (mode === 'create') {
      this.postService.create(this.form);
    } else if (mode === 'edit' && id) {
      this.postService.update(id, this.form);
    }
    this.closeModal();
  }

  confirmDelete(): void {
    const id = this.selectedId();
    if (id) this.postService.delete(id);
    this.closeModal();
  }

  toggleTag(tagId: number): void {
    const ids = [...this.form.tagIds];
    const idx = ids.indexOf(tagId);
    if (idx >= 0) ids.splice(idx, 1);
    else ids.push(tagId);
    this.form.tagIds = ids;
  }

  hasTag(tagId: number): boolean {
    return this.form.tagIds.includes(tagId);
  }

  private emptyForm(): PostInput {
    return {
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      author: 'Abdullah',
      tagIds: [],
      status: 'draft',
      featuredImage: 'https://picsum.photos/id/42/400/240',
    };
  }
}
