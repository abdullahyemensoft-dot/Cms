import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TagInput } from '../../core/models/tag.model';
import { TagService } from '../../core/services/tag.service';
import { ModalComponent } from '../../shared/components/modal/modal.component';

type ModalMode = 'create' | 'edit' | 'delete' | null;

@Component({
  selector: 'app-tags',
  standalone: true,
  imports: [FormsModule, ModalComponent],
  templateUrl: './tags.component.html',
  styleUrl: './tags.component.css',
})
export class TagsComponent {
  private readonly tagService = inject(TagService);

  searchTerm = signal('');
  modalMode = signal<ModalMode>(null);
  selectedId = signal<number | null>(null);
  form: TagInput = this.emptyForm();

  readonly filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.tagService.tags().filter(
      (t) =>
        !term ||
        t.name.toLowerCase().includes(term) ||
        t.slug.toLowerCase().includes(term)
    );
  });

  readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? this.tagService.getById(id) : undefined;
  });

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  openCreate(): void {
    this.form = this.emptyForm();
    this.selectedId.set(null);
    this.modalMode.set('create');
  }

  openEdit(id: number): void {
    const tag = this.tagService.getById(id);
    if (!tag) return;
    this.selectedId.set(id);
    this.form = {
      name: tag.name,
      slug: tag.slug,
      color: tag.color,
      description: tag.description,
    };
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
    if (!this.form.slug && this.form.name) {
      this.form.slug = this.form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    if (mode === 'create') {
      this.tagService.create(this.form);
    } else if (mode === 'edit' && id) {
      this.tagService.update(id, this.form);
    }
    this.closeModal();
  }

  confirmDelete(): void {
    const id = this.selectedId();
    if (id) this.tagService.delete(id);
    this.closeModal();
  }

  private emptyForm(): TagInput {
    return {
      name: '',
      slug: '',
      color: '#3b82f6',
      description: '',
    };
  }
}
