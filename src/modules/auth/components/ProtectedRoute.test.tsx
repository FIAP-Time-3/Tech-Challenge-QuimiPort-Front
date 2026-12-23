import { render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import {
  clearExplicitLogout,
  clearLoginFlash,
  markExplicitLogout,
  readLoginFlash,
} from '@/shared/navigation/navigationFlash.storage';
import ProtectedRoute from './ProtectedRoute';

const mockReplace = vi.fn();
let mockPathname = '/produtos/novo';

const mockValidateSession = vi.fn<() => Promise<boolean>>();
const mockUseCurrentUser =
  vi.fn<() => { name: string; role: UserRole | null; initials: string }>();

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock('@/modules/auth/hooks/useCurrentUser', () => ({
  useCurrentUser: () => mockUseCurrentUser(),
}));

vi.mock('@/modules/auth/use-cases/validateSession', () => ({
  validateSession: () => mockValidateSession(),
}));

vi.mock('@/shared/components/layout/AppLayout', () => ({
  AppLayout: ({ children }: { children?: ReactNode }) => (
    <div data-testid="app-layout">{children}</div>
  ),
}));

describe('ProtectedRoute', () => {
  beforeEach(() => {
    mockPathname = '/produtos/novo';
    mockReplace.mockReset();
    mockValidateSession.mockReset();
    mockUseCurrentUser.mockReset();
    clearLoginFlash();
    clearExplicitLogout();
  });

  it('exibe estado de carregamento enquanto valida a sessão', () => {
    mockUseCurrentUser.mockReturnValue({
      name: 'Maria Operadora',
      role: UserRole.OPERADOR,
      initials: 'MO',
    });
    mockValidateSession.mockReturnValue(new Promise<boolean>(() => {}));

    render(
      <ProtectedRoute>
        <p>Conteúdo protegido</p>
      </ProtectedRoute>,
    );

    expect(screen.getByText('Verificando acesso...')).toBeInTheDocument();
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument();
  });

  it('redireciona para /login com flash de acesso negado quando sessão é inválida em rota interna', async () => {
    mockPathname = '/produtos/novo';
    mockUseCurrentUser.mockReturnValue({
      name: 'Usuário',
      role: null,
      initials: 'U',
    });
    mockValidateSession.mockResolvedValue(false);

    render(
      <ProtectedRoute>
        <p>Conteúdo protegido</p>
      </ProtectedRoute>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/login');
    });
    expect(readLoginFlash()).toEqual({ accessDenied: true });
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument();
  });

  it('não grava flash de acesso negado ao redirecionar após logout explícito', async () => {
    mockPathname = '/cargas';
    markExplicitLogout();
    mockUseCurrentUser.mockReturnValue({
      name: 'Usuário',
      role: null,
      initials: 'U',
    });
    mockValidateSession.mockResolvedValue(false);

    render(
      <ProtectedRoute>
        <p>Conteúdo protegido</p>
      </ProtectedRoute>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/login');
    });
    expect(readLoginFlash()).toBeNull();
  });

  it('renderiza o conteúdo quando o usuário possui perfil autorizado', async () => {
    mockUseCurrentUser.mockReturnValue({
      name: 'Carlos Operador',
      role: UserRole.OPERADOR,
      initials: 'CO',
    });
    mockValidateSession.mockResolvedValue(true);

    render(
      <ProtectedRoute
        allowedRoles={[UserRole.ADMINISTRADOR, UserRole.OPERADOR]}
      >
        <p>Cadastro de produto</p>
      </ProtectedRoute>,
    );

    expect(await screen.findByText('Cadastro de produto')).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('renderiza AccessDeniedPage quando o perfil não tem permissão para a rota', async () => {
    mockUseCurrentUser.mockReturnValue({
      name: 'Ana Despachante',
      role: UserRole.DESPACHANTE,
      initials: 'AD',
    });
    mockValidateSession.mockResolvedValue(true);

    render(
      <ProtectedRoute
        allowedRoles={[UserRole.ADMINISTRADOR, UserRole.OPERADOR]}
      >
        <p>Cadastro de produto</p>
      </ProtectedRoute>,
    );

    expect(
      await screen.findByRole('heading', { name: 'Acesso Negado' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Seu perfil não tem permissão para acessar esta página.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Voltar à Visão Geral' }),
    ).toHaveAttribute('href', '/');
    expect(screen.getByTestId('app-layout')).toBeInTheDocument();
    expect(screen.queryByText('Cadastro de produto')).not.toBeInTheDocument();
  });

  it('reutiliza sessão já validada em ProtectedRoute aninhado sem duplicar AppLayout', async () => {
    mockUseCurrentUser.mockReturnValue({
      name: 'Ana Despachante',
      role: UserRole.DESPACHANTE,
      initials: 'AD',
    });
    mockValidateSession.mockResolvedValue(true);

    render(
      <ProtectedRoute>
        <ProtectedRoute allowedRoles={[UserRole.ADMINISTRADOR]}>
          <p>Área exclusiva de admin</p>
        </ProtectedRoute>
      </ProtectedRoute>,
    );

    expect(
      await screen.findByRole('heading', { name: 'Acesso Negado' }),
    ).toBeInTheDocument();
    expect(mockValidateSession).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('app-layout')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Área exclusiva de admin'),
    ).not.toBeInTheDocument();
  });
});
