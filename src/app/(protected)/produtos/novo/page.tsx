import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import ProtectedRoute from '@/modules/auth/components/ProtectedRoute';
import CriarProdutoQuimicoPage from '@/modules/produtoQuimico/pages/CriarProdutoQuimicoPage';

const productEditors = [UserRole.ADMINISTRADOR, UserRole.OPERADOR];

export default function Page() {
  return (
    <ProtectedRoute allowedRoles={productEditors}>
      <CriarProdutoQuimicoPage />
    </ProtectedRoute>
  );
}
