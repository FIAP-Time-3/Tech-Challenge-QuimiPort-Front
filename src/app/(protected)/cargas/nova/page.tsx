import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import ProtectedRoute from '@/modules/auth/components/ProtectedRoute';
import CriarCargasQuimicasPage from '@/modules/cargaQuimica/pages/CriarCargasQuimicasPage';

const cargaEditors = [UserRole.ADMINISTRADOR, UserRole.OPERADOR];

const NovaCargaPage = () => {
  return (
    <ProtectedRoute allowedRoles={cargaEditors}>
      <CriarCargasQuimicasPage />
    </ProtectedRoute>
  );
};

export default NovaCargaPage;
