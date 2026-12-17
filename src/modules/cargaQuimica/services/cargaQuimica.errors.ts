import axios from 'axios';

export interface ApiErrorPayload {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

function extrairMensagemApi(data?: ApiErrorPayload): string | null {
  const message = data?.message;

  if (typeof message === 'string') {
    const trimmed = message.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(message)) {
    const parts = message
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    return parts.length > 0 ? parts.join(' ') : null;
  }

  return null;
}

// Traduz erro da API para a mensagem personalizada que vai aparecer para o front
export function mensagemErroCargaQuimica(
  error: unknown,
  fallback: string,
): string {
  if (!axios.isAxiosError<ApiErrorPayload>(error)) return fallback;

  if (!error.response) {
    return 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.';
  }

  const { status, data } = error.response;
  const apiMessage = extrairMensagemApi(data);

  if (status === 400 || status === 422) {
    return (
      apiMessage ??
      'Operação não permitida para o estado atual da carga. Verifique os dados informados e a documentação obrigatória.'
    );
  }

  if (status === 403) {
    return (
      apiMessage ?? 'Seu perfil não tem permissão para realizar esta operação.'
    );
  }

  if (status === 404) {
    return (
      apiMessage ??
      'A carga química ou o documento solicitado não foi encontrado.'
    );
  }

  if (status === 409) {
    return (
      apiMessage ??
      'A operação não pôde ser concluída por um conflito no estado da carga.'
    );
  }

  if (status === 413) {
    return apiMessage ?? 'O arquivo enviado excede o tamanho máximo permitido.';
  }

  if (status === 415) {
    return apiMessage ?? 'Tipo de arquivo não suportado para este documento.';
  }

  return apiMessage ?? fallback;
}

export async function mensagemErroDownloadDocumento(
  error: unknown,
  fallback: string,
): Promise<string> {
  if (axios.isAxiosError<Blob>(error) && error.response?.data instanceof Blob) {
    try {
      const text = await error.response.data.text();
      const parsed: ApiErrorPayload = JSON.parse(text);
      const apiMessage = extrairMensagemApi(parsed);
      if (apiMessage) return apiMessage;
    } catch {
      // Se o corpo não for JSON válido, segue para o tratamento padrão por status HTTP.
    }
  }

  return mensagemErroCargaQuimica(error, fallback);
}
