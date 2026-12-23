import axios from 'axios';
import type {
  UserResponseDto,
  UserRole,
} from '@/infrastructure/backend/dtos/user.dtos';
import { userApiRoutes } from '@/infrastructure/backend/routes/user.routes';
import type {
  AdministrationUser,
  CreateUserInput,
  ResetUserPasswordInput,
  UpdateUserInput,
} from '@/modules/administracao/models/user';

function paraUsuario(data: UserResponseDto): AdministrationUser {
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    status: data.status,
  };
}

export async function buscarUsuario(
  role: UserRole,
  id: number,
): Promise<AdministrationUser | null> {
  try {
    const { data } = await userApiRoutes.findOne(role, id);
    return paraUsuario(data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function criarUsuario(
  role: UserRole,
  input: CreateUserInput,
): Promise<AdministrationUser> {
  const { data } = await userApiRoutes.create(role, {
    name: input.name,
    email: input.email,
    password: input.password,
    ...(input.status === undefined ? {} : { status: input.status }),
  });
  return paraUsuario(data);
}

export async function atualizarUsuario(
  role: UserRole,
  id: number,
  input: UpdateUserInput,
): Promise<AdministrationUser> {
  const { data } = await userApiRoutes.update(role, id, {
    name: input.name,
    email: input.email,
    status: input.status,
  });
  return paraUsuario(data);
}

export async function inativarUsuario(
  role: UserRole,
  id: number,
): Promise<void> {
  await userApiRoutes.remove(role, id);
}

export async function redefinirSenhaUsuario(
  role: UserRole,
  id: number,
  input: ResetUserPasswordInput,
): Promise<AdministrationUser> {
  const { data } = await userApiRoutes.resetPassword(role, id, {
    newPassword: input.newPassword,
  });
  return paraUsuario(data);
}
