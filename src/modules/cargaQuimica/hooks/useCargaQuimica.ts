'use client';

import { useEffect, useState } from 'react';
import { CargaQuimica } from '@/modules/cargaQuimica/models/cargaQuimica';
import { mensagemErroCargaQuimica } from '@/modules/cargaQuimica/services/cargaQuimica.errors';
import { buscarCargaQuimica } from '@/modules/cargaQuimica/services/cargaQuimica.service';

export type CargaQuimicaState =
  | { kind: 'loading' }
  | { kind: 'loaded'; data: CargaQuimica }
  | { kind: 'notFound' }
  | { kind: 'error'; message: string };

export function useCargaQuimica(id: number): {
  state: CargaQuimicaState;
  retry: () => void;
} {
  const [state, setState] = useState<CargaQuimicaState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const validId = Number.isSafeInteger(id) && id > 0;

  useEffect(() => {
    if (!validId) return;
    let isEffectActive = true;

    buscarCargaQuimica(id)
      .then((carga) => {
        if (isEffectActive) {
          setState(
            carga ? { kind: 'loaded', data: carga } : { kind: 'notFound' },
          );
        }
      })
      .catch((error) => {
        if (isEffectActive) {
          setState({
            kind: 'error',
            message: mensagemErroCargaQuimica(
              error,
              'Não foi possível carregar a carga química.',
            ),
          });
        }
      });

    return () => {
      isEffectActive = false;
    };
  }, [id, validId, attempt]);

  function retry() {
    setState({ kind: 'loading' });
    setAttempt((prev) => prev + 1);
  }

  return {
    state: validId ? state : { kind: 'notFound' },
    retry,
  };
}
