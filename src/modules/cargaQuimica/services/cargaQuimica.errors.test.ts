import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import {
  mensagemErroCargaQuimica,
  mensagemErroDownloadDocumento,
} from './cargaQuimica.errors';

function createAxiosError(status?: number, data?: unknown) {
  const headers = new AxiosHeaders();
  if (status === undefined) {
    return new AxiosError('Network Error', AxiosError.ERR_NETWORK, { headers });
  }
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

describe('cargaQuimica.errors', () => {
  const fallback = 'Erro padrão de carga.';

  it('exibe mensagem exata de regra de negócio do backend em string ou array', () => {
    expect(
      mensagemErroCargaQuimica(
        createAxiosError(400, {
          message: 'Transição de BLOQUEADA para LIBERADA não é permitida.',
        }),
        fallback,
      ),
    ).toBe('Transição de BLOQUEADA para LIBERADA não é permitida.');

    expect(
      mensagemErroCargaQuimica(
        createAxiosError(422, {
          message: ['FISPQ não validada.', 'Nota Fiscal ausente.'],
        }),
        fallback,
      ),
    ).toBe('FISPQ não validada. Nota Fiscal ausente.');
  });

  it('aplica mensagens padrão de domínio quando o backend não envia detalhes', () => {
    expect(mensagemErroCargaQuimica(createAxiosError(), fallback)).toBe(
      'Não foi possível conectar à API. Verifique sua conexão e tente novamente.',
    );
    expect(mensagemErroCargaQuimica(createAxiosError(400, {}), fallback)).toBe(
      'Operação não permitida para o estado atual da carga. Verifique os dados informados e a documentação obrigatória.',
    );
    expect(mensagemErroCargaQuimica(createAxiosError(403, {}), fallback)).toBe(
      'Seu perfil não tem permissão para realizar esta operação.',
    );
    expect(mensagemErroCargaQuimica(createAxiosError(404, {}), fallback)).toBe(
      'A carga química ou o documento solicitado não foi encontrado.',
    );
    expect(mensagemErroCargaQuimica(createAxiosError(409, {}), fallback)).toBe(
      'A operação não pôde ser concluída por um conflito no estado da carga.',
    );
    expect(mensagemErroCargaQuimica(createAxiosError(413, {}), fallback)).toBe(
      'O arquivo enviado excede o tamanho máximo permitido.',
    );
    expect(mensagemErroCargaQuimica(createAxiosError(415, {}), fallback)).toBe(
      'Tipo de arquivo não suportado para este documento.',
    );
    expect(mensagemErroCargaQuimica(new Error('genérico'), fallback)).toBe(
      fallback,
    );
  });

  it('extrai mensagem JSON encapsulada em Blob no erro de download de documento', async () => {
    const jsonBlob = new Blob(
      [JSON.stringify({ message: 'Arquivo PDF corrompido ou removido.' })],
      { type: 'application/json' },
    );

    const message = await mensagemErroDownloadDocumento(
      createAxiosError(404, jsonBlob),
      fallback,
    );

    expect(message).toBe('Arquivo PDF corrompido ou removido.');
  });

  it('usa mensagem padrão por status quando o Blob de erro não contém JSON válido', async () => {
    const invalidBlob = new Blob(['erro bruto'], { type: 'text/plain' });

    const message = await mensagemErroDownloadDocumento(
      createAxiosError(404, invalidBlob),
      fallback,
    );

    expect(message).toBe(
      'A carga química ou o documento solicitado não foi encontrado.',
    );
  });
});
