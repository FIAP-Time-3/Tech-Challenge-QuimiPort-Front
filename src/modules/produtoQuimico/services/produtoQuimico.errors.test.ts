import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { mensagemErroProdutoQuimico } from './produtoQuimico.errors';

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

describe('mensagemErroProdutoQuimico', () => {
  const fallback = 'Erro padrão de produto.';

  it('retorna mensagem de conflito do backend no status 409', () => {
    const error = createAxiosError(409, {
      message: 'Produto vinculado a cargas químicas não pode ser excluído.',
    });

    expect(mensagemErroProdutoQuimico(error, fallback)).toBe(
      'Produto vinculado a cargas químicas não pode ser excluído.',
    );
  });

  it('retorna mensagem padrão de conflito no 409 quando backend não envia string', () => {
    const error = createAxiosError(409, {});

    expect(mensagemErroProdutoQuimico(error, fallback)).toBe(
      'A operação não pôde ser concluída por um conflito nos dados.',
    );
  });

  it('traduz erros de conexão, permissão, não encontrado, validação e fallback', () => {
    expect(mensagemErroProdutoQuimico(createAxiosError(), fallback)).toBe(
      'Não foi possível conectar à API. Verifique sua conexão e tente novamente.',
    );
    expect(mensagemErroProdutoQuimico(createAxiosError(403), fallback)).toBe(
      'Seu perfil não tem permissão para realizar esta operação.',
    );
    expect(mensagemErroProdutoQuimico(createAxiosError(404), fallback)).toBe(
      'O produto não foi encontrado. Ele pode ter sido removido.',
    );
    expect(mensagemErroProdutoQuimico(createAxiosError(400), fallback)).toBe(
      'Confira os campos informados. A classe de risco deve estar entre 1 e 9.',
    );
    expect(mensagemErroProdutoQuimico(createAxiosError(500), fallback)).toBe(
      fallback,
    );
    expect(mensagemErroProdutoQuimico(new Error('boom'), fallback)).toBe(
      fallback,
    );
  });
});
