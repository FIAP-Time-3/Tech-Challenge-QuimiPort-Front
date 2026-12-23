import type { UserRole } from '@/infrastructure/backend/dtos/user.dtos';

export interface AdministrationUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: boolean;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  status?: boolean;
}

export interface UpdateUserInput {
  name: string;
  email: string;
  status: boolean;
}

export interface ResetUserPasswordInput {
  newPassword: string;
}
