'use client';

import { useLayoutEffect } from 'react';
import { applyStoredTheme, THEME_INIT_SCRIPT } from '@/shared/lib/theme';

/**
 * Aplica o tema salvo antes da primeira pintura, evitando o "flash" de tema
 * claro para quem escolheu o escuro. O script inline cobre o carregamento da
 * página; o `useLayoutEffect` reaplica o tema quando o React Strict Mode
 * remonta o `<html>` em desenvolvimento.
 */
export function ThemeScript() {
  useLayoutEffect(() => {
    applyStoredTheme();
  }, []);

  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
    />
  );
}
