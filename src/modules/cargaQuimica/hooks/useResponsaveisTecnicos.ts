'use client';

import { useEffect, useState } from 'react';
import type { ResponsavelTecnicoOpcao } from '@/modules/cargaQuimica/models/cargaQuimica';
import { listarResponsaveisTecnicos } from '@/modules/cargaQuimica/use-cases/listarResponsaveisTecnicos';
import { getApiErrorMessage } from '@/shared/lib/apiErrors';

type ResponsaveisState =
  | { kind: 'loading' }
  | { kind: 'loaded'; responsaveis: ResponsavelTecnicoOpcao[] }
  | { kind: 'error'; message: string };

// Carrega operadores e administradores ativos para o select de responsável técnico
export function useResponsaveisTecnicos() {
  const [state, setState] = useState<ResponsaveisState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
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
  }, [attempt]);

  function retry() {
    setState({ kind: 'loading' });
    setAttempt((value) => value + 1);
  }

  return { state, retry };
}
