import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import ProtectedRoute from '@/modules/auth/components/ProtectedRoute';
import UserDetailPage from '@/modules/administracao/pages/UserDetailPage';
import {
  administrationSectionsByRole,
  allowedRolesBySection,
} from '@/modules/administracao/sections';

const role = UserRole.ADMINISTRADOR;

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute allowedRoles={allowedRolesBySection[role]}>
      <UserDetailPage
        section={administrationSectionsByRole[role]}
        userId={Number(id)}
      />
    </ProtectedRoute>
  );
}
