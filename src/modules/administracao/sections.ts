import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';

const admin = UserRole.ADMINISTRADOR;

export interface AdministrationSection {
  label: string;
  href: string;
  role: UserRole;
}

export const administrationSections = [
  {
    label: 'Administradores',
    href: '/administracao/administradores',
    role: admin,
  },
  {
    label: 'Operadores',
    href: '/administracao/operadores',
    role: UserRole.OPERADOR,
  },
  {
    label: 'Despachantes',
    href: '/administracao/despachantes',
    role: UserRole.DESPACHANTE,
  },
] satisfies AdministrationSection[];

export const administrationSectionsByRole: Record<
  UserRole,
  AdministrationSection
> = {
  [UserRole.ADMINISTRADOR]: administrationSections[0],
  [UserRole.OPERADOR]: administrationSections[1],
  [UserRole.DESPACHANTE]: administrationSections[2],
};

export const allowedRolesBySection: Record<UserRole, readonly UserRole[]> = {
  [UserRole.ADMINISTRADOR]: [UserRole.ADMINISTRADOR],
  [UserRole.OPERADOR]: [UserRole.ADMINISTRADOR],
  [UserRole.DESPACHANTE]: [UserRole.ADMINISTRADOR, UserRole.OPERADOR],
};
