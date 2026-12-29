'use client';

import { ArrowRight, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import type { CargaQuimicaResumo } from '@/modules/cargaQuimica/models/cargaQuimica';
import { estilosStatusCarga } from '@/modules/cargaQuimica/services/cargaQuimica.service';
import CargaQuimicaFilters, {
  type StatusCargaFiltro,
} from '@/shared/components/cargas/CargaQuimicaFilters';
import DataTable, {
  type DataTableColumn,
} from '@/shared/components/data-display/DataTable';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import CargaActionButton, {
  type CargaAction,
} from '@/modules/dashboard/components/CargaActionButton';

interface TabelaCargasRecentesProps {
  loads: CargaQuimicaResumo[];
  totalLoads: number;
  loading?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusCargaFiltro;
  onStatusFilterChange: (value: StatusCargaFiltro) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onAction?: (
    load: CargaQuimicaResumo,
    action: CargaAction,
    reason: string,
  ) => Promise<void>;
}

function LoadStatus({
  statusCode,
  status,
}: Pick<CargaQuimicaResumo, 'statusCode' | 'status'>) {
  return (
    <Badge variant="outline" className={estilosStatusCarga[statusCode]}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </Badge>
  );
}

function TabelaCargasRecentes({
  loads,
  totalLoads,
  loading = false,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  hasActiveFilters,
  onClearFilters,
  onAction,
}: TabelaCargasRecentesProps) {
  const columns: DataTableColumn<CargaQuimicaResumo>[] = [
    {
      key: 'code',
      header: 'Carga',
      render: (load) => (
        <Link
          href={`/cargas/${load.id}`}
          className="font-medium text-primary hover:underline"
        >
          {load.code}
        </Link>
      ),
    },
    {
      key: 'product',
      header: 'Produto',
      render: (load) => (
        <>
          <span className="block font-medium">{load.product}</span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {load.category}
          </span>
        </>
      ),
    },
    {
      key: 'destino',
      header: 'Destino',
      render: (load) => load.destino,
      className: 'text-muted-foreground',
    },
    {
      key: 'quantity',
      header: 'Quantidade',
      render: (load) => load.quantity,
      className: 'font-medium',
    },
    {
      key: 'status',
      header: 'Status',
      render: (load) => (
        <LoadStatus statusCode={load.statusCode} status={load.status} />
      ),
    },
    {
      key: 'updated',
      header: 'Atualização',
      render: (load) => load.updated,
      className: 'text-muted-foreground',
    },
  ];

  if (onAction) {
    columns.push({
      key: 'actions',
      header: 'Ações',
      render: (load) => {
        if (load.statusCode === 'FINALIZADA' || load.statusCode === 'CANCELADA')
          return null;
        return (
          <div className="flex gap-2">
            {load.statusCode === 'EM_INSPECAO' && (
              <CargaActionButton
                action="bloquear"
                code={load.code}
                onConfirm={(reason) => onAction(load, 'bloquear', reason)}
              />
            )}
            <CargaActionButton
              action="cancelar"
              code={load.code}
              onConfirm={(reason) => onAction(load, 'cancelar', reason)}
            />
          </div>
        );
      },
    });
  }

  return (
    <div id="loads">
      <DataTable
        title="Cargas recentes"
        description="Acompanhe as últimas movimentações do terminal."
        rows={loads}
        columns={columns}
        getRowKey={(load) => load.id}
        minWidth="760px"
        emptyMessage="Nenhuma carga química registrada."
        filteredEmptyMessage="Nenhuma carga corresponde aos filtros selecionados."
        hasActiveFilters={hasActiveFilters}
        onClearFilters={onClearFilters}
        toolbar={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <CargaQuimicaFilters
              search={search}
              onSearchChange={onSearchChange}
              statusFilter={statusFilter}
              onStatusFilterChange={onStatusFilterChange}
            />
            <Button
              asChild
              variant="outline"
              size="icon"
              aria-label="Ver todas as cargas"
            >
              <Link href="/cargas">
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        }
        footer={
          <>
            <span className="inline-flex items-center gap-2">
              {loading ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-3.5 motion-safe:animate-spin"
                  />
                  Atualizando resultados...
                </>
              ) : (
                <>
                  Exibindo {loads.length} de {totalLoads} cargas
                </>
              )}
            </span>
            <Link
              href="/cargas"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              Ver todas
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </>
        }
      />
    </div>
  );
}

export default TabelaCargasRecentes;
