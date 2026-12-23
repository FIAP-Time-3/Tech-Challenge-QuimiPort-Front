'use client';

import { ArrowLeft, Pencil, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { useCurrentUser } from '@/modules/auth/hooks/useCurrentUser';
import CargaDocumentosCard from '@/modules/cargaQuimica/components/CargaDocumentosCard';
import CargaHistoricoCard from '@/modules/cargaQuimica/components/CargaHistoricoCard';
import { useCargaQuimica } from '@/modules/cargaQuimica/hooks/useCargaQuimica';
import type { CargaQuimica } from '@/modules/cargaQuimica/models/cargaQuimica';
import {
  estilosStatusCarga,
  formatarDataCarga,
  formatarDataHoraCarga,
  formatarQuantidadeCarga,
  rotulosStatusCarga,
} from '@/modules/cargaQuimica/services/cargaQuimica.service';
import { buscarCargaQuimica } from '@/modules/cargaQuimica/use-cases/buscarCargaQuimica';
import {
  ErrorState,
  Feedback,
  LoadingState,
} from '@/shared/components/feedback/Feedback';
import { statusStyles } from '@/shared/components/feedback/statusStyles';
import {
  clearCargaMessage,
  readCargaMessage,
} from '@/shared/navigation/navigationFlash.storage';
import { Title } from '@/shared/components/layout/Title';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

export default function DetalhesCargaQuimicaPage({ id }: { id: string }) {
  return <DetalhesCargaQuimica key={id} id={Number(id)} />;
}

function DetalhesCargaQuimica({ id }: { id: number }) {
  const { role } = useCurrentUser();
  const canManage =
    role === UserRole.ADMINISTRADOR || role === UserRole.OPERADOR;
  const { state, retry } = useCargaQuimica(id);
  const [updatedCarga, setUpdatedCarga] = useState<CargaQuimica | null>(null);
  const [flashMessage] = useState(() => readCargaMessage());

  useEffect(() => {
    clearCargaMessage();
  }, []);

  const carga = state.kind === 'loaded' ? (updatedCarga ?? state.data) : null;

  function handleRetry() {
    setUpdatedCarga(null);
    retry();
  }

  async function handleDocumentosUpdated() {
    const atualizada = await buscarCargaQuimica(id);
    if (atualizada) {
      setUpdatedCarga(atualizada);
    }
  }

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
            {carga && canManage && (
              <>
                <Button asChild variant="outline">
                  <Link href={`/cargas/${carga.id}/status`}>
                    <RefreshCw aria-hidden="true" />
                    Atualizar status
                  </Link>
                </Button>
                <Button asChild>
                  <Link href={`/cargas/${carga.id}/editar`}>
                    <Pencil aria-hidden="true" />
                    Editar carga
                  </Link>
                </Button>
              </>
            )}
          </>
        }
      >
        {carga ? `Carga ${carga.codigo}` : 'Detalhes da carga'}
      </Title>

      {flashMessage && <Feedback variant="success">{flashMessage}</Feedback>}

      {state.kind === 'loading' && (
        <LoadingState>Carregando dados da carga...</LoadingState>
      )}

      {state.kind === 'error' && (
        <ErrorState message={state.message} onRetry={handleRetry} />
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

      {carga && (
        <>
          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Informações da carga</CardTitle>
              <Badge
                variant="outline"
                className={estilosStatusCarga[carga.statusCarga]}
              >
                <span
                  className="size-1.5 rounded-full bg-current"
                  aria-hidden="true"
                />
                {rotulosStatusCarga[carga.statusCarga]}
              </Badge>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-sm text-muted-foreground">Código</dt>
                  <dd className="mt-1 font-medium">{carga.codigo}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Quantidade</dt>
                  <dd className="mt-1 font-medium">
                    {formatarQuantidadeCarga(
                      carga.quantidade,
                      carga.unidadeMedida,
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Origem</dt>
                  <dd className="mt-1 font-medium">{carga.origem}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Destino</dt>
                  <dd className="mt-1 font-medium">{carga.destino}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Responsável técnico
                  </dt>
                  {carga.responsavelTecnico ? (
                    <dd className="mt-1">
                      <span className="block font-medium">
                        {carga.responsavelTecnico.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {carga.responsavelTecnico.email}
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
                    {formatarDataCarga(carga.dataEntrada)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Cadastrada em
                  </dt>
                  <dd className="mt-1 text-sm">
                    {formatarDataHoraCarga(carga.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Última atualização
                  </dt>
                  <dd className="mt-1 text-sm">
                    {formatarDataHoraCarga(carga.updatedAt)}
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
                  carga.produtoQuimico.status
                    ? statusStyles.success
                    : statusStyles.neutral
                }
              >
                <span
                  className="size-1.5 rounded-full bg-current"
                  aria-hidden="true"
                />
                {carga.produtoQuimico.status ? 'Ativo' : 'Inativo'}
              </Badge>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-sm text-muted-foreground">Nome</dt>
                  <dd className="mt-1">
                    <Link
                      href={`/produtos/${carga.produtoQuimico.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {carga.produtoQuimico.nome}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Número ONU</dt>
                  <dd className="mt-1 font-medium">
                    {carga.produtoQuimico.numeroONU}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Classe de risco ONU
                  </dt>
                  <dd className="mt-1 font-medium">
                    Classe {carga.classeRiscoONU}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Status do produto
                  </dt>
                  <dd className="mt-1 text-sm">
                    {carga.produtoQuimico.status ? 'Ativo' : 'Inativo'}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <CargaDocumentosCard
            cargaId={carga.id}
            documentos={carga.documentos}
            canManage={canManage}
            onUpdated={handleDocumentosUpdated}
          />

          <CargaHistoricoCard cargaId={carga.id} />
        </>
      )}
    </>
  );
}
