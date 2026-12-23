import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import type { ProdutoQuimico } from '@/modules/produtoQuimico/models/produtoQuimico';
import DetalhesProdutoQuimicoPage from './DetalhesProdutoQuimicoPage';

const mockUseCurrentUser =
  vi.fn<() => { name: string; role: UserRole | null; initials: string }>();
const mockBuscarProduto =
  vi.fn<(id: number) => Promise<ProdutoQuimico | null>>();
const mockInativarProduto = vi.fn<(id: number) => Promise<void>>();

vi.mock('@/modules/auth/hooks/useCurrentUser', () => ({
  useCurrentUser: () => mockUseCurrentUser(),
}));

vi.mock('@/modules/produtoQuimico/use-cases/buscarProdutoQuimico', () => ({
  buscarProdutoQuimico: (id: number) => mockBuscarProduto(id),
}));

vi.mock('@/modules/produtoQuimico/use-cases/inativarProdutoQuimico', () => ({
  inativarProdutoQuimico: (id: number) => mockInativarProduto(id),
}));

const produtoAtivo: ProdutoQuimico = {
  id: 7,
  nome: 'Picrato de Amônio',
  numeroONU: '0004',
  descricao: 'Produto explosivo',
  classeRisco: 1,
  status: true,
  createdAt: '2026-01-10T10:00:00.000Z',
  updatedAt: '2026-01-12T15:30:00.000Z',
};

describe('DetalhesProdutoQuimicoPage', () => {
  beforeEach(() => {
    mockBuscarProduto.mockResolvedValue(produtoAtivo);
    mockInativarProduto.mockResolvedValue(undefined);
  });

  it('oculta Editar produto e Inativar produto para DESPACHANTE', async () => {
    mockUseCurrentUser.mockReturnValue({
      name: 'Ana Despachante',
      role: UserRole.DESPACHANTE,
      initials: 'AD',
    });

    render(<DetalhesProdutoQuimicoPage id="7" />);

    expect(
      await screen.findByRole('heading', { name: 'Picrato de Amônio' }),
    ).toBeInTheDocument();
    expect(screen.getByText('0004')).toBeInTheDocument();

    expect(
      screen.queryByRole('link', { name: 'Editar produto' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Inativar produto' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute(
      'href',
      '/produtos',
    );
  });

  it('exibe Editar produto e Inativar produto para OPERADOR quando produto está ativo', async () => {
    mockUseCurrentUser.mockReturnValue({
      name: 'Carlos Operador',
      role: UserRole.OPERADOR,
      initials: 'CO',
    });

    render(<DetalhesProdutoQuimicoPage id="7" />);

    expect(
      await screen.findByRole('link', { name: 'Editar produto' }),
    ).toHaveAttribute('href', '/produtos/7/editar');
    expect(
      screen.getByRole('button', { name: 'Inativar produto' }),
    ).toBeInTheDocument();
  });

  it('oculta Inativar produto quando o produto já está inativo', async () => {
    mockUseCurrentUser.mockReturnValue({
      name: 'Admin Sistema',
      role: UserRole.ADMINISTRADOR,
      initials: 'AS',
    });
    mockBuscarProduto.mockResolvedValue({ ...produtoAtivo, status: false });

    render(<DetalhesProdutoQuimicoPage id="7" />);

    expect(await screen.findByText('Inativo')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Editar produto' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Inativar produto' }),
    ).not.toBeInTheDocument();
  });
});
