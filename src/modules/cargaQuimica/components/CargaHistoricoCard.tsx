'use client';

import { ArrowRight, LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  MovimentacaoResponseDto,
  StatusCarga,
} from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import type { PaginatedResponseDto } from '@/infrastructure/backend/dtos/pagination.dtos';
import { cargaQuimicaApiRoutes } from '@/infrastructure/backend/routes/cargaQuimica.routes';
import { mensagemErroCargaQuimica } from '@/modules/cargaQuimica/services/cargaQuimica.errors';
import {
  estilosStatusCarga,
  formatarDataHoraCarga,
  rotulosStatusCarga,
} from '@/modules/cargaQuimica/services/cargaQuimica.service';
import DataTable, {
  type DataTableColumn,
} from '@/shared/components/data-display/DataTable';
import {
  ErrorState,
  LoadingState,
} from '@/shared/components/feedback/Feedback';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

const PAGE_SIZE = 10;

function StatusBadge({ status }: { status: StatusCarga }) {
  return (
    <Badge variant="outline" className={estilosStatusCarga[status]}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {rotulosStatusCarga[status]}
    </Badge>
  );
}

const columns: DataTableColumn<MovimentacaoResponseDto>[] = [
  {
    key: 'step',
    header: 'Etapa',
    className: 'w-20 font-medium whitespace-nowrap',
    render: (item) => `#${item.step}`,
  },
  {
    key: 'transicao',
    header: 'Transição de status',
    render: (item) => (
      <div className="flex flex-wrap items-center gap-1.5">
        {item.statusAnterior ? (
          <StatusBadge status={item.statusAnterior} />
        ) : (
          <span className="text-xs text-muted-foreground">
            Registro inicial
          </span>
        )}
        <ArrowRight
          className="size-3.5 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <span className="sr-only">para</span>
        <StatusBadge status={item.statusAtual} />
      </div>
    ),
  },
  {
    key: 'notes',
    header: 'Observação / motivo',
    className: 'max-w-md whitespace-normal text-muted-foreground',
    render: (item) => (item.notes?.trim() ? item.notes : '—'),
  },
  {
    key: 'date',
    header: 'Data e hora',
    className: 'whitespace-nowrap text-muted-foreground',
    render: (item) => formatarDataHoraCarga(item.date),
  },
];

interface CargaHistoricoCardProps {
  cargaId: number;
}

function CargaHistoricoCard({ cargaId }: CargaHistoricoCardProps) {
  const [page, setPage] = useState(1);
  const [result, setResult] =
    useState<PaginatedResponseDto<MovimentacaoResponseDto> | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isEffectActive = true;

    cargaQuimicaApiRoutes
      .historico(cargaId, { page, limit: PAGE_SIZE })
      .then(({ data }) => {
        if (isEffectActive) setResult(data);
      })
      .catch((error: unknown) => {
        if (isEffectActive)
          setLoadError(
            mensagemErroCargaQuimica(
              error,
              'Não foi possível carregar o histórico de movimentações.',
            ),
          );
      })
      .finally(() => {
        if (isEffectActive) setLoading(false);
      });

    return () => {
      isEffectActive = false;
    };
  }, [cargaId, page, attempt]);

  function handleRetry() {
    setLoadError('');
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  function handlePageChange(nextPage: number) {
    setLoadError('');
    setLoading(true);
    setPage(nextPage);
  }

  if (loadError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Histórico de movimentações</CardTitle>
          <CardDescription>
            Registro cronológico das mudanças de status da carga.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ErrorState message={loadError} onRetry={handleRetry} />
        </CardContent>
      </Card>
    );
  }

  if (!result && loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Histórico de movimentações</CardTitle>
          <CardDescription>
            Registro cronológico das mudanças de status da carga.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoadingState>Carregando histórico de movimentações...</LoadingState>
        </CardContent>
      </Card>
    );
  }

  if (!result) return null;

  return (
    <DataTable
      title="Histórico de movimentações"
      description="Registro cronológico das mudanças de status da carga."
      rows={result.data}
      columns={columns}
      getRowKey={(item) => item.id}
      minWidth="680px"
      emptyMessage="Nenhuma movimentação registrada para esta carga."
      footer={
        <>
          <span className="inline-flex items-center gap-2">
            {loading ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-3.5 motion-safe:animate-spin"
                />
                Atualizando histórico...
              </>
            ) : (
              <>
                Exibindo {result.data.length} de {result.total} movimentações
              </>
            )}
          </span>
          {result.totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading || result.page <= 1}
                onClick={() => handlePageChange(result.page - 1)}
              >
                Anterior
              </Button>
              <span>
                Página {result.page} de {result.totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading || result.page >= result.totalPages}
                onClick={() => handlePageChange(result.page + 1)}
              >
                Próxima
              </Button>
            </div>
          )}
        </>
      }
    />
  );
}

export default CargaHistoricoCard;
