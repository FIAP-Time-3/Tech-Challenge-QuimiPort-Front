'use client';
import CargaQuimicaForm from '@/modules/cargaQuimica/components/form/CargaQuimicaForm';
import { CargaFormProvider } from '@/modules/cargaQuimica/components/form/CargaFormContext';
import { CargaQuimicaInput } from '@/modules/cargaQuimica/models/cargaQuimica';
import { criarCargaQuimica } from '@/modules/cargaQuimica/services/cargaQuimica.service';
import { setCargaMessage } from '@/shared/navigation/navigationFlash.storage';
import { useRouter } from 'next/navigation';

const CargaFormContent = () => {
  const router = useRouter();

  async function handleSubmit(input: CargaQuimicaInput) {
    const carga = await criarCargaQuimica(input);
    setCargaMessage(
      `Carga ${carga.codigo} registrada com sucesso. Próximo passo: anexe a FISPQ e a Nota Fiscal na página da carga.`,
    );
    router.push(`/cargas/${carga.id}`);
  }

  return (
    <CargaFormProvider onSubmit={handleSubmit}>
      <CargaQuimicaForm />
    </CargaFormProvider>
  );
};

export default CargaFormContent;
