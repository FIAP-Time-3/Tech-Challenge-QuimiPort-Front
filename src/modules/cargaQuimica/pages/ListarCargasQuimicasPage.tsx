'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { useCurrentUser } from '@/modules/auth/hooks/useCurrentUser';
import CargaQuimicaTable from '@/modules/cargaQuimica/components/CargaQuimicaTable';
import type { CargaQuimica } from '@/modules/cargaQuimica/models/cargaQuimica';
import { mensagemErroCargaQuimica } from '@/modules/cargaQuimica/services/cargaQuimica.errors';
import { listarCargasQuimicas } from '@/modules/cargaQuimica/use-cases/listarCargasQuimicas';
import type { StatusCargaFiltro } from '@/shared/components/cargas/CargaQuimicaFilters';
import {
  ErrorState,
  LoadingState,
} from '@/shared/components/feedback/Feedback';
import { Title } from '@/shared/components/layout/Title';
import { Button } from '@/shared/components/ui/button';

const PAGE_SIZE = 10;

function ListarCargasQuimicasPage() {
  const { role } = useCurrentUser();
  const canManage =
    role === UserRole.ADMINISTRADOR || role === UserRole.OPERADOR;
  const [cargas, setCargas] = useState<CargaQuimica[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusCargaFiltro>('TODOS');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let isEffectActive = true;

    listarCargasQuimicas()
      .then((data) => {
        if (isEffectActive) setCargas(data);
      })
      .catch((error: unknown) => {
        if (isEffectActive)
          setLoadError(
            mensagemErroCargaQuimica(
              error,
              'Não foi possível carregar as cargas químicas.',
            ),
          );
      })
      .finally(() => {
        if (isEffectActive) setLoading(false);
      });

    return () => {
      isEffectActive = false;
    };
  }, [attempt]);

  function handleRetry() {
    setLoadError('');
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusFilterChange(value: StatusCargaFiltro) {
    setStatusFilter(value);
    setPage(1);
  }

  function handleClearFilters() {
    setSearch('');
    setStatusFilter('TODOS');
    setPage(1);
  }

  const normalizedSearch = search.trim().toLocaleLowerCase('pt-BR');
  const hasActiveFilters =
    normalizedSearch.length > 0 || statusFilter !== 'TODOS';

  const filteredCargas = cargas.filter((carga) => {
    const matchesStatus =
      statusFilter === 'TODOS' || carga.statusCarga === statusFilter;
    if (!matchesStatus) return false;
    if (!normalizedSearch) return true;

    return `${carga.codigo} ${carga.produtoQuimico.nome}`
      .toLocaleLowerCase('pt-BR')
      .includes(normalizedSearch);
  });

  const totalPages = Math.max(1, Math.ceil(filteredCargas.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedCargas = filteredCargas.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <>
      <Title
        eyebrow="Operações e rastreabilidade"
        description="Consulte e acompanhe as cargas químicas registradas no terminal."
        actions={
          canManage && (
            <Button asChild>
              <Link href="/cargas/nova">
                <Plus aria-hidden="true" />
                Nova carga
              </Link>
            </Button>
          )
        }
      >
        Cargas químicas
      </Title>

      {loading && <LoadingState>Carregando cargas químicas...</LoadingState>}
      {!loading && loadError && (
        <ErrorState message={loadError} onRetry={handleRetry} />
      )}
      {!loading && !loadError && (
        <CargaQuimicaTable
          canManage={canManage}
          cargas={paginatedCargas}
          filteredCount={filteredCargas.length}
          totalCargas={cargas.length}
          search={search}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}
    </>
  );
}

export default ListarCargasQuimicasPage;
