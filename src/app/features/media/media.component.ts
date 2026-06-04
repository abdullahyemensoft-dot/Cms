import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MediaInput, MediaType } from '../../core/models/media.model';
import { MediaService } from '../../core/services/media.service';
import { ModalComponent } from '../../shared/components/modal/modal.component';

type ModalMode = 'create' | 'edit' | 'delete' | 'view' | null;

@Component({
  selector: 'app-media',
  standalone: true,
  imports: [FormsModule, ModalComponent],
  templateUrl: './media.component.html',
  styleUrl: './media.component.css',
})
export class MediaComponent {
  private readonly mediaService = inject(MediaService);

  searchTerm = signal('');
  typeFilter = signal<MediaType | 'all'>('all');
  modalMode = signal<ModalMode>(null);
  selectedId = signal<number | null>(null);
  form: MediaInput = this.emptyForm();

  readonly filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const type = this.typeFilter();
    return this.mediaService.media().filter((m) => {
      const matchesTerm =
        !term ||
        m.name.toLowerCase().includes(term) ||
        m.alt.toLowerCase().includes(term) ||
        m.uploadedBy.toLowerCase().includes(term);
      const matchesType = type === 'all' || m.type === type;
      return matchesTerm && matchesType;
    });
  });

  readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? this.mediaService.getById(id) : undefined;
  });

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  openCreate(): void {
    this.form = this.emptyForm();
    this.selectedId.set(null);
    this.modalMode.set('create');
  }

  openView(id: number): void {
    this.selectedId.set(id);
    this.modalMode.set('view');
  }

  openEdit(id: number): void {
    const item = this.mediaService.getById(id);
    if (!item) return;
    this.selectedId.set(id);
    this.form = { ...item };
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
    if (mode === 'create') {
      this.mediaService.create(this.form);
    } else if (mode === 'edit' && id) {
      this.mediaService.update(id, this.form);
    }
    this.closeModal();
  }

  confirmDelete(): void {
    const id = this.selectedId();
    if (id) this.mediaService.delete(id);
    this.closeModal();
  }

  formatSize(kb: number): string {
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
  }

  private emptyForm(): MediaInput {
    return {
      name: '',
      url: 'https://picsum.photos/id/50/400/300',
      type: 'image',
      sizeKb: 256,
      alt: '',
      uploadedBy: 'Abdullah',
    };
  }
}
