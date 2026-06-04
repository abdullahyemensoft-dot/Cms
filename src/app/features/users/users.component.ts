import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserInput, UserRole } from '../../core/models/user.model';
import { UserService } from '../../core/services/user.service';
import { ModalComponent } from '../../shared/components/modal/modal.component';

type ModalMode = 'create' | 'edit' | 'delete' | null;

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [FormsModule, ModalComponent],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css',
})
export class UsersComponent {
  private readonly userService = inject(UserService);

  searchTerm = signal('');
  roleFilter = signal<UserRole | 'all'>('all');
  modalMode = signal<ModalMode>(null);
  selectedId = signal<number | null>(null);
  form: UserInput = this.emptyForm();

  readonly filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const role = this.roleFilter();
    return this.userService.users().filter((u) => {
      const matchesTerm =
        !term ||
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term);
      const matchesRole = role === 'all' || u.role === role;
      return matchesTerm && matchesRole;
    });
  });

  readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? this.userService.getById(id) : undefined;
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
    const user = this.userService.getById(id);
    if (!user) return;
    this.selectedId.set(id);
    this.form = {
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      active: user.active,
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
    if (mode === 'create') {
      this.userService.create(this.form);
    } else if (mode === 'edit' && id) {
      this.userService.update(id, this.form);
    }
    this.closeModal();
  }

  confirmDelete(): void {
    const id = this.selectedId();
    if (id) this.userService.delete(id);
    this.closeModal();
  }

  private emptyForm(): UserInput {
    return {
      name: '',
      email: '',
      role: 'editor',
      avatar: 'https://i.pravatar.cc/150?u=new',
      active: true,
    };
  }
}
