import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    @if (totalPages() > 1) {
      <nav class="pagination" aria-label="Pagination">
        <button
          type="button"
          class="page-btn"
          [disabled]="currentPage() <= 1"
          (click)="pageChange.emit(currentPage() - 1)"
        >
          Prev
        </button>
        @for (page of pageNumbers(); track page) {
          <button
            type="button"
            class="page-btn"
            [class.active]="currentPage() === page"
            (click)="pageChange.emit(page)"
          >
            {{ page }}
          </button>
        }
        <button
          type="button"
          class="page-btn"
          [disabled]="currentPage() >= totalPages()"
          (click)="pageChange.emit(currentPage() + 1)"
        >
          Next
        </button>
      </nav>
    }
  `,
  styles: `
    .pagination {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
      justify-content: center;
      margin-top: 1.25rem;
    }
    .page-btn {
      min-width: 2.25rem;
      padding: 0.4rem 0.65rem;
      border: 1px solid var(--border, #e2e8f0);
      border-radius: 0.5rem;
      background: white;
      cursor: pointer;
      font-size: 0.85rem;
    }
    .page-btn.active {
      background: var(--primary, #3b82f6);
      color: white;
      border-color: var(--primary, #3b82f6);
    }
    .page-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
  `,
})
export class PaginationComponent {
  currentPage = input(1);
  totalPages = input(1);
  pageChange = output<number>();

  pageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }
}
