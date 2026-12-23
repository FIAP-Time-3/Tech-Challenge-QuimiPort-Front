'use client';

import { ArrowRight, CircleOff } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useState, type FormEvent } from 'react';
import type { StatusCarga } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import type { AlterarStatusCargaInput } from '@/modules/cargaQuimica/models/cargaQuimica';
import { mensagemErroCargaQuimica } from '@/modules/cargaQuimica/services/cargaQuimica.errors';
import {
  estilosStatusCarga,
  rotulosStatusCarga,
} from '@/modules/cargaQuimica/services/cargaQuimica.service';
import { buscarTransicoesCarga } from '@/modules/cargaQuimica/use-cases/buscarTransicoesCarga';
import {
  ErrorState,
  Feedback,
  FieldError,
  getFieldA11yProps,
  LoadingState,
} from '@/shared/components/feedback/Feedback';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { cn } from '@/shared/lib/utils';

type TransicoesState =
  | { kind: 'loading' }
  | { kind: 'loaded'; transicoes: StatusCarga[] }
  | { kind: 'error'; message: string };

const descricoesTransicao: Record<StatusCarga, string> = {
  CADASTRADA: 'Retornar carga ao estado inicial de cadastro.',
  EM_PREPARACAO: 'Iniciar a preparação operacional da carga.',
  EM_INSPECAO: 'Encaminhar a carga para inspeção documental e técnica.',
  BLOQUEADA: 'Bloquear a carga até regularização (motivo obrigatório).',
  LIBERADA:
    'Liberar a carga para movimentação (requer FISPQ e Nota Fiscal validadas).',
  EM_MOVIMENTACAO: 'Iniciar a movimentação da carga no terminal.',
  FINALIZADA: 'Concluir a operação da carga (estado terminal).',
  CANCELADA:
    'Cancelar definitivamente a operação da carga (motivo obrigatório).',
};

function exigeMotivo(status: StatusCarga | null): boolean {
  return status === 'BLOQUEADA' || status === 'CANCELADA';
}

export interface TransicaoStatusFormProps {
  cargaId: number;
  statusAtual: StatusCarga;
  onSubmit: (input: AlterarStatusCargaInput) => Promise<void>;
}

