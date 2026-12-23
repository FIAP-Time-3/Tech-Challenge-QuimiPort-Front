import CargaFormContent from '@/modules/cargaQuimica/components/form/CargaFormContent';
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
      <div className="w-full flex flex-col gap-1 bg-card p-4 rounded-md border">
        <h3 className="text-lg font-semibold text-foreground ">
          Dados da carga
        </h3>
        <p className="text-sm text-muted-foreground">
          O código da carga é gerado automaticamente no registro.
        </p>
        <CargaFormContent />
      </div>
    </div>
  );
};

export default CriarCargasQuimicasPage;
