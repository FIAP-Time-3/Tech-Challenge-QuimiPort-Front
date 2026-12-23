'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import UserForm from '@/modules/administracao/components/UserForm';
import { UserLoadState } from '@/modules/administracao/components/UserLoadState';
import { useUser } from '@/modules/administracao/hooks/useUser';
import type {
  CreateUserInput,
  UpdateUserInput,
} from '@/modules/administracao/models/user';
import type { AdministrationSection } from '@/modules/administracao/sections';
import { atualizarUsuario } from '@/modules/administracao/use-cases/atualizarUsuario';
import { criarUsuario } from '@/modules/administracao/use-cases/criarUsuario';
import { Title } from '@/shared/components/layout/Title';
import { Button } from '@/shared/components/ui/button';

export default function UserFormPage({
  section,
  userId,
}: {
  section: AdministrationSection;
  userId?: string;
}) {
  if (userId) {
    return <EditUserForm key={userId} section={section} userId={userId} />;
  }
  return <CreateUserForm section={section} />;
}

function CreateUserForm({ section }: { section: AdministrationSection }) {
  const router = useRouter();

  async function handleSubmit(input: CreateUserInput) {
    const user = await criarUsuario(section.role, input);
    router.push(`${section.href}/${user.id}`);
  }

  return (
    <>
      <Title
        eyebrow={section.label}
        description="Informe os dados do usuário para liberar o acesso ao sistema."
        actions={
          <Button asChild variant="outline">
            <Link href={section.href}>
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Link>
          </Button>
        }
      >
        Cadastrar usuário
      </Title>
      <UserForm
        title="Dados do usuário"
        mode="create"
        cancelHref={section.href}
        onSubmit={handleSubmit}
      />
    </>
  );
}

function EditUserForm({
  section,
  userId,
}: {
  section: AdministrationSection;
  userId: string;
}) {
  const router = useRouter();
  const userIdNum = Number(userId);
  const { state, retry } = useUser(section.role, userIdNum);

  async function handleSubmit(input: UpdateUserInput) {
    await atualizarUsuario(section.role, userIdNum, input);
    router.push(`${section.href}/${userId}`);
  }

  return (
    <>
      <Title
        eyebrow={section.label}
        description={
          state.kind === 'loaded'
            ? `Atualize os dados de ${state.user.name}.`
            : 'Atualize os dados do usuário.'
        }
        actions={
          <Button asChild variant="outline">
            <Link href={section.href}>
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Link>
          </Button>
        }
      >
        Editar usuário
      </Title>
      {state.kind === 'loaded' ? (
        <UserForm
          title="Dados do usuário"
          mode="edit"
          cancelHref={`${section.href}/${userId}`}
          initialValue={{
            name: state.user.name,
            email: state.user.email,
            status: state.user.status,
          }}
          onSubmit={handleSubmit}
        />
      ) : (
        <UserLoadState
          kind={state.kind}
          message={state.kind === 'error' ? state.message : undefined}
          onRetry={retry}
          backHref={section.href}
          backLabel="Voltar para lista"
        />
      )}
    </>
  );
}
