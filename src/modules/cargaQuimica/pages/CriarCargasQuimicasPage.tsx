import { Title } from '@/shared/components/layout/Title';

const CriarCargasQuimicasPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-row justify-between items-center">
        <Title
          eyebrow="Cargas Químicas"
          description="Informe o produto, a quantidade, a rota e o responsável técnico."
        >
          Registrar carga
        </Title>
      </div>
    </div>
  );
};

export default CriarCargasQuimicasPage;
