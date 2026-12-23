'use client';

import { ArrowLeft, KeyRound, Pencil, PowerOff } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { UserLoadState } from '@/modules/administracao/components/UserLoadState';
import { useUser } from '@/modules/administracao/hooks/useUser';
import type { AdministrationSection } from '@/modules/administracao/sections';
import {
  errosCampoUsuario,
  type UserField,
} from '@/modules/administracao/services/user.errors';
import { inativarUsuario } from '@/modules/administracao/use-cases/inativarUsuario';
import { redefinirSenhaUsuario } from '@/modules/administracao/use-cases/redefinirSenhaUsuario';
import ConfirmDialog from '@/shared/components/feedback/ConfirmDialog';
import {
  Feedback,
  FieldError,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { Title } from '@/shared/components/layout/Title';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import type { FieldErrors } from '@/shared/lib/apiErrors';

const roleLabels: Record<UserRole, string> = {
  [UserRole.ADMINISTRADOR]: 'Administrador',
  [UserRole.OPERADOR]: 'Operador',
  [UserRole.DESPACHANTE]: 'Despachante',
};

export default function UserDetailPage({
  section,
  userId,
}: {
  section: AdministrationSection;
  userId: number;
}) {
  const { state, retry } = useUser(section.role, userId);
  const [isDeactivateDialogOpen, setIsDeactivateDialogOpen] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  type PasswordFieldErrors = FieldErrors<UserField> & {
    confirmPassword?: string;
  };
  const [passwordFieldErrors, setPasswordFieldErrors] =
    useState<PasswordFieldErrors>({});

  const newPasswordA11y = getFieldA11yProps(
    'newPassword',
    passwordFieldErrors.newPassword,
  );
  const confirmPasswordA11y = getFieldA11yProps(
    'confirmPassword',
    passwordFieldErrors.confirmPassword,
  );

  async function handleDeactivate() {
    if (isDeactivating || state.kind !== 'loaded') return;
    setIsDeactivating(true);
    setActionError('');
    setActionSuccess('');
    try {
      await inativarUsuario(section.role, userId);
      setActionSuccess('Usuário inativado com sucesso.');
      retry();
    } catch (error) {
      const normalized = errosCampoUsuario(
        error,
        'Não foi possível inativar o usuário. Tente novamente.',
      );
      setActionError(normalized.message);
    } finally {
      setIsDeactivating(false);
      setIsDeactivateDialogOpen(false);
    }
  }

  function clearPasswordFieldError(field: 'newPassword' | 'confirmPassword') {
    setPasswordFieldErrors((current) => {
      if (!current[field]) return current;
      return { ...current, [field]: undefined };
    });
  }

  async function handlePasswordReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (passwordSaving || state.kind !== 'loaded') return;

    const validationErrors: PasswordFieldErrors = {};
    if (!newPassword) {
      validationErrors.newPassword = 'Informe a nova senha.';
    }
    if (!confirmPassword) {
      validationErrors.confirmPassword = 'Confirme a nova senha.';
    } else if (newPassword !== confirmPassword) {
      validationErrors.confirmPassword =
        'A confirmação de senha não confere com a nova senha.';
    }

    setPasswordError('');
    setPasswordSuccess('');
    setPasswordFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setPasswordSaving(true);
    try {
      await redefinirSenhaUsuario(section.role, userId, { newPassword });
      setPasswordSuccess('Senha redefinida com sucesso.');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFieldErrors({});
    } catch (error) {
      const normalized = errosCampoUsuario(
        error,
        'Não foi possível redefinir a senha. Tente novamente.',
      );
      setPasswordError(normalized.message);
      setPasswordFieldErrors(normalized.fieldErrors);
    } finally {
      setPasswordSaving(false);
    }
  }

  return (
    <>
      <Title
        eyebrow={section.label}
        description="Consulte os dados do usuário e gerencie o acesso."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href={section.href}>
                <ArrowLeft aria-hidden="true" />
                Voltar
              </Link>
            </Button>
            {state.kind === 'loaded' && (
              <Button asChild>
                <Link href={`${section.href}/${userId}/editar`}>
                  <Pencil aria-hidden="true" />
                  Editar
                </Link>
              </Button>
            )}
          </>
        }
      >
        {state.kind === 'loaded' ? state.user.name : 'Detalhes do usuário'}
      </Title>

      {actionError && <Feedback variant="error">{actionError}</Feedback>}
      {actionSuccess && <Feedback variant="success">{actionSuccess}</Feedback>}

      {state.kind !== 'loaded' ? (
        <UserLoadState
          kind={state.kind}
          message={state.kind === 'error' ? state.message : undefined}
          onRetry={retry}
          backHref={section.href}
          backLabel="Voltar para lista"
        />
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <CardTitle>Informações do usuário</CardTitle>
                <CardDescription>
                  Dados cadastrais e situação de acesso.
                </CardDescription>
              </div>
              <Badge variant={state.user.status ? 'default' : 'secondary'}>
                {state.user.status ? 'Ativo' : 'Inativo'}
              </Badge>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-6 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-muted-foreground">Nome</dt>
                  <dd className="mt-1 font-medium">{state.user.name}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">E-mail</dt>
                  <dd className="mt-1 font-medium break-words">
                    {state.user.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Perfil</dt>
                  <dd className="mt-1 font-medium">
                    {roleLabels[state.user.role] ?? state.user.role}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Status</dt>
                  <dd className="mt-1 font-medium">
                    {state.user.status ? 'Ativo' : 'Inativo'}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card className="max-w-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound aria-hidden="true" className="size-5" />
                Redefinir senha
              </CardTitle>
              <CardDescription>
                Defina uma nova senha administrativa para este usuário. A senha
                atual não é solicitada.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                className="space-y-5"
                onSubmit={handlePasswordReset}
                noValidate
                aria-busy={passwordSaving}
              >
                <fieldset disabled={passwordSaving} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label
                        htmlFor="newPassword"
                        className="text-sm font-medium"
                      >
                        Nova senha
                      </Label>
                      <Input
                        id="newPassword"
                        name="newPassword"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={newPassword}
                        {...newPasswordA11y.inputProps}
                        onChange={(event) => {
                          setNewPassword(event.target.value);
                          clearPasswordFieldError('newPassword');
                        }}
                      />
                      <FieldError
                        id={newPasswordA11y.errorId}
                        message={passwordFieldErrors.newPassword}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="confirmPassword"
                        className="text-sm font-medium"
                      >
                        Confirmar nova senha
                      </Label>
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={confirmPassword}
                        {...confirmPasswordA11y.inputProps}
                        onChange={(event) => {
                          setConfirmPassword(event.target.value);
                          clearPasswordFieldError('confirmPassword');
                        }}
                      />
                      <FieldError
                        id={confirmPasswordA11y.errorId}
                        message={passwordFieldErrors.confirmPassword}
                      />
                    </div>
                  </div>

                  {passwordError && <Feedback>{passwordError}</Feedback>}
                  {passwordSuccess && (
                    <Feedback variant="success">{passwordSuccess}</Feedback>
                  )}

                  <div className="flex justify-end border-t border-border pt-5">
                    <Button type="submit" pending={passwordSaving}>
                      {passwordSaving ? 'Salvando...' : 'Redefinir senha'}
                    </Button>
                  </div>
                </fieldset>
              </form>
            </CardContent>
          </Card>

          {state.user.status && (
            <Card>
              <CardHeader>
                <CardTitle>Acesso ao sistema</CardTitle>
                <CardDescription>
                  Inative o usuário para impedir novos acessos. Os registros
                  existentes serão preservados.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-2xl text-sm text-muted-foreground">
                  Esta ação desativa o acesso do usuário. Você pode reativá-lo
                  pela edição.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setActionError('');
                    setActionSuccess('');
                    setIsDeactivateDialogOpen(true);
                  }}
                >
                  <PowerOff aria-hidden="true" />
                  Inativar usuário
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <ConfirmDialog
        open={isDeactivateDialogOpen}
        title="Inativar usuário?"
        description="O usuário perderá o acesso ao sistema. Você pode reativá-lo pela edição."
        confirmLabel={isDeactivating ? 'Inativando...' : 'Inativar usuário'}
        pending={isDeactivating}
        onOpenChange={(open) => {
          if (!isDeactivating) setIsDeactivateDialogOpen(open);
        }}
        onConfirm={handleDeactivate}
      />
    </>
  );
}
