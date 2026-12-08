'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import AccessDeniedPage from '@/infrastructure/defaultPages/AccessDeniedPage';
import { AppLayout } from '@/shared/components/layout/AppLayout';
import type { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { LoadingState } from '@/shared/components/feedback/Feedback';
import { useCurrentUser } from '@/modules/auth/hooks/useCurrentUser';
import { validateSession } from '@/modules/auth/use-cases/validateSession';
import {
  isExplicitLogout,
  setLoginFlash,
} from '@/shared/navigation/navigationFlash.storage';

const ValidatedSessionContext = createContext(false);

interface ProtectedRouteProps {
  allowedRoles?: readonly UserRole[];
  children: ReactNode;
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const hasValidatedSession = useContext(ValidatedSessionContext);
  const { role } = useCurrentUser();
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    if (hasValidatedSession) return;

    let isMounted = true;

    void validateSession().then((isValid) => {
      if (isMounted) {
        setIsAuthenticated(isValid);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [hasValidatedSession]);

  const sessionStatus = hasValidatedSession ? true : isAuthenticated;
  const shouldRedirectToLogin =
    sessionStatus !== null && (!sessionStatus || !role);

  useEffect(() => {
    if (!shouldRedirectToLogin) return;

    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    const isHome = pathname === '/' && !hash;
    if (!isHome && !isExplicitLogout()) {
      setLoginFlash({ accessDenied: true });
    }
    router.replace('/login');
  }, [pathname, router, shouldRedirectToLogin]);

  if (sessionStatus === null || shouldRedirectToLogin) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
        <LoadingState>Verificando acesso...</LoadingState>
      </main>
    );
  }

  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    return hasValidatedSession ? (
      <AccessDeniedPage />
    ) : (
      <AppLayout>
        <AccessDeniedPage />
      </AppLayout>
    );
  }

  return (
    <ValidatedSessionContext.Provider value={true}>
      {children}
    </ValidatedSessionContext.Provider>
  );
}

export default ProtectedRoute;
