import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AdicionarDocumentoCargaInput,
  DocumentoCarga,
} from '@/modules/cargaQuimica/models/cargaQuimica';
import CargaDocumentosCard from './CargaDocumentosCard';

const mockAdicionarDocumento =
  vi.fn<
    (id: number, input: AdicionarDocumentoCargaInput) => Promise<DocumentoCarga>
  >();
const mockBaixarDocumento = vi.fn();
const mockValidarDocumento = vi.fn();

vi.mock('@/modules/cargaQuimica/use-cases/adicionarDocumentoCarga', () => ({
  adicionarDocumentoCarga: (id: number, input: AdicionarDocumentoCargaInput) =>
    mockAdicionarDocumento(id, input),
}));

vi.mock('@/modules/cargaQuimica/use-cases/baixarDocumentoCarga', () => ({
  baixarDocumentoCarga: (id: number, docId: number) =>
    mockBaixarDocumento(id, docId),
}));

vi.mock('@/modules/cargaQuimica/use-cases/validarDocumentoCarga', () => ({
  validarDocumentoCarga: (id: number, docId: number) =>
    mockValidarDocumento(id, docId),
}));

const docsPendentes: DocumentoCarga[] = [
  {
    id: 1,
    tipoDocumento: 'FISPQ',
    validado: false,
    createdAt: '2026-02-01T12:00:00.000Z',
  },
];

const docsCompletos: DocumentoCarga[] = [
  {
    id: 1,
    tipoDocumento: 'FISPQ',
    validado: true,
    createdAt: '2026-02-01T12:00:00.000Z',
  },
  {
    id: 2,
    tipoDocumento: 'NOTA_FISCAL',
    validado: true,
    createdAt: '2026-02-01T13:00:00.000Z',
  },
];

describe('CargaDocumentosCard', () => {
  beforeEach(() => {
    mockAdicionarDocumento.mockReset();
    mockBaixarDocumento.mockReset();
    mockValidarDocumento.mockReset();
  });

  it('oculta upload e validação quando canManage é false mantendo download', () => {
    render(
      <CargaDocumentosCard
        cargaId={15}
        documentos={docsPendentes}
        canManage={false}
        onUpdated={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Documentação pendente para liberação'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Enviar PDF' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Validar FISPQ #1' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Baixar PDF de FISPQ #1' }),
    ).toBeInTheDocument();
  });

  it('indica carga apta para liberação quando FISPQ e Nota Fiscal estão validadas', () => {
    render(
      <CargaDocumentosCard
        cargaId={15}
        documentos={docsCompletos}
        canManage={true}
        onUpdated={vi.fn()}
      />,
    );

    expect(screen.getByText('Apta para liberação')).toBeInTheDocument();
  });

  it('valida tipo, conteúdo vazio e limite de 10 MiB antes de enviar arquivo PDF', async () => {
    const user = userEvent.setup({ applyAccept: false });

    render(
      <CargaDocumentosCard
        cargaId={15}
        documentos={[]}
        canManage={true}
        onUpdated={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Enviar PDF' }));
    expect(
      screen.getByText('Selecione um arquivo PDF para enviar.'),
    ).toBeInTheDocument();

    const fileInput = screen.getByLabelText('Arquivo PDF');

    const txtFile = new File(['texto'], 'documento.txt', {
      type: 'text/plain',
    });
    await user.upload(fileInput, txtFile);
    expect(
      screen.getByText('Selecione um arquivo válido em formato PDF (.pdf).'),
    ).toBeInTheDocument();

    const emptyPdf = new File([], 'vazio.pdf', { type: 'application/pdf' });
    await user.upload(fileInput, emptyPdf);
    expect(
      screen.getByText('O arquivo PDF selecionado está vazio.'),
    ).toBeInTheDocument();

    const oversizedPdf = new File(['x'], 'grande.pdf', {
      type: 'application/pdf',
    });
    Object.defineProperty(oversizedPdf, 'size', {
      value: 10 * 1024 * 1024 + 1,
    });
    await user.upload(fileInput, oversizedPdf);
    expect(
      screen.getByText(
        'O arquivo excede o tamanho máximo permitido de 10 MiB.',
      ),
    ).toBeInTheDocument();

    expect(mockAdicionarDocumento).not.toHaveBeenCalled();
  });

  it('envia PDF válido e exibe erro de negócio retornado pelo backend em caso de falha', async () => {
    const user = userEvent.setup();
    const onUpdated = vi.fn();
    const validPdf = new File(['%PDF-1.4'], 'fispq.pdf', {
      type: 'application/pdf',
    });

    mockAdicionarDocumento.mockResolvedValueOnce({
      id: 10,
      tipoDocumento: 'FISPQ',
      validado: false,
      createdAt: '2026-02-02T10:00:00.000Z',
    });

    render(
      <CargaDocumentosCard
        cargaId={15}
        documentos={[]}
        canManage={true}
        onUpdated={onUpdated}
      />,
    );

    const fileInput = screen.getByLabelText('Arquivo PDF');
    await user.upload(fileInput, validPdf);
    await user.click(screen.getByRole('button', { name: 'Enviar PDF' }));

    expect(mockAdicionarDocumento).toHaveBeenCalledWith(15, {
      tipoDocumento: 'FISPQ',
      arquivo: validPdf,
    });
    expect(onUpdated).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByText('FISPQ enviado com sucesso.'),
    ).toBeInTheDocument();

    const headers = new AxiosHeaders();
    const apiError = new AxiosError(
      'Bad Request',
      AxiosError.ERR_BAD_REQUEST,
      { headers },
      undefined,
      {
        status: 400,
        statusText: 'Bad Request',
        headers,
        config: { headers },
        data: {
          message: 'Não é permitido anexar documentos em carga cancelada.',
        },
      },
    );
    mockAdicionarDocumento.mockRejectedValueOnce(apiError);

    await user.upload(fileInput, validPdf);
    await user.click(screen.getByRole('button', { name: 'Enviar PDF' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não é permitido anexar documentos em carga cancelada.',
    );
  });
});
