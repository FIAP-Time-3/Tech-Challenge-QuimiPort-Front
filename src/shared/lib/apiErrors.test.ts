import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import {
  getApiErrorMessage,
  isApiErrorStatus,
  normalizeApiError,
} from './apiErrors';

function createAxiosResponseError(
  status: number,
  data: unknown,
  code = AxiosError.ERR_BAD_REQUEST,
) {
  const headers = new AxiosHeaders();
  return new AxiosError(
    `Request failed with status code ${status}`,
    code,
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

describe('apiErrors', () => {
  it('preserva mensagens de regra de negócio retornadas pelo backend e deduplica repetições', () => {
    const error = createAxiosResponseError(409, {
      message: [
        'Não é possível inativar o último administrador ativo.',
        'Não é possível inativar o último administrador ativo.',
      ],
      code: 'LAST_ACTIVE_ADMIN',
    });

    const normalized = normalizeApiError(error);

    expect(normalized.message).toBe(
      'Não é possível inativar o último administrador ativo.',
    );
    expect(normalized.messages).toEqual([
      'Não é possível inativar o último administrador ativo.',
    ]);
    expect(normalized.kind).toBe('conflict');
    expect(normalized.isConflict).toBe(true);
    expect(normalized.code).toBe('LAST_ACTIVE_ADMIN');
  });

  it('substitui mensagens genéricas do NestJS pelas mensagens padrão amigáveis por status', () => {
    const forbidden = createAxiosResponseError(403, {
      message: 'Forbidden resource',
    });
    const serverError = createAxiosResponseError(500, {
      message: 'Internal Server Error',
    });

    expect(normalizeApiError(forbidden)).toMatchObject({
      message: 'Seu perfil não tem permissão para realizar esta operação.',
      kind: 'forbidden',
      isRetryable: false,
    });

    expect(normalizeApiError(serverError)).toMatchObject({
      message:
        'Ocorreu um erro interno no servidor. Tente novamente em instantes.',
      kind: 'server',
      isRetryable: true,
    });
  });

  it('traduz mensagens do class-validator e mapeia fieldErrors por campo e alias', () => {
    const error = createAxiosResponseError(400, {
      message: [
        'quantidade must be a positive number',
        'nome should not be empty',
        'O número ONU informado já está cadastrado.',
      ],
    });

    const normalized = normalizeApiError<'quantidade' | 'nome' | 'numeroONU'>(
      error,
      {
        knownFields: ['quantidade', 'nome', 'numeroONU'],
      },
    );

    expect(normalized.kind).toBe('validation');
    expect(normalized.fieldErrors).toEqual({
      quantidade: 'Informe um valor maior que zero.',
      nome: 'Este campo é obrigatório.',
      numeroONU: 'O número ONU informado já está cadastrado.',
    });
  });

  it('extrai fieldErrors estruturados respeitando knownFields', () => {
    const error = createAxiosResponseError(422, {
      message: 'Dados inválidos.',
      fieldErrors: {
        email: 'E-mail já cadastrado.',
        campoIgnorado: 'Não deve ser incluído.',
      },
    });

    const normalized = normalizeApiError<'email'>(error, {
      knownFields: ['email'],
    });

    expect(normalized.fieldErrors).toEqual({
      email: 'E-mail já cadastrado.',
    });
  });

  it('classifica corretamente erros de rede, timeout, cancelamento e erro desconhecido', () => {
    const headers = new AxiosHeaders();

    const networkError = new AxiosError(
      'Network Error',
      AxiosError.ERR_NETWORK,
      {
        headers,
      },
    );
    expect(normalizeApiError(networkError)).toMatchObject({
      kind: 'network',
      isNetworkError: true,
      isRetryable: true,
      message:
        'Não foi possível conectar à API. Verifique sua conexão e tente novamente.',
    });

    const timeoutError = new AxiosError('timeout', 'ECONNABORTED', { headers });
    expect(normalizeApiError(timeoutError)).toMatchObject({
      kind: 'timeout',
      isNetworkError: true,
      isRetryable: true,
    });

    const canceledError = new AxiosError('canceled', 'ERR_CANCELED', {
      headers,
    });
    expect(normalizeApiError(canceledError)).toMatchObject({
      kind: 'canceled',
      isCanceled: true,
      isRetryable: false,
    });

    expect(
      getApiErrorMessage(new Error('Falha local'), 'Fallback custom'),
    ).toBe('Fallback custom');
  });

  it('identifica status HTTP com isApiErrorStatus', () => {
    const notFound = createAxiosResponseError(404, { message: 'Not Found' });
    expect(isApiErrorStatus(notFound, 404)).toBe(true);
    expect(isApiErrorStatus(notFound, 409)).toBe(false);
    expect(isApiErrorStatus(new Error('nope'), 404)).toBe(false);
  });
});
