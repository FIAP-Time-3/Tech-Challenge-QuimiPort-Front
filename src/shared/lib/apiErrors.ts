import axios from 'axios';

export interface NestErrorResponse {
  statusCode?: number;
  message?: string | string[];
  error?: string;
  code?: string;
  errors?: Record<string, string | string[]>;
  fieldErrors?: Record<string, string | string[]>;
}

export type FieldErrors<TField extends string = string> = Partial<
  Record<TField, string | string[]>
>;

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'canceled'
  | 'validation'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'server'
  | 'unknown';

export interface NormalizedApiError<TField extends string = string> {
  message: string;
  messages: string[];
  status?: number;
  code?: string;
  kind: ApiErrorKind;
  fieldErrors?: FieldErrors<TField>;
  isRetryable: boolean;
  isNetworkError: boolean;
  isConflict: boolean;
  isCanceled: boolean;
}

export interface NormalizeApiErrorOptions<TField extends string = string> {
  fallbackMessage?: string;
  statusMessages?: Partial<Record<number, string>>;
  knownFields?: readonly TField[];
  fieldAliases?: Readonly<Record<string, TField>>;
}

const DEFAULT_FALLBACK_MESSAGE = 'Ocorreu um erro inesperado. Tente novamente.';
const NETWORK_ERROR_MESSAGE =
  'Não foi possível conectar à API. Verifique sua conexão e tente novamente.';
const TIMEOUT_ERROR_MESSAGE =
  'A requisição demorou mais do que o esperado. Verifique sua conexão e tente novamente.';
const CANCELED_ERROR_MESSAGE = 'A requisição foi cancelada.';

const DEFAULT_STATUS_MESSAGES: Record<number, string> = {
  400: 'Confira os dados informados e tente novamente.',
  401: 'Sua sessão expirou ou as credenciais são inválidas. Faça login novamente.',
  403: 'Seu perfil não tem permissão para realizar esta operação.',
  404: 'O registro solicitado não foi encontrado.',
  408: TIMEOUT_ERROR_MESSAGE,
  409: 'A operação não pôde ser concluída por um conflito com os dados ou o estado atual.',
  412: 'O sistema ainda precisa da configuração do primeiro administrador.',
  413: 'O arquivo enviado excede o tamanho máximo permitido (10 MiB).',
  415: 'O tipo de arquivo enviado não é suportado.',
  422: 'Não foi possível processar os dados informados. Revise os campos destacados.',
  429: 'Muitas solicitações em sequência. Aguarde alguns instantes e tente novamente.',
  500: 'Ocorreu um erro interno no servidor. Tente novamente em instantes.',
  502: 'Não foi possível conectar ao serviço da API. Tente novamente em instantes.',
  503: 'O serviço está temporariamente indisponível. Tente novamente em instantes.',
  504: 'O servidor demorou para responder. Tente novamente em instantes.',
};

const GENERIC_API_MESSAGES = new Set([
  'bad request',
  'unauthorized',
  'forbidden',
  'forbidden resource',
  'not found',
  'conflict',
  'unprocessable entity',
  'internal server error',
  'bad gateway',
  'service unavailable',
  'gateway timeout',
]);

