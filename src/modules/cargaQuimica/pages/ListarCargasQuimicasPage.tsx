'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { useCurrentUser } from '@/modules/auth/hooks/useCurrentUser';
import CargaQuimicaTable from '@/modules/cargaQuimica/components/CargaQuimicaTable';
import type { CargasQuimicasPaginadas } from '@/modules/cargaQuimica/models/cargaQuimica';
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
const SEARCH_DEBOUNCE_MS = 400;

function ListarCargasQuimicasPage() {
  const { role } = useCurrentUser();
  const canManage =
    role === UserRole.ADMINISTRADOR || role === UserRole.OPERADOR;
  const [result, setResult] = useState<CargasQuimicasPaginadas | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusCargaFiltro>('TODOS');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === debouncedSearch) return;

    const timer = window.setTimeout(() => {
      setLoadError('');
      setLoading(true);
      setDebouncedSearch(trimmed);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search, debouncedSearch]);

  useEffect(() => {
    let isEffectActive = true;

    listarCargasQuimicas({
      page,
      limit: PAGE_SIZE,
      column: 'updatedAt',
      order: 'desc',
      search: debouncedSearch || undefined,
      status: statusFilter === 'TODOS' ? undefined : statusFilter,
    })
      .then((data) => {
        if (isEffectActive) setResult(data);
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
  }, [page, debouncedSearch, statusFilter, attempt]);

  function handleRetry() {
    setLoadError('');
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  function handleStatusFilterChange(value: StatusCargaFiltro) {
    setLoadError('');
    setLoading(true);
    setDebouncedSearch(search.trim());
    setStatusFilter(value);
    setPage(1);
  }

  function handlePageChange(nextPage: number) {
    setLoadError('');
    setLoading(true);
    setPage(nextPage);
  }

  function handleClearFilters() {
    setLoadError('');
    setLoading(true);
    setSearch('');
    setDebouncedSearch('');
    setStatusFilter('TODOS');
    setPage(1);
  }

  const hasActiveFilters =
    debouncedSearch.length > 0 || statusFilter !== 'TODOS';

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

      {!result && loading && (
        <LoadingState>Carregando cargas químicas...</LoadingState>
      )}
      {loadError && <ErrorState message={loadError} onRetry={handleRetry} />}
      {result && !loadError && (
        <CargaQuimicaTable
          canManage={canManage}
          cargas={result.data}
          totalCargas={result.total}
          loading={loading}
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          currentPage={result.page}
          totalPages={result.totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </>
  );
}

export default ListarCargasQuimicasPage;
