import CargaMensagemFlash from '@/modules/cargaQuimica/components/CargaMensagemFlash';
import { Title } from '@/shared/components/layout/Title';
import { Card, CardContent } from '@/shared/components/ui/card';
import BackButton from '@/shared/components/layout/BackButton';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <>
      <Title
        eyebrow="Operações e rastreabilidade"
        description={`Visualização provisória da carga #${id}.`}
        actions={<BackButton href="/cargas" />}
      >
        Detalhes da carga
      </Title>

      <CargaMensagemFlash />

      <Card>
        <CardContent className="py-6 text-sm text-muted-foreground">
          Página provisória da carga #{id}. Os detalhes completos, documentos e
          histórico serão disponibilizados na task de detalhe da carga.
        </CardContent>
      </Card>
    </>
  );
}
