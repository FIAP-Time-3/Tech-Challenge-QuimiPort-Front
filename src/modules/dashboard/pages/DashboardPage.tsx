'use client';

import axios from 'axios';
import { Boxes, CircleAlert, FlaskConical, Ship } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { StatusCarga } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { cargaQuimicaApiRoutes } from '@/infrastructure/backend/routes/cargaQuimica.routes';
import { produtoQuimicoApiRoutes } from '@/infrastructure/backend/routes/produtoQuimico.routes';
import { useCurrentUser } from '@/modules/auth/hooks/useCurrentUser';
import type {
  CargaQuimica,
  CargaQuimicaResumo,
  CargasQuimicasPaginadas,
} from '@/modules/cargaQuimica/models/cargaQuimica';
import { mensagemErroCargaQuimica } from '@/modules/cargaQuimica/services/cargaQuimica.errors';
import {
  estilosStatusCarga,
  paraCargaQuimica,
  paraCargaQuimicaResumo,
  rotulosStatusCarga,
} from '@/modules/cargaQuimica/services/cargaQuimica.service';
import { listarCargasQuimicas } from '@/modules/cargaQuimica/use-cases/listarCargasQuimicas';
import type { CargaAction } from '@/modules/dashboard/components/CargaActionButton';
import TabelaCargasRecentes from '@/modules/dashboard/components/TabelaCargasRecentes';
import type { StatusCargaFiltro } from '@/shared/components/cargas/CargaQuimicaFilters';
import ActivityChartCard from '@/shared/components/data-display/ActivityChartCard';
import MetricGrid, {
  type MetricItem,
} from '@/shared/components/data-display/MetricGrid';
import {
  ErrorState,
  Feedback,
  LoadingState,
} from '@/shared/components/feedback/Feedback';
import { Title } from '@/shared/components/layout/Title';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

const RECENT_LOADS_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 400;

const statusEntries = Object.entries(rotulosStatusCarga) as [
  StatusCarga,
  string,
][];

function DashboardPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusCargaFiltro>('TODOS');
  const [actionSuccess, setActionSuccess] = useState('');
  const [summaryData, setSummaryData] = useState<{
    loads: CargaQuimica[];
    totalProdutos: number | null;
  } | null>(null);
  const [recentResult, setRecentResult] =
    useState<CargasQuimicasPaginadas | null>(null);
  const [tableLoading, setTableLoading] = useState(true);
  const [tableError, setTableError] = useState('');
  const [hasLoadError, setHasLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [tableAttempt, setTableAttempt] = useState(0);
  const user = useCurrentUser();
  const canManageLoads =
    user.role === UserRole.ADMINISTRADOR || user.role === UserRole.OPERADOR;

  useEffect(() => {
    let isEffectActive = true;
    Promise.all([
      listarCargasQuimicas(),
      produtoQuimicoApiRoutes.findAll({ limit: 1 }).catch((error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 403)
          return null;
        throw error;
      }),
    ])
      .then(([loads, products]) => {
        if (isEffectActive)
          setSummaryData({
            loads,
            totalProdutos: products?.data.total ?? null,
          });
      })
      .catch(() => {
        if (isEffectActive) setHasLoadError(true);
      });
    return () => {
      isEffectActive = false;
    };
  }, [attempt]);

  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === debouncedSearch) return;

    const timer = window.setTimeout(() => {
      setTableError('');
      setTableLoading(true);
      setDebouncedSearch(trimmed);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search, debouncedSearch]);

  useEffect(() => {
    let isEffectActive = true;

    listarCargasQuimicas({
      page: 1,
      limit: RECENT_LOADS_LIMIT,
      column: 'updatedAt',
      order: 'desc',
      search: debouncedSearch || undefined,
      status: statusFilter === 'TODOS' ? undefined : statusFilter,
    })
      .then((result) => {
        if (isEffectActive) setRecentResult(result);
      })
      .catch((error: unknown) => {
        if (isEffectActive)
          setTableError(
            mensagemErroCargaQuimica(
              error,
              'Não foi possível carregar as cargas recentes.',
            ),
          );
      })
      .finally(() => {
        if (isEffectActive) setTableLoading(false);
      });

    return () => {
      isEffectActive = false;
    };
  }, [debouncedSearch, statusFilter, attempt, tableAttempt]);

  async function handleLoadAction(
    load: CargaQuimicaResumo,
    action: CargaAction,
    reason: string,
  ) {
    setActionSuccess('');
    try {
      const { data: updated } = await cargaQuimicaApiRoutes[action](load.id, {
        motivo: reason,
      });
      const updatedCarga = paraCargaQuimica(updated);
      setSummaryData(
        (current) =>
          current && {
            ...current,
            loads: current.loads.map((item) =>
              item.id === updatedCarga.id ? updatedCarga : item,
            ),
          },
      );
      setTableError('');
      setTableLoading(true);
      setTableAttempt((value) => value + 1);
      setActionSuccess(
        `Carga ${load.code} ${action === 'bloquear' ? 'bloqueada' : 'cancelada'}.`,
      );
    } catch (error) {
      const message: unknown = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      throw new Error(
        typeof message === 'string'
          ? message
          : 'Não foi possível atualizar a carga.',
        { cause: error },
      );
    }
  }

  function handleStatusFilterChange(value: StatusCargaFiltro) {
    setTableError('');
    setTableLoading(true);
    setDebouncedSearch(search.trim());
    setStatusFilter(value);
  }

  function handleClearFilters() {
    setTableError('');
    setTableLoading(true);
    setSearch('');
    setDebouncedSearch('');
    setStatusFilter('TODOS');
  }

  function handleTableRetry() {
    setTableError('');
    setTableLoading(true);
    setTableAttempt((value) => value + 1);
  }

  const loads = summaryData?.loads ?? [];
  const activeLoads = loads.filter(
    (load) => !['FINALIZADA', 'CANCELADA'].includes(load.statusCarga),
  );
  const metrics: MetricItem[] = [
    {
      label: 'Cargas em operação',
      value: String(activeLoads.length),
      change: '',
      detail: 'Exclui finalizadas e canceladas',
      icon: Ship,
      tone: 'bg-primary/10 text-primary',
    },
    {
      label: 'Produtos cadastrados',
      value:
        summaryData?.totalProdutos == null
          ? '—'
          : String(summaryData.totalProdutos),
      change: '',
      detail:
        summaryData?.totalProdutos == null
          ? 'Sem permissão para consultar produtos'
          : 'Total no catálogo',
      icon: FlaskConical,
      tone: 'bg-chart-2/15 text-chart-2',
    },
    {
      label: 'Cargas finalizadas',
      value: String(
        loads.filter((load) => load.statusCarga === 'FINALIZADA').length,
      ),
      change: '',
      detail: 'Operações concluídas',
      icon: Boxes,
      tone: 'bg-chart-3/20 text-amber-700',
    },
    {
      label: 'Cargas bloqueadas',
      value: String(
        loads.filter((load) => load.statusCarga === 'BLOQUEADA').length,
      ),
      change: '',
      detail: 'Aguardando regularização',
      icon: CircleAlert,
      tone: 'bg-destructive/10 text-destructive',
    },
  ];

  const recentLoads = (recentResult?.data ?? []).map(paraCargaQuimicaResumo);
  const hasActiveFilters =
    debouncedSearch.length > 0 || statusFilter !== 'TODOS';
  const isInitialLoading =
    !summaryData || (!recentResult && tableLoading && !tableError);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - 6 + index);
    const next = new Date(date);
    next.setDate(date.getDate() + 1);
    return {
      label: date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      }),
      value: loads.filter((load) => {
        const created = Date.parse(load.createdAt);
        return created >= date.getTime() && created < next.getTime();
      }).length,
    };
  });

  return (
    <>
      <Title
        eyebrow={new Date().toLocaleDateString('pt-BR', { dateStyle: 'full' })}
        description="Aqui está o resumo das operações do seu terminal."
      >
        Olá, {user.name}
      </Title>
      {hasLoadError ? (
        <div className="space-y-3">
          <Feedback>Não foi possível carregar os dados do painel.</Feedback>
          <Button
            onClick={() => {
              setHasLoadError(false);
              setTableError('');
              setSummaryData(null);
              setRecentResult(null);
              setTableLoading(true);
              setAttempt((value) => value + 1);
            }}
          >
            Tentar novamente
          </Button>
        </div>
      ) : isInitialLoading ? (
        <LoadingState>Carregando operações...</LoadingState>
      ) : (
        <>
          <MetricGrid items={metrics} label="Indicadores operacionais" />
          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]">
            <ActivityChartCard
              title="Cargas cadastradas"
              description="Quantidade de cargas criadas por dia"
              periodLabel="Últimos 7 dias"
              data={days}
            />
            <Card>
              <CardHeader>
                <CardTitle>Cargas por status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {statusEntries.map(([status, label]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <Badge
                      variant="outline"
                      className={estilosStatusCarga[status]}
                    >
                      <span
                        className="size-1.5 rounded-full bg-current"
                        aria-hidden="true"
                      />
                      {label}
                    </Badge>
                    <strong>
                      {
                        loads.filter((load) => load.statusCarga === status)
                          .length
                      }
                    </strong>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
          {actionSuccess && (
            <Feedback variant="success">{actionSuccess}</Feedback>
          )}
          {tableError && (
            <ErrorState message={tableError} onRetry={handleTableRetry} />
          )}
          <TabelaCargasRecentes
            loads={recentLoads}
            totalLoads={recentResult?.total ?? 0}
            loading={tableLoading}
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={handleStatusFilterChange}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
            onAction={canManageLoads ? handleLoadAction : undefined}
          />
        </>
      )}
    </>
  );
}

export default DashboardPage;
