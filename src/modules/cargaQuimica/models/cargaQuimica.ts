import type {
  CargaQuimicaSortColumn,
  StatusCarga,
  TipoDocumento,
  UnidadeMedida,
} from '@/infrastructure/backend/dtos/cargaQuimica.dtos';

import type { UserRole } from '@/infrastructure/backend/dtos/user.dtos';

export type { CargaQuimicaSortColumn, StatusCarga, TipoDocumento };

export interface ProdutoResumoCarga {
  id: number;
  nome: string;
  classeRisco: number;
  status: boolean;
  numeroONU: string;
}

export interface ResponsavelTecnicoCarga {
  id: number;
  name: string;
  email: string;
}

// Usuário que pode ser escolhido como responsável técnico no cadastro da carga
export interface ResponsavelTecnicoOpcao {
  id: number;
  name: string;
  role: UserRole;
}

export interface DocumentoCarga {
  id: number;
  tipoDocumento: TipoDocumento;
  validado: boolean;
  createdAt: string;
}

export interface MovimentacaoCarga {
  id: number;
  step: number;
  statusAnterior: StatusCarga | null;
  statusAtual: StatusCarga;
  notes: string | null;
  usuarioId: number | null;
  date: string;
}

export interface CargaQuimica {
  id: number;
  codigo: string;
  produtoQuimicoId: number;
  produtoQuimico: ProdutoResumoCarga;
  quantidade: number;
  unidadeMedida: UnidadeMedida;
  origem: string;
  destino: string;
  responsavelTecnicoId: number | null;
  responsavelTecnico: ResponsavelTecnicoCarga | null;
  dataEntrada: string;
  statusCarga: StatusCarga;
  classeRiscoONU: number;
  documentos: DocumentoCarga[];
  createdAt: string;
  updatedAt: string;
}

export interface CargaQuimicaResumo {
  id: number;
  statusCode: StatusCarga;
  code: string;
  product: string;
  numeroONU: string;
  category: string;
  origin: string;
  destino: string;
  quantity: string;
  status: string;
  updated: string;
}

export interface CargaQuimicaFiltros {
  busca?: string;
  status?: StatusCarga | 'TODOS';
  classeRiscoONU?: number | null;
  responsavelTecnicoId?: number | null;
}

export interface ListarCargasQuimicasParams {
  page?: number;
  limit?: number;
  column?: CargaQuimicaSortColumn;
  order?: 'asc' | 'desc';
  search?: string;
  status?: StatusCarga | StatusCarga[];
}

export interface CargasQuimicasPaginadas {
  data: CargaQuimica[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CargaQuimicaInput {
  produtoQuimicoId: number;
  quantidade: number;
  unidadeMedida: UnidadeMedida;
  origem: string;
  destino: string;
  responsavelTecnicoId: number;
  dataEntrada?: string;
}

export interface AlterarStatusCargaInput {
  statusCarga: StatusCarga;
  motivo?: string;
}

export interface AdicionarDocumentoCargaInput {
  tipoDocumento: TipoDocumento;
  arquivo: File;
}

export interface DocumentoDownload {
  blob: Blob;
  fileName: string;
  contentType: string;
}

export type TransicoesCarga = StatusCarga[];
