import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CargaQuimicaResponseDto } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import { alterarStatusCarga } from './cargaQuimica.service';

const mockRoutes = vi.hoisted(() => ({
  bloquear: vi.fn(),
  liberar: vi.fn(),
  cancelar: vi.fn(),
  atualizarStatus: vi.fn(),
}));

vi.mock('@/infrastructure/backend/routes/cargaQuimica.routes', () => ({
  cargaQuimicaApiRoutes: mockRoutes,
}));

function buildCargaDto(
  statusCarga: CargaQuimicaResponseDto['statusCarga'],
): CargaQuimicaResponseDto {
  return {
    id: 10,
    codigo: 'CQ-2026-001',
    produtoQuimicoId: 1,
    produtoQuimico: {
      id: 1,
      nome: 'Acetona',
      classeRisco: 3,
      status: true,
      numeroONU: '1090',
    },
    quantidade: 500,
    unidadeMedida: 'L',
    origem: 'Santos',
    destino: 'Cubatão',
    responsavelTecnicoId: 2,
    responsavelTecnico: {
      id: 2,
      name: 'Carlos Operador',
      email: 'carlos@quimiport.com',
    },
    dataEntrada: '2026-02-01T08:00:00.000Z',
    statusCarga,
    classeRiscoONU: 3,
    documentos: [],
    createdAt: '2026-02-01T08:00:00.000Z',
    updatedAt: '2026-02-01T09:00:00.000Z',
  };
}

describe('alterarStatusCarga', () => {
  beforeEach(() => {
    mockRoutes.bloquear.mockReset();
    mockRoutes.liberar.mockReset();
    mockRoutes.cancelar.mockReset();
    mockRoutes.atualizarStatus.mockReset();
  });

  it('usa o endpoint bloquear quando o status de destino é BLOQUEADA', async () => {
    mockRoutes.bloquear.mockResolvedValue({
      data: buildCargaDto('BLOQUEADA'),
    });

    const result = await alterarStatusCarga(10, {
      statusCarga: 'BLOQUEADA',
      motivo: 'Inconsistência na inspeção',
    });

    expect(mockRoutes.bloquear).toHaveBeenCalledWith(10, {
      motivo: 'Inconsistência na inspeção',
    });
    expect(result.statusCarga).toBe('BLOQUEADA');
  });

  it('usa o endpoint liberar quando o status de destino é LIBERADA', async () => {
    mockRoutes.liberar.mockResolvedValue({
      data: buildCargaDto('LIBERADA'),
    });

    const result = await alterarStatusCarga(10, {
      statusCarga: 'LIBERADA',
    });

    expect(mockRoutes.liberar).toHaveBeenCalledWith(10);
    expect(result.statusCarga).toBe('LIBERADA');
  });

  it('usa o endpoint cancelar quando o status de destino é CANCELADA', async () => {
    mockRoutes.cancelar.mockResolvedValue({
      data: buildCargaDto('CANCELADA'),
    });

    const result = await alterarStatusCarga(10, {
      statusCarga: 'CANCELADA',
      motivo: 'Solicitação do cliente',
    });

    expect(mockRoutes.cancelar).toHaveBeenCalledWith(10, {
      motivo: 'Solicitação do cliente',
    });
    expect(result.statusCarga).toBe('CANCELADA');
  });

  it('usa o endpoint atualizarStatus para transições operacionais padrão', async () => {
    mockRoutes.atualizarStatus.mockResolvedValue({
      data: buildCargaDto('EM_INSPECAO'),
    });

    const result = await alterarStatusCarga(10, {
      statusCarga: 'EM_INSPECAO',
      motivo: 'Enviada para conferência',
    });

    expect(mockRoutes.atualizarStatus).toHaveBeenCalledWith(10, {
      statusCarga: 'EM_INSPECAO',
      motivo: 'Enviada para conferência',
    });
    expect(result.statusCarga).toBe('EM_INSPECAO');
  });
});
