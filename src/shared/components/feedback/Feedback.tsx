import type { ReactNode } from 'react';
import { CircleAlert, LoaderCircle, RotateCcw } from 'lucide-react';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/utils';

export function Feedback({
  children,
  variant = 'error',
  className,
}: {
  children: ReactNode;
  variant?: 'error' | 'success';
  className?: string;
}) {
  return (
    <Alert
      role={variant === 'error' ? 'alert' : 'status'}
      variant={variant === 'error' ? 'destructive' : 'default'}
      className={cn(
        variant === 'success'
          ? 'border-primary/20 bg-secondary text-secondary-foreground'
          : 'border-destructive/20 bg-destructive/5',
        className,
      )}
    >
      <AlertDescription className="text-current">{children}</AlertDescription>
    </Alert>
  );
}

export function LoadingState({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        'space-y-3 rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground',
        className,
      )}
    >
      <p className="flex items-center gap-2">
        <LoaderCircle
          aria-hidden="true"
          className="size-4 shrink-0 motion-safe:animate-spin"
        />
        {children}
      </p>
      <Skeleton aria-hidden="true" className="h-3 w-2/3" />
      <Skeleton aria-hidden="true" className="h-3 w-1/3" />
    </div>
  );
}

export interface ErrorStateProps {
  message: ReactNode;
  title?: string;
  onRetry?: () => void;
  retryLabel?: string;
  retrying?: boolean;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  message,
  title,
  onRetry,
  retryLabel = 'Tentar novamente',
  retrying = false,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'space-y-4 rounded-xl border border-destructive/20 bg-card p-5',
        className,
      )}
    >
      <Feedback>
        {title ? (
          <div className="space-y-1">
            <p className="font-medium">{title}</p>
            <div>{message}</div>
          </div>
        ) : (
          message
        )}
      </Feedback>
      {(onRetry || action) && (
        <div className="flex flex-wrap items-center gap-2">
          {onRetry && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              pending={retrying}
              onClick={onRetry}
            >
              {!retrying && <RotateCcw aria-hidden="true" />}
              {retrying ? 'Tentando novamente...' : retryLabel}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}

export interface FieldErrorProps {
  id?: string;
  message?: string | null;
  children?: ReactNode;
  className?: string;
}

export function FieldError({
  id,
  message,
  children,
  className,
}: FieldErrorProps) {
  const content =
    message !== undefined ? message?.trim() || null : (children ?? null);

  if (
    content === null ||
    content === undefined ||
    content === false ||
    (typeof content === 'string' && content.trim().length === 0)
  ) {
    return null;
  }

  return (
    <p
      id={id}
      role="alert"
      className={cn(
        'flex items-start gap-1.5 text-xs font-medium text-destructive',
        className,
      )}
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      <span>{content}</span>
    </p>
  );
}

export function getFieldA11yProps(
  fieldId: string,
  error?: string | null,
  describedBy?: string,
): {
  errorId: string;
  inputProps: {
    'aria-invalid'?: true;
    'aria-describedby'?: string;
  };
} {
  const errorId = `${fieldId}-error`;
  const hasError = Boolean(error && error.trim().length > 0);
  const ariaDescribedBy = [describedBy, hasError ? errorId : undefined]
    .filter(Boolean)
    .join(' ');

  return {
    errorId,
    inputProps: {
      ...(hasError ? { 'aria-invalid': true as const } : {}),
      ...(ariaDescribedBy ? { 'aria-describedby': ariaDescribedBy } : {}),
    },
  };
}
