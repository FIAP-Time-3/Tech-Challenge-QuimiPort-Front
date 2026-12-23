'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { TipoDocumento } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import TransicaoStatusForm from '@/modules/cargaQuimica/components/TransicaoStatusForm';
import { useCargaQuimica } from '@/modules/cargaQuimica/hooks/useCargaQuimica';
import type {
  AlterarStatusCargaInput,
  DocumentoCarga,
} from '@/modules/cargaQuimica/models/cargaQuimica';
import {
  estilosStatusCarga,
  rotulosStatusCarga,
  rotulosTipoDocumento,
} from '@/modules/cargaQuimica/services/cargaQuimica.service';
import { alterarStatusCarga } from '@/modules/cargaQuimica/use-cases/alterarStatusCarga';
import { setCargaMessage } from '@/shared/navigation/navigationFlash.storage';
import {
  ErrorState,
  LoadingState,
} from '@/shared/components/feedback/Feedback';
import { statusStyles } from '@/shared/components/feedback/statusStyles';
import { Title } from '@/shared/components/layout/Title';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

const tiposDocumentoObrigatorios: TipoDocumento[] = ['FISPQ', 'NOTA_FISCAL'];

function obterResumoDocumento(
  documentos: DocumentoCarga[],
  tipo: TipoDocumento,
): {
  validado: boolean;
  label: string;
  badgeClassName: string;
} {
  const anexos = documentos.filter((doc) => doc.tipoDocumento === tipo);
  if (anexos.length === 0) {
    return {
      validado: false,
      label: 'Não enviado',
      badgeClassName: statusStyles.neutral,
    };
  }
  if (anexos.some((doc) => doc.validado)) {
    return {
      validado: true,
      label: 'Validado',
      badgeClassName: statusStyles.success,
    };
  }
  return {
    validado: false,
    label: 'Aguardando validação',
    badgeClassName: statusStyles.warning,
  };
}

export default function AtualizarStatusCargaPage({ id }: { id: string }) {
  return <AtualizarStatusCarga key={id} id={Number(id)} />;
}

function AtualizarStatusCarga({ id }: { id: number }) {
  const router = useRouter();
  const { state, retry } = useCargaQuimica(id);

  async function handleSubmit(input: AlterarStatusCargaInput) {
    const atualizada = await alterarStatusCarga(id, input);
    setCargaMessage(
      `Status da carga ${atualizada.codigo} atualizado para ${rotulosStatusCarga[atualizada.statusCarga]}.`,
    );
    router.push(`/cargas/${atualizada.id}`);
  }

  return (
    <>
      <Title
        eyebrow="Operações e rastreabilidade"
        description={
          state.kind === 'loaded'
            ? `Selecione a próxima transição permitida para a carga ${state.data.codigo}.`
            : 'Atualize o status operacional da carga química.'
        }
        actions={
          <Button asChild variant="outline">
            <Link
              href={
                state.kind === 'loaded' ? `/cargas/${state.data.id}` : '/cargas'
              }
            >
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Link>
          </Button>
        }
      >
        Atualizar status da carga
      </Title>

      {state.kind === 'loading' && (
        <LoadingState>Carregando dados da carga...</LoadingState>
      )}

      {state.kind === 'error' && (
        <ErrorState message={state.message} onRetry={retry} />
      )}

      {state.kind === 'notFound' && (
        <Card>
          <CardContent className="space-y-4 py-6">
            <p role="status" className="text-sm text-muted-foreground">
              Carga química não encontrada. Verifique o endereço ou retorne à
              lista.
            </p>
            <Button asChild variant="outline">
              <Link href="/cargas">Voltar para cargas</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {state.kind === 'loaded' && (
        <>
          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Resumo da carga</CardTitle>
              <Badge
                variant="outline"
                className={estilosStatusCarga[state.data.statusCarga]}
              >
                <span
                  className="size-1.5 rounded-full bg-current"
                  aria-hidden="true"
                />
                {rotulosStatusCarga[state.data.statusCarga]}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <dl className="grid gap-6 sm:grid-cols-3">
                <div>
                  <dt className="text-sm text-muted-foreground">Código</dt>
                  <dd className="mt-1 font-medium">{state.data.codigo}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Produto químico
                  </dt>
                  <dd className="mt-1">
                    <span className="block font-medium">
                      {state.data.produtoQuimico.nome}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      ONU {state.data.produtoQuimico.numeroONU} · Classe{' '}
                      {state.data.classeRiscoONU}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Destino</dt>
                  <dd className="mt-1 font-medium">{state.data.destino}</dd>
                </div>
              </dl>

              <div className="space-y-2 border-t border-border pt-4">
                <p className="text-sm font-medium">Documentação obrigatória</p>
                <div className="flex flex-wrap gap-3">
                  {tiposDocumentoObrigatorios.map((tipo) => {
                    const resumo = obterResumoDocumento(
                      state.data.documentos,
                      tipo,
                    );
                    return (
                      <div
                        key={tipo}
                        className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"
                      >
                        <span className="font-medium">
                          {rotulosTipoDocumento[tipo]}:
                        </span>
                        <Badge
                          variant="outline"
                          className={resumo.badgeClassName}
                        >
                          <span
                            className="size-1.5 rounded-full bg-current"
                            aria-hidden="true"
                          />
                          {resumo.label}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          <TransicaoStatusForm
            key={state.data.statusCarga}
            cargaId={state.data.id}
            statusAtual={state.data.statusCarga}
            onSubmit={handleSubmit}
          />
        </>
      )}
    </>
  );
}
