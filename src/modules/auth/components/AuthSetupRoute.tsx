'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { loginApiRoutes } from '@/infrastructure/backend/routes/login.routes';
import { Feedback, LoadingState } from '@/shared/components/feedback/Feedback';
import { Button } from '@/shared/components/ui/button';
import { clearExplicitLogout } from '@/shared/navigation/navigationFlash.storage';
import AuthLayout from '@/modules/auth/components/AuthLayout';

export default function AuthSetupRoute({
  firstAccess = false,
  children,
}: {
  firstAccess?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const [setup, setSetup] = useState<
    'loading' | 'required' | 'ready' | 'error'
  >('loading');
  const [setupAttempt, setSetupAttempt] = useState(0);

  useEffect(() => {
    clearExplicitLogout();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loginApiRoutes
      .getSetup(controller.signal)
      .then(({ data }) => {
        if (!controller.signal.aborted)
          setSetup(data.requiresSetup ? 'required' : 'ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setSetup('error');
      });
    return () => controller.abort();
  }, [setupAttempt]);

  const shouldRedirectToFirstAccess = setup === 'required' && !firstAccess;
  const shouldRedirectToLogin = setup === 'ready' && firstAccess;

  useEffect(() => {
    if (shouldRedirectToFirstAccess) {
      router.replace('/first-access');
    } else if (shouldRedirectToLogin) {
      router.replace('/login');
    }
  }, [router, shouldRedirectToFirstAccess, shouldRedirectToLogin]);

  if (
    (setup === 'required' && firstAccess) ||
    (setup === 'ready' && !firstAccess)
  ) {
    return children;
  }

  return (
    <AuthLayout
      title={firstAccess ? 'Crie o primeiro administrador' : 'Acesse sua conta'}
    >
      {setup === 'error' ? (
        <div className="space-y-4">
          <Feedback>
            Não foi possível verificar a configuração do sistema.
          </Feedback>
          <Button
            onClick={() => {
              setSetup('loading');
              setSetupAttempt((attempt) => attempt + 1);
            }}
          >
            Tentar novamente
          </Button>
        </div>
      ) : (
        <LoadingState>Verificando configuração inicial...</LoadingState>
      )}
    </AuthLayout>
  );
}
