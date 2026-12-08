import DetalhesProdutoQuimicoPage from '@/modules/produtoQuimico/pages/DetalhesProdutoQuimicoPage';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DetalhesProdutoQuimicoPage id={id} />;
}
