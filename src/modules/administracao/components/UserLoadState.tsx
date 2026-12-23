'use client';

import Link from 'next/link';
import { Feedback, LoadingState } from '@/shared/components/feedback/Feedback';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent } from '@/shared/components/ui/card';

export function UserLoadState({
  kind,
  message,
  onRetry,
  backHref,
  backLabel,
}: {
  kind: 'loading' | 'not-found' | 'error';
  message?: string;
  onRetry: () => void;
  backHref: string;
  backLabel: string;
}) {
  return (
    <Card>
      <CardContent className="space-y-4 py-6">
        {kind === 'loading' ? (
          <LoadingState>Carregando usuário...</LoadingState>
        ) : kind === 'error' ? (
          <Feedback>{message}</Feedback>
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            Usuário não encontrado. Verifique o endereço ou retorne à lista.
          </p>
        )}
        {kind === 'error' && (
          <Button variant="outline" onClick={onRetry}>
            Tentar novamente
          </Button>
        )}
        {kind === 'not-found' && (
          <Button asChild variant="outline">
            <Link href={backHref}>{backLabel}</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
