import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product, ProductInput } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { ModalComponent } from '../../shared/components/modal/modal.component';

type ModalMode = 'create' | 'edit' | 'view' | 'delete' | null;

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, ModalComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent {
  private readonly productService = inject(ProductService);

  searchTerm = signal('');
  currentPage = signal(1);
  readonly pageSize = 12;

  modalMode = signal<ModalMode>(null);
  selectedId = signal<number | null>(null);

  form: ProductInput = this.emptyForm();

  readonly filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    let list = this.productService.products();
    if (term) {
      list = list.filter(
        (p) =>
          p.sku.toLowerCase().includes(term) ||
          p.name.toLowerCase().includes(term) ||
          p.brand.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term)
      );
    }
    return list;
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filtered().length / this.pageSize))
  );

  readonly paginated = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? this.productService.getById(id) : undefined;
  });

  readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1)
  );

  onSearch(value: string): void {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  resetSearch(): void {
    this.searchTerm.set('');
    this.currentPage.set(1);
  }

  setPage(page: number): void {
    this.currentPage.set(page);
  }

  openCreate(): void {
    this.form = this.emptyForm();
    this.selectedId.set(null);
    this.modalMode.set('create');
  }

  openView(id: number): void {
    const p = this.productService.getById(id);
    if (!p) return;
    this.selectedId.set(id);
    this.modalMode.set('view');
  }

  openEdit(id: number): void {
    const p = this.productService.getById(id);
    if (!p) return;
    this.selectedId.set(id);
    this.form = { ...p };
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
      this.productService.create(this.form);
    } else if (mode === 'edit' && id) {
      this.productService.update(id, this.form);
    }
    this.closeModal();
  }

  confirmDelete(): void {
    const id = this.selectedId();
    if (id) this.productService.delete(id);
    this.closeModal();
  }

  exportCsv(): void {
    const headers = [
      'id', 'sku', 'name', 'description', 'qty', 'price', 'category', 'brand', 'status',
    ];
    const rows = this.filtered().map((p) =>
      headers.map((h) => JSON.stringify(p[h as keyof Product] ?? '')).join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `products_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  private emptyForm(): ProductInput {
    return {
      sku: '',
      name: '',
      description: '',
      qty: 1,
      price: 0,
      category: 'Electronics',
      brand: '',
      mainimage: 'https://picsum.photos/id/1/300/200',
      width: 10,
      height: 10,
      weight: 0.5,
      status: 'active',
    };
  }
}
