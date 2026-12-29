import type { UserRole } from '@/infrastructure/backend/dtos/user.dtos';

// Rótulos exibidos ao lado do nome do responsável técnico
export const rotulosPerfilResponsavel: Record<UserRole, string> = {
  ADMINISTRADOR: 'Administrador',
  OPERADOR: 'Operador',
  DESPACHANTE: 'Despachante',
};
