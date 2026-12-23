import DetalhesCargaQuimicaPage from '@/modules/cargaQuimica/pages/DetalhesCargaQuimicaPage';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DetalhesCargaQuimicaPage id={id} />;
}
