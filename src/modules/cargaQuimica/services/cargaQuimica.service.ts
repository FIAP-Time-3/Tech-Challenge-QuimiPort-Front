import axios, { type AxiosHeaderValue } from 'axios';
import { listAllPages } from '@/infrastructure/backend/listAllPages';
import { cargaQuimicaApiRoutes } from '@/infrastructure/backend/routes/cargaQuimica.routes';
import { userApiRoutes } from '@/infrastructure/backend/routes/user.routes';
import type { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import type {
  CargaQuimicaResponseDto,
  ListCargaQuimicaQueryDto,
  StatusCarga,
  TipoDocumento,
} from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import { statusStyles } from '@/shared/components/feedback/statusStyles';
import type {
  AdicionarDocumentoCargaInput,
  AlterarStatusCargaInput,
  CargaQuimica,
  CargaQuimicaInput,
  CargaQuimicaResumo,
  CargasQuimicasPaginadas,
  DocumentoCarga,
  DocumentoDownload,
  ListarCargasQuimicasParams,
  MovimentacaoCarga,
  ResponsavelTecnicoOpcao,
  TransicoesCarga,
} from '@/modules/cargaQuimica/models/cargaQuimica';

export const rotulosStatusCarga: Record<StatusCarga, string> = {
  CADASTRADA: 'Cadastrada',
  EM_PREPARACAO: 'Em preparação',
  EM_INSPECAO: 'Em inspeção',
  BLOQUEADA: 'Bloqueada',
  LIBERADA: 'Liberada',
  EM_MOVIMENTACAO: 'Em movimentação',
  FINALIZADA: 'Finalizada',
  CANCELADA: 'Cancelada',
};

export const estilosStatusCarga: Record<StatusCarga, string> = {
  CADASTRADA: statusStyles.neutral,
  EM_PREPARACAO: statusStyles.info,
  EM_INSPECAO: statusStyles.warning,
  BLOQUEADA: statusStyles.danger,
  LIBERADA: statusStyles.success,
  EM_MOVIMENTACAO: statusStyles.info,
  FINALIZADA: statusStyles.success,
  CANCELADA: statusStyles.neutral,
};

export const rotulosTipoDocumento: Record<TipoDocumento, string> = {
  FISPQ: 'FISPQ',
  NOTA_FISCAL: 'Nota Fiscal',
};

export function formatarQuantidadeCarga(
  quantidade: number,
  unidadeMedida: string,
): string {
  return `${quantidade.toLocaleString('pt-BR')} ${unidadeMedida}`;
}

export function formatarDataCarga(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return '—';
  return new Date(timestamp).toLocaleDateString('pt-BR');
}

export function formatarDataHoraCarga(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return '—';
  return new Date(timestamp).toLocaleString('pt-BR');
}

export function paraCargaQuimica(data: CargaQuimicaResponseDto): CargaQuimica {
  return {
    id: data.id,
    codigo: data.codigo,
    produtoQuimicoId: data.produtoQuimicoId,
    produtoQuimico: {
      id: data.produtoQuimico.id,
      nome: data.produtoQuimico.nome,
      classeRisco: data.produtoQuimico.classeRisco,
      status: data.produtoQuimico.status,
      numeroONU: data.produtoQuimico.numeroONU,
    },
    quantidade: data.quantidade,
    unidadeMedida: data.unidadeMedida,
    origem: data.origem,
    destino: data.destino,
    responsavelTecnicoId: data.responsavelTecnicoId,
    responsavelTecnico: data.responsavelTecnico
      ? {
          id: data.responsavelTecnico.id,
          name: data.responsavelTecnico.name,
          email: data.responsavelTecnico.email,
        }
      : null,
    dataEntrada: data.dataEntrada,
    statusCarga: data.statusCarga,
    classeRiscoONU: data.classeRiscoONU,
    documentos: data.documentos ?? [],
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export function paraCargaQuimicaResumo(
  load: CargaQuimicaResponseDto | CargaQuimica,
): CargaQuimicaResumo {
  return {
    id: load.id,
    statusCode: load.statusCarga,
    code: load.codigo,
    product: load.produtoQuimico.nome,
    numeroONU: load.produtoQuimico.numeroONU,
    category: `Classe ${load.classeRiscoONU}`,
    origin: load.origem,
    destino: load.destino,
    quantity: formatarQuantidadeCarga(load.quantidade, load.unidadeMedida),
    status: rotulosStatusCarga[load.statusCarga],
    updated: formatarDataHoraCarga(load.updatedAt),
  };
}

function extrairNomeArquivo(
  contentDisposition: string | undefined,
  fallback: string,
): string {
  if (!contentDisposition) return fallback;

  const utf8Match = /filename\*=UTF-8''([^;\n]+)/i.exec(contentDisposition);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return utf8Match[1].trim();
    }
  }

  const asciiMatch = /filename="?([^";\n]+)"?/i.exec(contentDisposition);
  return asciiMatch?.[1]?.trim() || fallback;
}

