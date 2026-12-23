'use client';

import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Eye, KeyRound, Pencil, Plus, Search, UserX } from 'lucide-react';
import Link from 'next/link';
import ConfirmButton from '@/shared/components/feedback/ConfirmButton';
import type {
  ListUserResponseDto,
  UserResponseDto,
} from '@/infrastructure/backend/dtos/user.dtos';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { userApiRoutes } from '@/infrastructure/backend/routes/user.routes';
import DataTable, {
  type DataTableColumn,
} from '@/shared/components/data-display/DataTable';
import { Feedback, LoadingState } from '@/shared/components/feedback/Feedback';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import type { AdministrationSection } from '@/modules/administracao/sections';

const newUserLabelByRole: Record<UserRole, string> = {
  [UserRole.ADMINISTRADOR]: 'Novo administrador',
  [UserRole.OPERADOR]: 'Novo operador',
  [UserRole.DESPACHANTE]: 'Novo despachante',
};

const columns: DataTableColumn<UserResponseDto>[] = [
  { key: 'name', header: 'Nome', render: (user) => user.name },
  { key: 'email', header: 'E-mail', render: (user) => user.email },
  {
    key: 'status',
    header: 'Status',
    render: (user) => (user.status ? 'Ativo' : 'Inativo'),
  },
];

export default function UserListPage({
  section,
}: {
  section: AdministrationSection;
}) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [result, setResult] = useState<ListUserResponseDto | null>(null);
  const [failed, setFailed] = useState(false);
  const [success, setSuccess] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void userApiRoutes
      .findAll(section.role, {
        page,
        email: emailFilter || undefined,
      })
      .then(
        ({ data }) => {
          if (active) setResult(data);
        },
        () => {
          if (active) setFailed(true);
        },
      );
    return () => {
      active = false;
    };
  }, [page, section.role, emailFilter, attempt]);

  function goToPage(nextPage: number) {
    setResult(null);
    setFailed(false);
    setPage(nextPage);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    setFailed(false);
    setSuccess('');
    setPage(1);
    setEmailFilter(searchInput.trim());
  }

  function handleClearFilters() {
    setSearchInput('');
    setResult(null);
    setFailed(false);
    setSuccess('');
    setPage(1);
    setEmailFilter('');
  }

  function handleRetry() {
    setFailed(false);
    setResult(null);
    setAttempt((value) => value + 1);
  }

  async function deactivateUser(user: UserResponseDto) {
    setSuccess('');
    try {
      await userApiRoutes.remove(section.role, user.id);
    } catch (error) {
      const message: unknown = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      throw new Error(
        typeof message === 'string'
          ? message
          : 'Não foi possível inativar o usuário.',
        { cause: error },
      );
    }

    setResult(
      (current) =>
        current && {
          ...current,
          data: current.data.map((item) =>
            item.id === user.id ? { ...item, status: false } : item,
          ),
        },
    );
    setSuccess(`Usuário ${user.name} inativado.`);
  }

  const hasActiveFilters = emailFilter.length > 0;

  if (failed) {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-xl border border-destructive/20 bg-card p-6"
      >
        <p>Não foi possível carregar os usuários.</p>
        <Button variant="outline" onClick={handleRetry}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (!result) {
    return <LoadingState>Carregando usuários da página {page}...</LoadingState>;
  }

  return (
    <>
      {success && <Feedback variant="success">{success}</Feedback>}
      <DataTable
        title={section.label}
        description="Consulte e gerencie os usuários deste perfil."
        toolbar={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={handleSearchSubmit}
            >
              <div className="relative sm:w-72">
                <Search
                  className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  aria-label="Buscar por e-mail"
                  placeholder="Buscar por e-mail..."
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  className="h-9 bg-background pl-9"
                />
              </div>
              <Button type="submit" variant="outline" size="sm">
                Buscar
              </Button>
            </form>
            <Button asChild size="sm">
              <Link href={`${section.href}/novo`}>
                <Plus aria-hidden="true" />
                {newUserLabelByRole[section.role]}
              </Link>
            </Button>
          </div>
        }
        columns={[
          ...columns,
          {
            key: 'actions',
            header: 'Ações',
            className: 'text-right',
            render: (user) => (
              <div className="flex justify-end gap-1">
                <Button
                  asChild
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Visualizar ${user.name}`}
                >
                  <Link href={`${section.href}/${user.id}`}>
                    <Eye aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Editar ${user.name}`}
                >
                  <Link href={`${section.href}/${user.id}/editar`}>
                    <Pencil aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Resetar senha de ${user.name}`}
                >
                  <Link
                    href={`${section.href}/${user.id}?action=reset-password`}
                  >
                    <KeyRound aria-hidden="true" />
                  </Link>
                </Button>
                {user.status && (
                  <ConfirmButton
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Inativar ${user.name}`}
                    message={`Inativar a conta de “${user.name}”? O usuário perderá o acesso ao sistema.`}
                    onConfirm={() => deactivateUser(user)}
                  >
                    <UserX className="text-destructive" aria-hidden="true" />
                  </ConfirmButton>
                )}
              </div>
            ),
          },
        ]}
        rows={result.data}
        getRowKey={(user) => user.id}
        minWidth="860px"
        emptyMessage="Nenhum usuário cadastrado."
        filteredEmptyMessage="Nenhum usuário corresponde à busca informada."
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
        footer={
          result.totalPages > 1 ? (
            <>
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                Anterior
              </Button>
              <span>
                Página {page} de {result.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= result.totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Próxima
              </Button>
            </>
          ) : undefined
        }
      />
    </>
  );
}
