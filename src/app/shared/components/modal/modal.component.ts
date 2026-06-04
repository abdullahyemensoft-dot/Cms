import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    @if (open()) {
      <div class="modal-backdrop" (click)="onBackdrop($event)">
        <div class="modal-card" role="dialog">
          <ng-content />
        </div>
      </div>
    }
  `,
  styles: `
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      backdrop-filter: blur(3px);
      padding: 1rem;
    }
    .modal-card {
      background: white;
      max-width: 560px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      border-radius: 1.5rem;
      padding: 1.5rem;
      box-shadow: 0 25px 40px rgba(0, 0, 0, 0.2);
    }
  `,
})
export class ModalComponent {
  open = input(false);
  closed = output<void>();

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