export async function listarCargasQuimicas(): Promise<CargaQuimica[]>;
export async function listarCargasQuimicas(
  params: ListarCargasQuimicasParams,
): Promise<CargasQuimicasPaginadas>;
export async function listarCargasQuimicas(
  params?: ListarCargasQuimicasParams,
): Promise<CargaQuimica[] | CargasQuimicasPaginadas> {
  if (!params) {
    const data = await listAllPages(cargaQuimicaApiRoutes.findAll);
    return data.map(paraCargaQuimica);
  }

  const search = params.search?.trim();
  const statusList = Array.isArray(params.status)
    ? params.status
    : params.status
      ? [params.status]
      : [];

  const query: ListCargaQuimicaQueryDto = {
    ...(params.page !== undefined ? { page: params.page } : {}),
    ...(params.limit !== undefined ? { limit: params.limit } : {}),
    ...(params.column ? { column: params.column } : {}),
    ...(params.order ? { order: params.order } : {}),
    ...(search ? { search } : {}),
    ...(statusList.length > 0 ? { status: statusList.join(',') } : {}),
  };

  const { data } = await cargaQuimicaApiRoutes.findAll(query);
  return {
    data: data.data.map(paraCargaQuimica),
    page: data.page,
    limit: data.limit,
    total: data.total,
    totalPages: data.totalPages,
  };
}

// Responsáveis técnicos possíveis: operadores e administradores ativos
export async function listarResponsaveisTecnicos(): Promise<
  ResponsavelTecnicoOpcao[]
> {
  const perfis: UserRole[] = ['OPERADOR', 'ADMINISTRADOR'];
  const listas = await Promise.all(
    perfis.map((perfil) =>
      listAllPages((params) => userApiRoutes.findAll(perfil, params)),
    ),
  );

  return listas
    .flat()
    .filter((usuario) => usuario.status)
    .map((usuario) => ({
      id: usuario.id,
      name: usuario.name,
      role: usuario.role,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

export async function buscarCargaQuimica(
  id: number,
): Promise<CargaQuimica | null> {
  try {
    const { data } = await cargaQuimicaApiRoutes.findOne(id);
    return paraCargaQuimica(data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function criarCargaQuimica(
  input: CargaQuimicaInput,
): Promise<CargaQuimica> {
  const { data } = await cargaQuimicaApiRoutes.create(input);
  return paraCargaQuimica(data);
}

export async function atualizarCargaQuimica(
  id: number,
  input: CargaQuimicaInput,
): Promise<CargaQuimica> {
  const { data } = await cargaQuimicaApiRoutes.update(id, input);
  return paraCargaQuimica(data);
}

export async function listarHistoricoCarga(
  id: number,
): Promise<MovimentacaoCarga[]> {
  return listAllPages((params) => cargaQuimicaApiRoutes.historico(id, params));
}

export async function buscarTransicoesCarga(
  status: StatusCarga,
): Promise<TransicoesCarga> {
  const { data } = await cargaQuimicaApiRoutes.transicoes(status);
  return data;
}

export async function alterarStatusCarga(
  id: number,
  input: AlterarStatusCargaInput,
): Promise<CargaQuimica> {
  if (input.statusCarga === 'BLOQUEADA') {
    const { data } = await cargaQuimicaApiRoutes.bloquear(id, {
      motivo: input.motivo ?? '',
    });
    return paraCargaQuimica(data);
  }

  if (input.statusCarga === 'LIBERADA') {
    const { data } = await cargaQuimicaApiRoutes.liberar(id);
    return paraCargaQuimica(data);
  }

  if (input.statusCarga === 'CANCELADA') {
    const { data } = await cargaQuimicaApiRoutes.cancelar(id, {
      motivo: input.motivo ?? '',
    });
    return paraCargaQuimica(data);
  }

  const { data } = await cargaQuimicaApiRoutes.atualizarStatus(id, input);
  return paraCargaQuimica(data);
}

export async function adicionarDocumentoCarga(
  id: number,
  input: AdicionarDocumentoCargaInput,
): Promise<DocumentoCarga> {
  const { data } = await cargaQuimicaApiRoutes.adicionarDocumento(id, input);
  return data;
}

function lerHeaderTexto(
  value: AxiosHeaderValue | undefined,
): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

export async function baixarDocumentoCarga(
  id: number,
  docId: number,
): Promise<DocumentoDownload> {
  const response = await cargaQuimicaApiRoutes.obterArquivoDocumento(id, docId);
  const contentDisposition = lerHeaderTexto(
    response.headers['content-disposition'],
  );
  const contentType =
    lerHeaderTexto(response.headers['content-type']) ||
    response.data.type ||
    'application/octet-stream';

  return {
    blob: response.data,
    fileName: extrairNomeArquivo(contentDisposition, `documento-${docId}`),
    contentType,
  };
}

export async function validarDocumentoCarga(
  id: number,
  docId: number,
): Promise<DocumentoCarga> {
  const { data } = await cargaQuimicaApiRoutes.validarDocumento(id, docId);
  return data;
}
