import type { PaginationQueryDto } from './pagination.dtos';

export type StatusCarga =
  | 'CADASTRADA'
  | 'EM_PREPARACAO'
  | 'EM_INSPECAO'
  | 'BLOQUEADA'
  | 'LIBERADA'
  | 'EM_MOVIMENTACAO'
  | 'FINALIZADA'
  | 'CANCELADA';

export type TipoDocumento = 'FISPQ' | 'NOTA_FISCAL';

export type CargaQuimicaSortColumn =
  | 'id'
  | 'produtoQuimicoId'
  | 'quantidade'
  | 'unidadeMedida'
  | 'origem'
  | 'destino'
  | 'responsavelTecnicoId'
  | 'dataEntrada'
  | 'statusCarga'
  | 'classeRiscoONU'
  | 'createdAt'
  | 'updatedAt';

export interface PaginatedSortQueryDto extends PaginationQueryDto {
  column?: string;
  order?: 'asc' | 'desc';
  search?: string;
}

export interface ListCargaQuimicaQueryDto extends PaginatedSortQueryDto {
  column?: CargaQuimicaSortColumn;
  status?: string;
}

export type TransicoesResponseDto = StatusCarga[];

export interface CreateOrUpdateCargaQuimicaRequestDto {
  produtoQuimicoId: number;
  quantidade: number;
  unidadeMedida: string;
  origem: string;
  destino: string;
  responsavelTecnicoId: number;
  dataEntrada?: string;
}

export interface UpdateStatusRequestDto {
  statusCarga: StatusCarga;
  motivo?: string;
}

export interface MotivoRequestDto {
  motivo: string;
}

export interface CreateDocumentoRequestDto {
  tipoDocumento: TipoDocumento;
  arquivo: File;
}

export interface ProdutoResumoDto {
  id: number;
  nome: string;
  classeRisco: number;
  status: boolean;
  numeroONU: string;
}

export interface DocumentoResponseDto {
  id: number;
  tipoDocumento: TipoDocumento;
  validado: boolean;
  createdAt: string;
}

export interface MovimentacaoResponseDto {
  id: number;
  step: number;
  statusAnterior: StatusCarga | null;
  statusAtual: StatusCarga;
  notes: string | null;
  usuarioId: number | null;
  date: string;
}

export interface ResponsavelTecnicoDto {
  id: number;
  name: string;
  email: string;
}

export interface CargaQuimicaResponseDto {
  id: number;
  codigo: string;
  produtoQuimicoId: number;
  produtoQuimico: ProdutoResumoDto;
  quantidade: number;
  unidadeMedida: string;
  origem: string;
  destino: string;
  responsavelTecnicoId: number | null;
  responsavelTecnico: ResponsavelTecnicoDto | null;
  dataEntrada: string;
  statusCarga: StatusCarga;
  classeRiscoONU: number;
  documentos: DocumentoResponseDto[];
  createdAt: string;
  updatedAt: string;
}
