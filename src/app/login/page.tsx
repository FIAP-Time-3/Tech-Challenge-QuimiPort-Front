import AuthSetupRoute from '@/modules/auth/components/AuthSetupRoute';
import LoginPage from '@/modules/auth/pages/LoginPage';

export default function Page() {
  return (
    <AuthSetupRoute>
      <LoginPage />
    </AuthSetupRoute>
  );
}