function TransicaoStatusForm({
  cargaId,
  statusAtual,
  onSubmit,
}: TransicaoStatusFormProps) {
  const motivoId = useId();
  const motivoHintId = `${motivoId}-hint`;

  const [state, setState] = useState<TransicoesState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState<StatusCarga | null>(
    null,
  );
  const [motivo, setMotivo] = useState('');
  const [motivoError, setMotivoError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const motivoObrigatorio = exigeMotivo(selectedStatus);
  const mostrarCampoMotivo =
    selectedStatus !== null && selectedStatus !== 'LIBERADA';

  const { errorId: motivoErrorId, inputProps: motivoA11yProps } =
    getFieldA11yProps(motivoId, motivoError, motivoHintId);

  useEffect(() => {
    let isEffectActive = true;

    buscarTransicoesCarga(statusAtual)
      .then((transicoes) => {
        if (isEffectActive) {
          setState({ kind: 'loaded', transicoes });
        }
      })
      .catch((error: unknown) => {
        if (isEffectActive) {
          setState({
            kind: 'error',
            message: mensagemErroCargaQuimica(
              error,
              'Não foi possível consultar as transições permitidas para esta carga.',
            ),
          });
        }
      });

    return () => {
      isEffectActive = false;
    };
  }, [statusAtual, attempt]);

  function handleRetry() {
    setState({ kind: 'loading' });
    setAttempt((value) => value + 1);
  }

  function handleSelectStatus(destino: StatusCarga) {
    if (saving) return;
    setSelectedStatus(destino);
    setMotivoError('');
    setSubmitError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSubmitError('');
    setMotivoError('');

    if (!selectedStatus) {
      setSubmitError('Selecione o novo status da carga para continuar.');
      return;
    }

    const trimmedMotivo = motivo.trim();
    if (exigeMotivo(selectedStatus) && !trimmedMotivo) {
      setMotivoError(
        `Informe o motivo para alterar a carga para ${rotulosStatusCarga[selectedStatus]}.`,
      );
      return;
    }

    const payload: AlterarStatusCargaInput =
      selectedStatus === 'LIBERADA'
        ? { statusCarga: selectedStatus }
        : {
            statusCarga: selectedStatus,
            ...(trimmedMotivo ? { motivo: trimmedMotivo } : {}),
          };

    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (error: unknown) {
      setSubmitError(
        mensagemErroCargaQuimica(
          error,
          'Não foi possível atualizar o status da carga. Tente novamente.',
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transição de status</CardTitle>
        <CardDescription>
          Apenas as ações permitidas a partir de{' '}
          <strong>{rotulosStatusCarga[statusAtual]}</strong> são exibidas
          abaixo.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {state.kind === 'loading' && (
          <LoadingState>Consultando transições permitidas...</LoadingState>
        )}

        {state.kind === 'error' && (
          <ErrorState message={state.message} onRetry={handleRetry} />
        )}

        {state.kind === 'loaded' && state.transicoes.length === 0 && (
          <div
            role="status"
            className="flex flex-col items-start gap-4 rounded-lg border border-border bg-muted/30 p-5"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
              >
                <CircleOff className="size-4" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-medium">Estado terminal atingido</p>
                <p className="text-sm text-muted-foreground">
                  Esta carga está com status{' '}
                  <strong>{rotulosStatusCarga[statusAtual]}</strong> e não
                  permite novas transições de status.
                </p>
              </div>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href={`/cargas/${cargaId}`}>
                Voltar para os detalhes da carga
              </Link>
            </Button>
          </div>
        )}

        {state.kind === 'loaded' && state.transicoes.length > 0 && (
          <form
            onSubmit={handleSubmit}
            aria-busy={saving}
            noValidate
            className="space-y-5"
          >
            <fieldset disabled={saving} className="space-y-5">
              <div
                role="radiogroup"
                aria-label="Selecione o novo status da carga"
                className="grid gap-3 sm:grid-cols-2"
              >
                {state.transicoes.map((destino) => {
                  const isSelected = selectedStatus === destino;
                  return (
                    <button
                      key={destino}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectStatus(destino)}
                      className={cn(
                        'flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50',
                        isSelected
                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                          : 'border-border bg-card hover:bg-muted/40',
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {rotulosStatusCarga[statusAtual]}
                        </span>
                        <ArrowRight
                          className="size-3.5 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Badge
                          variant="outline"
                          className={estilosStatusCarga[destino]}
                        >
                          <span
                            className="size-1.5 rounded-full bg-current"
                            aria-hidden="true"
                          />
                          {rotulosStatusCarga[destino]}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {descricoesTransicao[destino]}
                      </p>
                    </button>
                  );
                })}
              </div>

              {selectedStatus === 'LIBERADA' && (
                <p
                  role="status"
                  className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground"
                >
                  A liberação exige que a <strong>FISPQ</strong> e a{' '}
                  <strong>Nota Fiscal</strong> estejam enviadas e validadas no
                  sistema.
                </p>
              )}

              {mostrarCampoMotivo && (
                <div className="space-y-2">
                  <Label htmlFor={motivoId}>
                    {motivoObrigatorio
                      ? 'Motivo (obrigatório)'
                      : 'Motivo / observação (opcional)'}
                  </Label>
                  <Textarea
                    id={motivoId}
                    name="motivo"
                    rows={3}
                    value={motivo}
                    required={motivoObrigatorio}
                    onChange={(event) => {
                      setMotivo(event.target.value);
                      if (motivoError) setMotivoError('');
                    }}
                    placeholder={
                      motivoObrigatorio
                        ? 'Descreva o motivo desta ação...'
                        : 'Adicione uma observação para registrar no histórico (opcional)...'
                    }
                    className="resize-y bg-background"
                    {...motivoA11yProps}
                  />
                  <p
                    id={motivoHintId}
                    className="text-xs text-muted-foreground"
                  >
                    {motivoObrigatorio
                      ? 'Este texto será registrado obrigatoriamente no histórico da carga.'
                      : 'Se preenchido, o texto será registrado no histórico de movimentações.'}
                  </p>
                  <FieldError id={motivoErrorId} message={motivoError} />
                </div>
              )}

              {submitError && <Feedback>{submitError}</Feedback>}

              <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
                <Button asChild variant="outline">
                  <Link href={`/cargas/${cargaId}`}>Cancelar</Link>
                </Button>
                <Button
                  type="submit"
                  pending={saving}
                  disabled={!selectedStatus}
                >
                  {saving ? 'Atualizando...' : 'Confirmar transição'}
                </Button>
              </div>
            </fieldset>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default TransicaoStatusForm;
