import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import ProtectedRoute from '@/modules/auth/components/ProtectedRoute';
import UserListPage from '@/modules/administracao/pages/UserListPage';
import {
  administrationSectionsByRole,
  allowedRolesBySection,
} from '@/modules/administracao/sections';

const role = UserRole.ADMINISTRADOR;

export default function Page() {
  return (
    <ProtectedRoute allowedRoles={allowedRolesBySection[role]}>
      <UserListPage section={administrationSectionsByRole[role]} />
    </ProtectedRoute>
  );
}
