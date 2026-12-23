'use client';

import { Eye, LoaderCircle, Pencil } from 'lucide-react';
import Link from 'next/link';
import type { CargaQuimica } from '@/modules/cargaQuimica/models/cargaQuimica';
import {
  estilosStatusCarga,
  formatarDataHoraCarga,
  rotulosStatusCarga,
} from '@/modules/cargaQuimica/services/cargaQuimica.service';
import CargaQuimicaFilters, {
  type StatusCargaFiltro,
} from '@/shared/components/cargas/CargaQuimicaFilters';
import DataTable, {
  type DataTableColumn,
} from '@/shared/components/data-display/DataTable';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';

interface CargaQuimicaTableProps {
  canManage: boolean;
  cargas: CargaQuimica[];
  totalCargas: number;
  loading?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusCargaFiltro;
  onStatusFilterChange: (value: StatusCargaFiltro) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function CargaQuimicaTable({
  canManage,
  cargas,
  totalCargas,
  loading = false,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  hasActiveFilters,
  onClearFilters,
  currentPage,
  totalPages,
  onPageChange,
}: CargaQuimicaTableProps) {
  const columns: DataTableColumn<CargaQuimica>[] = [
    {
      key: 'codigo',
      header: 'Código',
      render: (carga) => (
        <Link
          href={`/cargas/${carga.id}`}
          className="font-medium text-primary hover:underline"
        >
          {carga.codigo}
        </Link>
      ),
    },
    {
      key: 'produto',
      header: 'Produto químico',
      render: (carga) => (
        <div>
          <span className="block font-medium">{carga.produtoQuimico.nome}</span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            Classe {carga.classeRiscoONU}
          </span>
        </div>
      ),
    },
    {
      key: 'destino',
      header: 'Destino',
      className: 'text-muted-foreground',
      render: (carga) => carga.destino,
    },
    {
      key: 'statusCarga',
      header: 'Status atual',
      render: (carga) => (
        <Badge
          variant="outline"
          className={estilosStatusCarga[carga.statusCarga]}
        >
          <span
            className="size-1.5 rounded-full bg-current"
            aria-hidden="true"
          />
          {rotulosStatusCarga[carga.statusCarga]}
        </Badge>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Atualização',
      className: 'text-muted-foreground',
      render: (carga) => formatarDataHoraCarga(carga.updatedAt),
    },
    {
      key: 'actions',
      header: 'Ações',
      className: 'text-right',
      render: (carga) => (
        <div className="flex justify-end gap-1">
          <Button
            asChild
            variant="ghost"
            size="icon-sm"
            aria-label={`Visualizar ${carga.codigo}`}
          >
            <Link href={`/cargas/${carga.id}`}>
              <Eye aria-hidden="true" />
            </Link>
          </Button>
          {canManage && (
            <Button
              asChild
              variant="ghost"
              size="icon-sm"
              aria-label={`Editar ${carga.codigo}`}
            >
              <Link href={`/cargas/${carga.id}/editar`}>
                <Pencil aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      title="Cargas registradas"
      description="Acompanhe a situação, o destino e a classificação das cargas do terminal."
      rows={cargas}
      columns={columns}
      getRowKey={(carga) => carga.id}
      minWidth="760px"
      emptyMessage="Nenhuma carga química registrada."
      filteredEmptyMessage="Nenhuma carga corresponde aos filtros selecionados."
      hasActiveFilters={hasActiveFilters}
      onClearFilters={onClearFilters}
      toolbar={
        <CargaQuimicaFilters
          search={search}
          onSearchChange={onSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={onStatusFilterChange}
        />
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
                Exibindo {cargas.length} de {totalCargas} cargas
              </>
            )}
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading || currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
              >
                Anterior
              </Button>
              <span>
                Página {currentPage} de {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading || currentPage >= totalPages}
                onClick={() => onPageChange(currentPage + 1)}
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

export default CargaQuimicaTable;
