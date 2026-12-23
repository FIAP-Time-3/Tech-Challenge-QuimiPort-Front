import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import type { ProdutoQuimicoInput } from '@/modules/produtoQuimico/models/produtoQuimico';
import ProdutoQuimicoForm from './ProdutoQuimicoForm';

function createAxiosError(status: number, data: unknown) {
  const headers = new AxiosHeaders();
  return new AxiosError(
    `Request failed with status code ${status}`,
    AxiosError.ERR_BAD_REQUEST,
    { headers },
    undefined,
    {
      status,
      statusText: 'Error',
      headers,
      config: { headers },
      data,
    },
  );
}

describe('ProdutoQuimicoForm', () => {
  it('envia numeroONU preservando zeros à esquerda como string de 4 dígitos', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(input: ProdutoQuimicoInput) => Promise<void>>(
      async () => {},
    );

    render(<ProdutoQuimicoForm title="Novo produto" onSubmit={onSubmit} />);

    await user.type(
      screen.getByLabelText('Nome do produto'),
      'Munições especiais',
    );
    await user.type(screen.getByLabelText('Número ONU'), '0004');
    await user.selectOptions(screen.getByLabelText('Classe de risco ONU'), '1');
    await user.type(
      screen.getByLabelText('Descrição'),
      'Produto com zero à esquerda',
    );

    await user.click(screen.getByRole('button', { name: 'Salvar produto' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      nome: 'Munições especiais',
      numeroONU: '0004',
      descricao: 'Produto com zero à esquerda',
      classeRisco: 1,
      status: true,
    });
  });

  it.each([
    { valor: '0000', caso: 'rejeita 0000' },
    { valor: '123', caso: 'rejeita menos de 4 dígitos' },
    { valor: 'UN10', caso: 'rejeita prefixo UN' },
    { valor: '12a4', caso: 'rejeita caracteres não numéricos' },
    { valor: '', caso: 'rejeita valor vazio' },
  ])('$caso no campo numeroONU', async ({ valor }) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(input: ProdutoQuimicoInput) => Promise<void>>(
      async () => {},
    );

    render(<ProdutoQuimicoForm title="Novo produto" onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Nome do produto'), 'Acetona');
    if (valor) {
      await user.type(screen.getByLabelText('Número ONU'), valor);
    }
    await user.selectOptions(screen.getByLabelText('Classe de risco ONU'), '3');

    await user.click(screen.getByRole('button', { name: 'Salvar produto' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        'Informe o número ONU com exatamente 4 algarismos (de 0001 a 9999), sem prefixo UN/ONU.',
      ),
    ).toBeInTheDocument();
  });

  it('valida campos obrigatórios e limpa o erro quando o usuário corrige o campo', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(input: ProdutoQuimicoInput) => Promise<void>>(
      async () => {},
    );

    render(<ProdutoQuimicoForm title="Novo produto" onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: 'Salvar produto' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Informe o nome do produto.')).toBeInTheDocument();
    expect(
      screen.getByText('Selecione uma classe de risco entre 1 e 9.'),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nome do produto'), 'Etanol');
    expect(
      screen.queryByText('Informe o nome do produto.'),
    ).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Classe de risco ONU'), '3');
    expect(
      screen.queryByText('Selecione uma classe de risco entre 1 e 9.'),
    ).not.toBeInTheDocument();
  });

  it('exibe mensagem de regra de negócio retornada pela API e mantém os dados preenchidos', async () => {
    const user = userEvent.setup();
    const backendMessage =
      'Já existe um produto cadastrado com o número ONU 1090.';
    const onSubmit = vi
      .fn<(input: ProdutoQuimicoInput) => Promise<void>>()
      .mockRejectedValueOnce(
        createAxiosError(409, { message: backendMessage }),
      );

    render(<ProdutoQuimicoForm title="Novo produto" onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Nome do produto'), 'Acetona');
    await user.type(screen.getByLabelText('Número ONU'), '1090');
    await user.selectOptions(screen.getByLabelText('Classe de risco ONU'), '3');

    await user.click(screen.getByRole('button', { name: 'Salvar produto' }));

    const alerts = await screen.findAllByRole('alert');
    expect(
      alerts.some((alert) => alert.textContent?.includes(backendMessage)),
    ).toBe(true);
    expect(screen.getByLabelText('Nome do produto')).toHaveValue('Acetona');
    expect(screen.getByLabelText('Número ONU')).toHaveValue('1090');
  });
});
