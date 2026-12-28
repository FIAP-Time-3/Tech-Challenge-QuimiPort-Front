'use client';

import { useEffect, useState } from 'react';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { useCurrentUser } from '@/modules/auth/hooks/useCurrentUser';
import type { ResponsavelTecnicoOpcao } from '@/modules/cargaQuimica/models/cargaQuimica';
import { listarResponsaveisTecnicos } from '@/modules/cargaQuimica/use-cases/listarResponsaveisTecnicos';
import { getApiErrorMessage } from '@/shared/lib/apiErrors';

type ResponsaveisState =
  | { kind: 'loading' }
  | { kind: 'loaded'; responsaveis: ResponsavelTecnicoOpcao[] }
  | { kind: 'error'; message: string };

// Carrega operadores e administradores ativos para o select de responsável técnico.
// O Operador não pode listar usuários na API: a única opção é ele mesmo.
export function useResponsaveisTecnicos() {
  const [state, setState] = useState<ResponsaveisState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const { id, name, role } = useCurrentUser();
  const isOperador = role === UserRole.OPERADOR;

  useEffect(() => {
    if (isOperador) return;

    let isEffectActive = true;

    listarResponsaveisTecnicos()
      .then((responsaveis) => {
        if (isEffectActive) setState({ kind: 'loaded', responsaveis });
      })
      .catch((error: unknown) => {
        if (isEffectActive)
          setState({
            kind: 'error',
            message: getApiErrorMessage(
              error,
              'Não foi possível carregar os responsáveis técnicos.',
            ),
          });
      });

    return () => {
      isEffectActive = false;
    };
  }, [attempt, isOperador]);

  function retry() {
    setState({ kind: 'loading' });
    setAttempt((value) => value + 1);
  }

  if (isOperador && id !== null) {
    const proprio: ResponsaveisState = {
      kind: 'loaded',
      responsaveis: [{ id, name, role: UserRole.OPERADOR }],
    };
    return { state: proprio, retry };
  }

  return { state, retry };
}