const DEFAULT_FIELD_ALIASES: Readonly<Record<string, string>> = {
  'numero onu': 'numeroOnu',
  'classe de risco': 'classeRisco',
  'e-mail': 'email',
  email: 'email',
  'senha atual': 'currentPassword',
  'nova senha': 'newPassword',
  'confirmacao de senha': 'newPassowrdConfirm',
  'unidade de medida': 'unidadeMedida',
  'responsavel tecnico': 'responsavelTecnicoId',
  'produto quimico': 'produtoQuimicoId',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function isGenericApiMessage(message: string): boolean {
  return GENERIC_API_MESSAGES.has(message.trim().toLowerCase());
}

function getErrorKind(status?: number): ApiErrorKind {
  if (status === 400 || status === 422) return 'validation';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not_found';
  if (status === 409) return 'conflict';
  if (status !== undefined && status >= 500) return 'server';
  return 'unknown';
}

function isRetryableStatus(status?: number): boolean {
  return (
    status === 408 || status === 429 || (status !== undefined && status >= 500)
  );
}

function extractRawMessages(data: unknown): string[] {
  if (typeof data === 'string') {
    const trimmed = data.trim();
    if (!trimmed || trimmed.startsWith('<')) return [];
    return [trimmed];
  }

  if (!isRecord(data)) return [];

  const { message } = data;
  if (typeof message === 'string') {
    const trimmed = message.trim();
    return trimmed ? [trimmed] : [];
  }

  if (Array.isArray(message)) {
    const items = message
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    return Array.from(new Set(items));
  }

  return [];
}

function extractErrorCode(data: unknown): string | undefined {
  if (!isRecord(data)) return undefined;
  if (typeof data.code !== 'string') return undefined;
  const trimmed = data.code.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function translateClassValidatorConstraint(constraint: string): string | null {
  if (/^should not be empty$/i.test(constraint)) {
    return 'Este campo é obrigatório.';
  }
  if (/^must be an email$/i.test(constraint)) {
    return 'Informe um e-mail válido.';
  }
  if (/^must be an integer number$/i.test(constraint)) {
    return 'Informe um número inteiro.';
  }
  if (/^must be a positive number$/i.test(constraint)) {
    return 'Informe um valor maior que zero.';
  }
  if (/^must be a string$/i.test(constraint)) {
    return 'Informe um texto válido.';
  }
  if (/^must be a boolean value$/i.test(constraint)) {
    return 'Selecione um valor válido.';
  }
  if (/^must be a date instance$/i.test(constraint)) {
    return 'Informe uma data válida.';
  }
  if (/^must be one of the following values:/i.test(constraint)) {
    return 'Selecione uma opção válida.';
  }
  if (/^should not exist$/i.test(constraint)) {
    return 'Campo não permitido na requisição.';
  }

  const minMatch = /^must not be less than (-?\d+(?:\.\d+)?)$/i.exec(
    constraint,
  );
  if (minMatch) {
    return `O valor mínimo permitido é ${minMatch[1]}.`;
  }

  const maxMatch = /^must not be greater than (-?\d+(?:\.\d+)?)$/i.exec(
    constraint,
  );
  if (maxMatch) {
    return `O valor máximo permitido é ${maxMatch[1]}.`;
  }

  const minLengthMatch =
    /^must be longer than or equal to (\d+) characters$/i.exec(constraint);
  if (minLengthMatch) {
    return `Informe pelo menos ${minLengthMatch[1]} caracteres.`;
  }

  const maxLengthMatch =
    /^must be shorter than or equal to (\d+) characters$/i.exec(constraint);
  if (maxLengthMatch) {
    return `Informe no máximo ${maxLengthMatch[1]} caracteres.`;
  }

  return null;
}

function parseClassValidatorMessage(
  rawMessage: string,
): { field: string; message: string; translated: boolean } | null {
  const whitelistMatch =
    /^property\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+should not exist$/i.exec(
      rawMessage,
    );
  if (whitelistMatch) {
    return {
      field: whitelistMatch[1],
      message: 'Campo não permitido na requisição.',
      translated: true,
    };
  }

  const match =
    /^([a-zA-Z_][a-zA-Z0-9_]*)\s+((?:must|should|has|is|cannot)\b.*)$/i.exec(
      rawMessage,
    );
  if (!match) return null;

  const translated = translateClassValidatorConstraint(match[2].trim());
  return {
    field: match[1],
    message: translated ?? rawMessage,
    translated: translated !== null,
  };
}

function extractStructuredFieldErrors<TField extends string>(
  data: unknown,
  resolveAllowedField: (candidate: string) => TField | null,
  target: FieldErrors<TField>,
): void {
  if (!isRecord(data)) return;

  const sources = [data.fieldErrors, data.errors];
  for (const source of sources) {
    if (!isRecord(source)) continue;
    for (const [key, value] of Object.entries(source)) {
      const field = resolveAllowedField(key);
      if (!field || target[field]) continue;

      if (typeof value === 'string' && value.trim()) {
        target[field] = value.trim();
      } else if (Array.isArray(value)) {
        const first = value.find(
          (item): item is string =>
            typeof item === 'string' && item.trim().length > 0,
        );
        if (first) target[field] = first.trim();
      }
    }
  }
}

function buildAliasEntries<TField extends string>(
  resolveAllowedField: (candidate: string) => TField | null,
  customAliases?: Readonly<Record<string, TField>>,
): Array<[string, TField]> {
  const entries = new Map<string, TField>();

  for (const [alias, field] of Object.entries(DEFAULT_FIELD_ALIASES)) {
    const resolved = resolveAllowedField(field);
    if (resolved) entries.set(normalizeSearchText(alias), resolved);
  }

  if (customAliases) {
    for (const [alias, field] of Object.entries(customAliases)) {
      const resolved = resolveAllowedField(field);
      if (resolved) entries.set(normalizeSearchText(alias), resolved);
    }
  }

  return Array.from(entries.entries()).sort(
    ([aliasA], [aliasB]) => aliasB.length - aliasA.length,
  );
}

export function normalizeApiError<TField extends string = string>(
  error: unknown,
  options: NormalizeApiErrorOptions<TField> = {},
): NormalizedApiError<TField> {
  const fallbackMessage = options.fallbackMessage ?? DEFAULT_FALLBACK_MESSAGE;

  if (
    axios.isCancel(error) ||
    (error instanceof DOMException && error.name === 'AbortError')
  ) {
    return {
      message: CANCELED_ERROR_MESSAGE,
      messages: [],
      kind: 'canceled',
      fieldErrors: {},
      isRetryable: false,
      isNetworkError: false,
      isConflict: false,
      isCanceled: true,
    };
  }

  if (!axios.isAxiosError<unknown>(error)) {
    return {
      message: fallbackMessage,
      messages: [],
      kind: 'unknown',
      fieldErrors: {},
      isRetryable: false,
      isNetworkError: false,
      isConflict: false,
      isCanceled: false,
    };
  }

  if (error.code === 'ERR_CANCELED') {
    return {
      message: CANCELED_ERROR_MESSAGE,
      messages: [],
      kind: 'canceled',
      fieldErrors: {},
      isRetryable: false,
      isNetworkError: false,
      isConflict: false,
      isCanceled: true,
    };
  }

  if (!error.response) {
    const isTimeout =
      error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
    const message = isTimeout ? TIMEOUT_ERROR_MESSAGE : NETWORK_ERROR_MESSAGE;
    return {
      message,
      messages: [],
      kind: isTimeout ? 'timeout' : 'network',
      fieldErrors: {},
      isRetryable: true,
      isNetworkError: true,
      isConflict: false,
      isCanceled: false,
    };
  }

  const { status, data } = error.response;
  const code = extractErrorCode(data);
  const kind = getErrorKind(status);
  const rawMessages = extractRawMessages(data);
  const fieldErrors: FieldErrors<TField> = {};

  const knownFieldSet = options.knownFields
    ? new Set<string>(options.knownFields)
    : null;

  const resolveAllowedField = (candidate: string): TField | null => {
    if (!knownFieldSet) return candidate as TField;
    return knownFieldSet.has(candidate) ? (candidate as TField) : null;
  };

  extractStructuredFieldErrors(data, resolveAllowedField, fieldErrors);

  const aliasEntries = buildAliasEntries(
    resolveAllowedField,
    options.fieldAliases,
  );
  const canInferFieldByText =
    status === 400 || status === 409 || status === 422;

  const displayMessages: string[] = [];

  for (const rawMessage of rawMessages) {
    if (isGenericApiMessage(rawMessage)) continue;

    const parsed = parseClassValidatorMessage(rawMessage);
    if (parsed) {
      const resolvedField = resolveAllowedField(parsed.field);
      if (resolvedField && !fieldErrors[resolvedField]) {
        fieldErrors[resolvedField] = parsed.message;
      }
      displayMessages.push(
        parsed.translated
          ? `${parsed.field}: ${parsed.message}`
          : parsed.message,
      );
      continue;
    }

    if (canInferFieldByText) {
      const normalizedText = normalizeSearchText(rawMessage);
      const matchedAlias = aliasEntries.find(([alias]) =>
        normalizedText.includes(alias),
      );
      if (matchedAlias && !fieldErrors[matchedAlias[1]]) {
        fieldErrors[matchedAlias[1]] = rawMessage;
      }
    }

    displayMessages.push(rawMessage);
  }

  const uniqueMessages = Array.from(new Set(displayMessages));
  const defaultForStatus =
    options.statusMessages?.[status] ??
    DEFAULT_STATUS_MESSAGES[status] ??
    fallbackMessage;

  const message =
    uniqueMessages.length > 0 ? uniqueMessages.join(' ') : defaultForStatus;

  return {
    message,
    messages: uniqueMessages,
    status,
    code,
    kind,
    fieldErrors,
    isRetryable: isRetryableStatus(status),
    isNetworkError: false,
    isConflict: status === 409,
    isCanceled: false,
  };
}

export function getApiErrorMessage(
  error: unknown,
  fallbackMessage?: string,
  options?: Omit<NormalizeApiErrorOptions, 'fallbackMessage'>,
): string {
  return normalizeApiError(error, { ...options, fallbackMessage }).message;
}

export function isApiErrorStatus(error: unknown, status: number): boolean {
  return axios.isAxiosError(error) && error.response?.status === status;
}
