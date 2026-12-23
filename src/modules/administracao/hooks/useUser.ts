'use client';

import { useEffect, useState } from 'react';
import type { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import type { AdministrationUser } from '@/modules/administracao/models/user';
import { mensagemErroUsuario } from '@/modules/administracao/services/user.errors';
import { buscarUsuario } from '@/modules/administracao/use-cases/buscarUsuario';

type UserState =
  | { kind: 'loading' }
  | { kind: 'loaded'; user: AdministrationUser }
  | { kind: 'not-found' }
  | { kind: 'error'; message: string };

export function useUser(role: UserRole, id: number) {
  const [state, setState] = useState<UserState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const validId = Number.isSafeInteger(id) && id > 0;

  useEffect(() => {
    if (!validId) return;
    let isEffectActive = true;
    buscarUsuario(role, id)
      .then((user) => {
        if (isEffectActive) {
          setState(user ? { kind: 'loaded', user } : { kind: 'not-found' });
        }
      })
      .catch((error: unknown) => {
        if (isEffectActive) {
          setState({
            kind: 'error',
            message: mensagemErroUsuario(
              error,
              'Não foi possível carregar o usuário.',
            ),
          });
        }
      });
    return () => {
      isEffectActive = false;
    };
  }, [role, id, validId, attempt]);

  function retry() {
    setState({ kind: 'loading' });
    setAttempt((value) => value + 1);
  }

  return {
    state: validId ? state : ({ kind: 'not-found' } as UserState),
    retry,
  };
}
