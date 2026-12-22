import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Title } from '@/shared/components/layout/Title';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent } from '@/shared/components/ui/card';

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
        actions={
          <Button asChild variant="outline">
            <Link href="/cargas">
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Link>
          </Button>
        }
      >
        Detalhes da carga
      </Title>

      <Card>
        <CardContent className="py-6 text-sm text-muted-foreground">
          Página provisória da carga #{id}. Os detalhes completos, documentos e
          histórico serão disponibilizados na task de detalhe da carga.
        </CardContent>
      </Card>
    </>
  );
}
