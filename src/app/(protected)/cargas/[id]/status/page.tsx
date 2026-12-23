import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import ProtectedRoute from '@/modules/auth/components/ProtectedRoute';
import AtualizarStatusCargaPage from '@/modules/cargaQuimica/pages/AtualizarStatusCargaPage';

const cargaStatusEditors = [UserRole.ADMINISTRADOR, UserRole.OPERADOR];

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute allowedRoles={cargaStatusEditors}>
      <AtualizarStatusCargaPage id={id} />
    </ProtectedRoute>
  );
}
