export type UserRole = 'admin' | 'editor' | 'viewer';

export interface CmsUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  active: boolean;
  lastLogin: string;
  created_at: string;
}

export type UserInput = Omit<CmsUser, 'id' | 'created_at' | 'lastLogin'> & {
  lastLogin?: string;
};
