'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import type {
  CreateUserInput,
  UpdateUserInput,
} from '@/modules/administracao/models/user';
import {
  errosCampoUsuario,
  type UserField,
} from '@/modules/administracao/services/user.errors';
import {
  Feedback,
  FieldError,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import type { FieldErrors } from '@/shared/lib/apiErrors';

type UserFormProps =
  | {
      title: string;
      mode: 'create';
      cancelHref: string;
      initialValue?: undefined;
      onSubmit: (input: CreateUserInput) => Promise<void>;
    }
  | {
      title: string;
      mode: 'edit';
      cancelHref: string;
      initialValue: UpdateUserInput;
      onSubmit: (input: UpdateUserInput) => Promise<void>;
    };

function UserForm(props: UserFormProps) {
  const { title, mode, cancelHref } = props;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<UserField>>({});

  const nameA11y = getFieldA11yProps('name', fieldErrors.name);
  const emailA11y = getFieldA11yProps('email', fieldErrors.email);
  const passwordA11y = getFieldA11yProps('password', fieldErrors.password);

  function clearFieldError(field: UserField) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      return { ...current, [field]: undefined };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const status = formData.get('status') === 'on';
    const password = String(formData.get('password') ?? '');

    const validationErrors: FieldErrors<UserField> = {};
    if (!name) validationErrors.name = 'Informe o nome do usuário.';
    if (!email) validationErrors.email = 'Informe o e-mail do usuário.';
    if (mode === 'create' && !password) {
      validationErrors.password = 'Informe a senha inicial do usuário.';
    }

    setError('');
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    try {
      if (mode === 'create') {
        await props.onSubmit({ name, email, password, status });
      } else {
        await props.onSubmit({ name, email, status });
      }
    } catch (submitError) {
      const normalized = errosCampoUsuario(
        submitError,
        mode === 'create'
          ? 'Não foi possível cadastrar o usuário. Tente novamente.'
          : 'Não foi possível salvar as alterações do usuário. Tente novamente.',
      );
      setFieldErrors(normalized.fieldErrors);
      setError(
        Object.keys(normalized.fieldErrors).length > 0
          ? ''
          : normalized.message,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-6"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={saving}
        >
          <fieldset disabled={saving} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Nome
                </Label>
                <Input
                  id="name"
                  name="name"
                  required
                  defaultValue={props.initialValue?.name}
                  placeholder="Ex.: Maria Silva"
                  {...nameA11y.inputProps}
                  onChange={() => clearFieldError('name')}
                />
                <FieldError id={nameA11y.errorId} message={fieldErrors.name} />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  E-mail
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  defaultValue={props.initialValue?.email}
                  placeholder="Ex.: maria@quimiport.com"
                  {...emailA11y.inputProps}
                  onChange={() => clearFieldError('email')}
                />
                <FieldError
                  id={emailA11y.errorId}
                  message={fieldErrors.email}
                />
              </div>

              {mode === 'create' && (
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Senha inicial
                  </Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                    autoComplete="new-password"
                    {...passwordA11y.inputProps}
                    onChange={() => clearFieldError('password')}
                  />
                  <FieldError
                    id={passwordA11y.errorId}
                    message={fieldErrors.password}
                  />
                </div>
              )}

              <div className="flex items-center gap-2 sm:col-span-2">
                <Checkbox
                  id="status"
                  name="status"
                  defaultChecked={props.initialValue?.status ?? true}
                  disabled={saving}
                />
                <Label htmlFor="status">Usuário ativo</Label>
              </div>
            </div>

            {error && <Feedback>{error}</Feedback>}

            <div className="flex justify-end gap-2 border-t border-border pt-5">
              <Button asChild variant="outline">
                <Link href={cancelHref}>Cancelar</Link>
              </Button>
              <Button type="submit" pending={saving}>
                {saving ? 'Salvando...' : 'Salvar usuário'}
              </Button>
            </div>
          </fieldset>
        </form>
      </CardContent>
    </Card>
  );
}

export default UserForm;
