import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import ProtectedRoute from '@/modules/auth/components/ProtectedRoute';
import EditarProdutoQuimicoPage from '@/modules/produtoQuimico/pages/EditarProdutoQuimicoPage';

const productEditors = [UserRole.ADMINISTRADOR, UserRole.OPERADOR];

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute allowedRoles={productEditors}>
      <EditarProdutoQuimicoPage id={id} />
    </ProtectedRoute>
  );
}
