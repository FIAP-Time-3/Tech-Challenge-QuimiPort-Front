'use client';

import { Search } from 'lucide-react';
import type { StatusCarga } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import { rotulosStatusCarga } from '@/modules/cargaQuimica/services/cargaQuimica.service';
import { Input } from '@/shared/components/ui/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/shared/components/ui/native-select';

export type StatusCargaFiltro = StatusCarga | 'TODOS';

const opcoesStatus = Object.entries(rotulosStatusCarga) as [
  StatusCarga,
  string,
][];

interface CargaQuimicaFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusCargaFiltro;
  onStatusFilterChange: (value: StatusCargaFiltro) => void;
}

function CargaQuimicaFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: CargaQuimicaFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative sm:w-80">
        <Search
          className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          aria-label="Buscar cargas"
          placeholder="Buscar por produto, nº ONU, origem ou destino..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="h-9 bg-background pl-9"
        />
      </div>
      <NativeSelect
        aria-label="Filtrar por status"
        value={statusFilter}
        onChange={(event) =>
          onStatusFilterChange(event.target.value as StatusCargaFiltro)
        }
        className="w-full bg-background sm:w-auto"
      >
        <NativeSelectOption value="TODOS">Todos os status</NativeSelectOption>
        {opcoesStatus.map(([status, label]) => (
          <NativeSelectOption key={status} value={status}>
            {label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

export default CargaQuimicaFilters;
