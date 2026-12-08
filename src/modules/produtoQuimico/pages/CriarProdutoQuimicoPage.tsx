'use client';

import { Title } from '@/shared/components/layout/Title';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ProdutoQuimicoForm from '@/modules/produtoQuimico/components/ProdutoQuimicoForm';
import { criarProdutoQuimico } from '@/modules/produtoQuimico/use-cases/criarProdutoQuimico';
import type { ProdutoQuimicoInput } from '@/modules/produtoQuimico/models/produtoQuimico';
import { setProductMessage } from '@/shared/navigation/navigationFlash.storage';

function CriarProdutoQuimicoPage() {
  const router = useRouter();

  async function handleSubmit(input: ProdutoQuimicoInput) {
    await criarProdutoQuimico(input);
    setProductMessage('Produto cadastrado com sucesso.');
    router.push('/produtos');
  }

  return (
    <>
      <Title
        eyebrow="Produtos químicos"
        actions={
          <Button asChild variant="outline">
            <Link href="/produtos">
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Link>
          </Button>
        }
        description="Informe os dados do produto e sua classe de risco."
      >
        Cadastrar produto
      </Title>
      <ProdutoQuimicoForm title="Dados do produto" onSubmit={handleSubmit} />
    </>
  );
}

export default CriarProdutoQuimicoPage;
