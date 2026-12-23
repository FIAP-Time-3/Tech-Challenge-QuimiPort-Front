'use client';

import { ArrowLeft, Pencil, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import type { TipoDocumento } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { useCurrentUser } from '@/modules/auth/hooks/useCurrentUser';
import CargaHistoricoCard from '@/modules/cargaQuimica/components/CargaHistoricoCard';
import { useCargaQuimica } from '@/modules/cargaQuimica/hooks/useCargaQuimica';
import type { DocumentoCarga } from '@/modules/cargaQuimica/models/cargaQuimica';
import {
  estilosStatusCarga,
  formatarDataCarga,
  formatarDataHoraCarga,
  formatarQuantidadeCarga,
  rotulosStatusCarga,
  rotulosTipoDocumento,
} from '@/modules/cargaQuimica/services/cargaQuimica.service';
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
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

const tiposDocumentoObrigatorios: TipoDocumento[] = ['FISPQ', 'NOTA_FISCAL'];

function obterSituacaoDocumento(
  documentos: DocumentoCarga[],
  tipo: TipoDocumento,
): {
  label: string;
  badgeClassName: string;
  detail: string;
} {
  const anexos = documentos
    .filter((doc) => doc.tipoDocumento === tipo)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  if (anexos.length === 0) {
    return {
      label: 'Pendente',
      badgeClassName: statusStyles.neutral,
      detail: 'Nenhum arquivo anexado.',
    };
  }

  const validado = anexos.find((doc) => doc.validado);
  if (validado) {
    return {
      label: 'Validado',
      badgeClassName: statusStyles.success,
      detail: `Anexado em ${formatarDataHoraCarga(validado.createdAt)}`,
    };
  }

  return {
    label: 'Aguardando validação',
    badgeClassName: statusStyles.warning,
    detail: `Anexado em ${formatarDataHoraCarga(anexos[0].createdAt)}`,
  };
}

function ResumoDocumentacaoCard({
  documentos,
}: {
  documentos: DocumentoCarga[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Documentação obrigatória</CardTitle>
        <CardDescription>
          A FISPQ e a Nota Fiscal validadas são obrigatórias para a liberação da
          carga.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {tiposDocumentoObrigatorios.map((tipo) => {
            const situacao = obterSituacaoDocumento(documentos, tipo);
            return (
              <div
                key={tipo}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4"
              >
                <div>
                  <p className="text-sm font-medium">
                    {rotulosTipoDocumento[tipo]}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {situacao.detail}
                  </p>
                </div>
                <Badge variant="outline" className={situacao.badgeClassName}>
                  <span
                    className="size-1.5 rounded-full bg-current"
                    aria-hidden="true"
                  />
                  {situacao.label}
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DetalhesCargaQuimicaPage({ id }: { id: string }) {
  return <DetalhesCargaQuimica key={id} id={Number(id)} />;
}

function DetalhesCargaQuimica({ id }: { id: number }) {
  const { role } = useCurrentUser();
  const canManage =
    role === UserRole.ADMINISTRADOR || role === UserRole.OPERADOR;
  const { state, retry } = useCargaQuimica(id);

  return (
    <>
      <Title
        eyebrow="Operações e rastreabilidade"
        description="Consulte os dados completos, a documentação e o histórico da carga."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/cargas">
                <ArrowLeft aria-hidden="true" />
                Voltar
              </Link>
            </Button>
            {state.kind === 'loaded' && canManage && (
              <>
                <Button asChild variant="outline">
                  <Link href={`/cargas/${state.data.id}/status`}>
                    <RefreshCw aria-hidden="true" />
                    Atualizar status
                  </Link>
                </Button>
                <Button asChild>
                  <Link href={`/cargas/${state.data.id}/editar`}>
                    <Pencil aria-hidden="true" />
                    Editar carga
                  </Link>
                </Button>
              </>
            )}
          </>
        }
      >
        {state.kind === 'loaded'
          ? `Carga ${state.data.codigo}`
          : 'Detalhes da carga'}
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
              <CardTitle>Informações da carga</CardTitle>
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
            <CardContent>
              <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-sm text-muted-foreground">Código</dt>
                  <dd className="mt-1 font-medium">{state.data.codigo}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Quantidade</dt>
                  <dd className="mt-1 font-medium">
                    {formatarQuantidadeCarga(
                      state.data.quantidade,
                      state.data.unidadeMedida,
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Origem</dt>
                  <dd className="mt-1 font-medium">{state.data.origem}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Destino</dt>
                  <dd className="mt-1 font-medium">{state.data.destino}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Responsável técnico
                  </dt>
                  {state.data.responsavelTecnico ? (
                    <dd className="mt-1">
                      <span className="block font-medium">
                        {state.data.responsavelTecnico.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {state.data.responsavelTecnico.email}
                      </span>
                    </dd>
                  ) : (
                    <dd className="mt-1 text-sm text-muted-foreground">
                      Não atribuído
                    </dd>
                  )}
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Data de entrada
                  </dt>
                  <dd className="mt-1 text-sm">
                    {formatarDataCarga(state.data.dataEntrada)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Cadastrada em
                  </dt>
                  <dd className="mt-1 text-sm">
                    {formatarDataHoraCarga(state.data.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Última atualização
                  </dt>
                  <dd className="mt-1 text-sm">
                    {formatarDataHoraCarga(state.data.updatedAt)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Produto químico associado</CardTitle>
              <Badge
                variant="outline"
                className={
                  state.data.produtoQuimico.status
                    ? statusStyles.success
                    : statusStyles.neutral
                }
              >
                <span
                  className="size-1.5 rounded-full bg-current"
                  aria-hidden="true"
                />
                {state.data.produtoQuimico.status ? 'Ativo' : 'Inativo'}
              </Badge>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-sm text-muted-foreground">Nome</dt>
                  <dd className="mt-1">
                    <Link
                      href={`/produtos/${state.data.produtoQuimico.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {state.data.produtoQuimico.nome}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Número ONU</dt>
                  <dd className="mt-1 font-medium">
                    {state.data.produtoQuimico.numeroONU}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Classe de risco ONU
                  </dt>
                  <dd className="mt-1 font-medium">
                    Classe {state.data.classeRiscoONU}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Status do produto
                  </dt>
                  <dd className="mt-1 text-sm">
                    {state.data.produtoQuimico.status ? 'Ativo' : 'Inativo'}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Ponto de encaixe para substituir por <CargaDocumentosCard /> da task #8 */}
          <ResumoDocumentacaoCard documentos={state.data.documentos} />

          <CargaHistoricoCard cargaId={state.data.id} />
        </>
      )}
    </>
  );
}
