'use client';

import { useEffect, useState } from 'react';
import type { ProdutoQuimico } from '@/modules/produtoQuimico/models/produtoQuimico';
import { listarProdutosQuimicos } from '@/modules/produtoQuimico/use-cases/listarProdutosQuimicos';
import { getApiErrorMessage } from '@/shared/lib/apiErrors';

type ProdutosAtivosState =
  | { kind: 'loading' }
  | { kind: 'loaded'; produtos: ProdutoQuimico[] }
  | { kind: 'error'; message: string };

// Carrega os produtos químicos ativos, usados no select do formulário de carga
export function useProdutosAtivos() {
  const [state, setState] = useState<ProdutosAtivosState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isEffectActive = true;

    listarProdutosQuimicos()
      .then((produtos) => {
        if (isEffectActive)
          setState({
            kind: 'loaded',
            produtos: produtos.filter((produto) => produto.status),
          });
      })
      .catch((error: unknown) => {
        if (isEffectActive)
          setState({
            kind: 'error',
            message: getApiErrorMessage(
              error,
              'Não foi possível carregar os produtos químicos.',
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
