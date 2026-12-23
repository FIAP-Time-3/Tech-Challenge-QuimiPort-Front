import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import type { ProdutoQuimico } from '@/modules/produtoQuimico/models/produtoQuimico';
import { clearProductMessage } from '@/shared/navigation/navigationFlash.storage';
import ListarProdutosQuimicosPage from './ListarProdutosQuimicosPage';

const mockUseCurrentUser =
  vi.fn<() => { name: string; role: UserRole | null; initials: string }>();
const mockListarProdutos = vi.fn<() => Promise<ProdutoQuimico[]>>();
const mockExcluirProduto = vi.fn<(id: number) => Promise<void>>();

vi.mock('@/modules/auth/hooks/useCurrentUser', () => ({
  useCurrentUser: () => mockUseCurrentUser(),
}));

vi.mock('@/modules/produtoQuimico/use-cases/listarProdutosQuimicos', () => ({
  listarProdutosQuimicos: () => mockListarProdutos(),
}));

vi.mock('@/modules/produtoQuimico/use-cases/excluirProdutoQuimico', () => ({
  excluirProdutoQuimico: (id: number) => mockExcluirProduto(id),
}));

const produtosFixture: ProdutoQuimico[] = [
  {
    id: 1,
    nome: 'Ácido Sulfúrico',
    numeroONU: '1830',
    descricao: 'Corrosivo concentrado',
    classeRisco: 8,
    status: true,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 2,
    nome: 'Picrato de Amônio',
    numeroONU: '0004',
    descricao: 'Explosivo',
    classeRisco: 1,
    status: false,
    createdAt: '2026-01-11T10:00:00.000Z',
    updatedAt: '2026-01-11T10:00:00.000Z',
  },
];

describe('ListarProdutosQuimicosPage', () => {
  beforeEach(() => {
    clearProductMessage();
    mockListarProdutos.mockResolvedValue(produtosFixture);
    mockExcluirProduto.mockResolvedValue(undefined);
  });

  it('oculta ações de escrita para DESPACHANTE mantendo apenas visualização', async () => {
    mockUseCurrentUser.mockReturnValue({
      name: 'Ana Despachante',
      role: UserRole.DESPACHANTE,
      initials: 'AD',
    });

    render(<ListarProdutosQuimicosPage />);

    expect(await screen.findByText('Ácido Sulfúrico')).toBeInTheDocument();
    expect(screen.getByText('0004')).toBeInTheDocument();

    expect(
      screen.queryByRole('link', { name: 'Novo produto' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Editar Ácido Sulfúrico' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Excluir Ácido Sulfúrico' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Visualizar Ácido Sulfúrico' }),
    ).toHaveAttribute('href', '/produtos/1');
  });

  it.each([UserRole.ADMINISTRADOR, UserRole.OPERADOR])(
    'exibe ações de criação, edição e exclusão para %s',
    async (role) => {
      mockUseCurrentUser.mockReturnValue({
        name: 'Usuário Gestor',
        role,
        initials: 'UG',
      });

      render(<ListarProdutosQuimicosPage />);

      expect(await screen.findByText('Ácido Sulfúrico')).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Novo produto' }),
      ).toHaveAttribute('href', '/produtos/novo');
      expect(
        screen.getByRole('link', { name: 'Editar Ácido Sulfúrico' }),
      ).toHaveAttribute('href', '/produtos/1/editar');
      expect(
        screen.getByRole('button', { name: 'Excluir Ácido Sulfúrico' }),
      ).toBeInTheDocument();
    },
  );

  it('permite buscar produtos pelo número ONU preservando zeros à esquerda', async () => {
    const user = userEvent.setup();
    mockUseCurrentUser.mockReturnValue({
      name: 'Ana Despachante',
      role: UserRole.DESPACHANTE,
      initials: 'AD',
    });

    render(<ListarProdutosQuimicosPage />);

    expect(await screen.findByText('Ácido Sulfúrico')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Buscar produtos'), '0004');

    expect(screen.getByText('Picrato de Amônio')).toBeInTheDocument();
    expect(screen.queryByText('Ácido Sulfúrico')).not.toBeInTheDocument();
  });

  it('exibe alerta e permite tentar novamente quando a API falha ao carregar', async () => {
    const user = userEvent.setup();
    const headers = new AxiosHeaders();
    mockUseCurrentUser.mockReturnValue({
      name: 'Carlos Operador',
      role: UserRole.OPERADOR,
      initials: 'CO',
    });
    mockListarProdutos
      .mockRejectedValueOnce(
        new AxiosError('Network Error', AxiosError.ERR_NETWORK, { headers }),
      )
      .mockResolvedValueOnce(produtosFixture);

    render(<ListarProdutosQuimicosPage />);

    expect(
      await screen.findByText(
        'Não foi possível conectar à API. Verifique sua conexão e tente novamente.',
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText('Ácido Sulfúrico')).toBeInTheDocument();
    expect(mockListarProdutos).toHaveBeenCalledTimes(2);
  });
});
