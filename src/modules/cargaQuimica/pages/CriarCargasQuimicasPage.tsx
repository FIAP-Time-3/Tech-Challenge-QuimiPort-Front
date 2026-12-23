import BackButton from '@/shared/components/layout/BackButton';
import { Title } from '@/shared/components/layout/Title';

const CriarCargasQuimicasPage = () => {
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-row justify-between items-center">
        <Title
          eyebrow="Cargas Químicas"
          description="Informe o produto, a quantidade, a rota e o responsável técnico."
        >
          Registrar carga
        </Title>
        <BackButton href="/cargas" />
      </div>
    </div>
  );
};

export default CriarCargasQuimicasPage;
