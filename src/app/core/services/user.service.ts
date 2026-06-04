import { Injectable, signal } from '@angular/core';
import { CmsUser, UserInput } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly items = signal<CmsUser[]>([
    {
      id: 1,
      name: 'Abdullah Esmail',
      email: 'abdullah@cms.local',
      role: 'admin',
      avatar: 'https://i.pravatar.cc/150?u=1',
      active: true,
      lastLogin: new Date().toISOString().split('T')[0],
      created_at: '2024-01-15',
    },
    {
      id: 2,
      name: 'Ali Hassan',
      email: 'ali@cms.local',
      role: 'editor',
      avatar: 'https://i.pravatar.cc/150?u=2',
      active: true,
      lastLogin: '2025-05-28',
      created_at: '2024-03-10',
    },
    {
      id: 3,
      name: 'Sara Ahmed',
      email: 'sara@cms.local',
      role: 'editor',
      avatar: 'https://i.pravatar.cc/150?u=3',
      active: true,
      lastLogin: '2025-06-01',
      created_at: '2024-06-22',
    },
    {
      id: 4,
      name: 'Guest Viewer',
      email: 'viewer@cms.local',
      role: 'viewer',
      avatar: 'https://i.pravatar.cc/150?u=4',
      active: false,
      lastLogin: '2025-02-14',
      created_at: '2024-11-01',
    },
  ]);

  readonly users = this.items.asReadonly();

  getAll(): CmsUser[] {
    return this.items();
  }

  getById(id: number): CmsUser | undefined {
    return this.items().find((u) => u.id === id);
  }

  create(input: UserInput): CmsUser {
    const id = Math.max(0, ...this.items().map((u) => u.id)) + 1;
    const user: CmsUser = {
      id,
      ...input,
      lastLogin: input.lastLogin ?? '—',
      created_at: new Date().toISOString().split('T')[0],
    };
    this.items.update((list) => [...list, user]);
    return user;
  }

  update(id: number, input: Partial<UserInput>): CmsUser | undefined {
    let updated: CmsUser | undefined;
    this.items.update((list) =>
      list.map((u) => {
        if (u.id !== id) return u;
        updated = { ...u, ...input };
        return updated;
      })
    );
    return updated;
  }

  delete(id: number): void {
    this.items.update((list) => list.filter((u) => u.id !== id));
  }
}
