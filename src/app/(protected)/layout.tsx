import type { ReactNode } from 'react';
import ProtectedRoute from '@/modules/auth/components/ProtectedRoute';
import { AppLayout } from '@/shared/components/layout/AppLayout';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}
