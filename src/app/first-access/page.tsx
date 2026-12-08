import AuthSetupRoute from '@/modules/auth/components/AuthSetupRoute';
import FirstAccessPage from '@/modules/auth/pages/FirstAccessPage';

export default function Page() {
  return (
    <AuthSetupRoute firstAccess>
      <FirstAccessPage />
    </AuthSetupRoute>
  );
}
