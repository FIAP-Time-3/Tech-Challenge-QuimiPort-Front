'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Title } from '@/shared/components/layout/Title';
import { Button } from '@/shared/components/ui/button';
import ProdutoQuimicoForm from '@/modules/produtoQuimico/components/ProdutoQuimicoForm';
import { ProdutoQuimicoLoadState } from '@/modules/produtoQuimico/components/ProdutoQuimicoLoadState';
import { useProdutoQuimico } from '@/modules/produtoQuimico/hooks/useProdutoQuimico';
import { atualizarProdutoQuimico } from '@/modules/produtoQuimico/use-cases/atualizarProdutoQuimico';
import type { ProdutoQuimicoInput } from '@/modules/produtoQuimico/models/produtoQuimico';
import { setProductMessage } from '@/shared/navigation/navigationFlash.storage';

function EditarProdutoQuimicoPage({ id }: { id: string }) {
  return <EditarProdutoQuimico key={id} productId={Number(id)} />;
}

function EditarProdutoQuimico({ productId }: { productId: number }) {
  const router = useRouter();
  const { state, retry } = useProdutoQuimico(productId);
  async function handleSubmit(input: ProdutoQuimicoInput) {
    await atualizarProdutoQuimico(productId, input);
    setProductMessage('Produto atualizado com sucesso.');
    router.push('/produtos');
  }
  return (
    <>
      <Title
        eyebrow="Produtos químicos"
        description={
          state.kind === 'loaded'
            ? `Atualize as informações de ${state.product.nome}.`
            : 'Atualize as informações do produto.'
        }
        actions={
          <Button asChild variant="outline">
            <Link href="/produtos">
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Link>
          </Button>
        }
      >
        Editar produto
      </Title>
      {state.kind === 'loaded' ? (
        <ProdutoQuimicoForm
          title="Dados do produto"
          initialValue={{
            nome: state.product.nome,
            numeroONU: state.product.numeroONU,
            descricao: state.product.descricao,
            classeRisco: state.product.classeRisco,
            status: state.product.status,
          }}
          onSubmit={handleSubmit}
        />
      ) : (
        <ProdutoQuimicoLoadState
          kind={state.kind}
          message={state.kind === 'error' ? state.message : undefined}
          onRetry={retry}
        />
      )}
    </>
  );
}
export default EditarProdutoQuimicoPage;
