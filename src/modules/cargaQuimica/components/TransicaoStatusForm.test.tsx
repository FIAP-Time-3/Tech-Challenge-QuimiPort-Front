import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StatusCarga } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import type { AlterarStatusCargaInput } from '@/modules/cargaQuimica/models/cargaQuimica';
import TransicaoStatusForm from './TransicaoStatusForm';

const mockBuscarTransicoes =
  vi.fn<(status: StatusCarga) => Promise<StatusCarga[]>>();

vi.mock('@/modules/cargaQuimica/use-cases/buscarTransicoesCarga', () => ({
  buscarTransicoesCarga: (status: StatusCarga) => mockBuscarTransicoes(status),
}));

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

describe('TransicaoStatusForm', () => {
  beforeEach(() => {
    mockBuscarTransicoes.mockReset();
  });

  it('renderiza apenas CANCELADA quando a carga está BLOQUEADA', async () => {
    mockBuscarTransicoes.mockResolvedValue(['CANCELADA']);

    render(
      <TransicaoStatusForm
        cargaId={42}
        statusAtual="BLOQUEADA"
        onSubmit={vi.fn(async () => {})}
      />,
    );

    const radios = await screen.findAllByRole('radio');
    expect(radios).toHaveLength(1);
    expect(radios[0]).toHaveTextContent('Cancelada');
    expect(screen.queryByText('Liberada')).not.toBeInTheDocument();
    expect(screen.queryByText('Em movimentação')).not.toBeInTheDocument();
    expect(screen.queryByText('Em inspeção')).not.toBeInTheDocument();
    expect(mockBuscarTransicoes).toHaveBeenCalledWith('BLOQUEADA');
  });

  it('exige motivo obrigatório ao transicionar para CANCELADA e envia o motivo informado', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(input: AlterarStatusCargaInput) => Promise<void>>(
      async () => {},
    );
    mockBuscarTransicoes.mockResolvedValue(['CANCELADA']);

    render(
      <TransicaoStatusForm
        cargaId={42}
        statusAtual="BLOQUEADA"
        onSubmit={onSubmit}
      />,
    );

    const radioCancelada = await screen.findByRole('radio');
    await user.click(radioCancelada);
    await user.click(
      screen.getByRole('button', { name: 'Confirmar transição' }),
    );

    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      screen.getByText('Informe o motivo para alterar a carga para Cancelada.'),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText('Motivo (obrigatório)'),
      '  Documentação irregular  ',
    );
    await user.click(
      screen.getByRole('button', { name: 'Confirmar transição' }),
    );

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      statusCarga: 'CANCELADA',
      motivo: 'Documentação irregular',
    });
  });

  it('oculta campo de motivo ao selecionar LIBERADA e envia payload sem motivo', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(input: AlterarStatusCargaInput) => Promise<void>>(
      async () => {},
    );
    mockBuscarTransicoes.mockResolvedValue([
      'LIBERADA',
      'BLOQUEADA',
      'CANCELADA',
    ]);

    render(
      <TransicaoStatusForm
        cargaId={42}
        statusAtual="EM_INSPECAO"
        onSubmit={onSubmit}
      />,
    );

    const radios = await screen.findAllByRole('radio');
    expect(radios).toHaveLength(3);

    const radioLiberada = radios.find((radio) =>
      radio.textContent?.includes('Liberada'),
    );
    expect(radioLiberada).toBeDefined();
    await user.click(radioLiberada!);

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(
      screen.getByText(/estejam enviadas e validadas no sistema/i),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Confirmar transição' }),
    );

    expect(onSubmit).toHaveBeenCalledWith({ statusCarga: 'LIBERADA' });
  });

  it('exibe estado terminal quando não há transições permitidas', async () => {
    mockBuscarTransicoes.mockResolvedValue([]);

    render(
      <TransicaoStatusForm
        cargaId={42}
        statusAtual="FINALIZADA"
        onSubmit={vi.fn(async () => {})}
      />,
    );

    expect(
      await screen.findByText('Estado terminal atingido'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Voltar para os detalhes da carga' }),
    ).toHaveAttribute('href', '/cargas/42');
  });

  it('exibe mensagem de regra de negócio retornada pelo backend quando a transição falha', async () => {
    const user = userEvent.setup();
    const backendMessage =
      'FISPQ e Nota Fiscal devem estar validadas para liberar a carga.';
    const onSubmit = vi
      .fn<(input: AlterarStatusCargaInput) => Promise<void>>()
      .mockRejectedValueOnce(
        createAxiosError(400, { message: backendMessage }),
      );
    mockBuscarTransicoes.mockResolvedValue(['LIBERADA']);

    render(
      <TransicaoStatusForm
        cargaId={42}
        statusAtual="EM_INSPECAO"
        onSubmit={onSubmit}
      />,
    );

    await user.click(await screen.findByRole('radio'));
    await user.click(
      screen.getByRole('button', { name: 'Confirmar transição' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(backendMessage);
  });

  it('permite tentar novamente quando a consulta de transições falha', async () => {
    const user = userEvent.setup();
    const headers = new AxiosHeaders();
    mockBuscarTransicoes
      .mockRejectedValueOnce(
        new AxiosError('Network Error', AxiosError.ERR_NETWORK, { headers }),
      )
      .mockResolvedValueOnce(['CANCELADA']);

    render(
      <TransicaoStatusForm
        cargaId={42}
        statusAtual="BLOQUEADA"
        onSubmit={vi.fn(async () => {})}
      />,
    );

    expect(
      await screen.findByText(
        'Não foi possível conectar à API. Verifique sua conexão e tente novamente.',
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByRole('radio')).toHaveTextContent('Cancelada');
    expect(mockBuscarTransicoes).toHaveBeenCalledTimes(2);
  });
});
