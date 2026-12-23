'use client';

import { UnidadeMedida } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import { useCargaForm } from '@/modules/cargaQuimica/components/form/CargaFormContext';
import CargaFormField from '@/modules/cargaQuimica/components/form/CargaFormField';
import { getFieldA11yProps } from '@/shared/components/feedback/Feedback';
import { NativeSelect } from '@/shared/components/ui/native-select';

const UnidadeMedidaSelect = () => {
  const { formValues, errors, saving, setField, validateField } =
    useCargaForm();

  const unidadeMedidaOptions = Object.values(UnidadeMedida).map((unidade) => (
    <option key={unidade} value={unidade}>
      {unidade}
    </option>
  ));
  return (
    <CargaFormField name="unidadeMedida" label="Unidade de medida">
      <NativeSelect
        id="unidadeMedida"
        name="unidadeMedida"
        value={formValues.unidadeMedida}
        required
        onChange={(event) => setField('unidadeMedida', event.target.value)}
        onBlur={() => validateField('unidadeMedida')}
        disabled={saving}
        {...getFieldA11yProps('unidadeMedida', errors.unidadeMedida).inputProps}
        className="w-full!"
      >
        <option value="" disabled>
          Selecione uma unidade de medida
        </option>
        {unidadeMedidaOptions}
      </NativeSelect>
    </CargaFormField>
  );
};

export default UnidadeMedidaSelect;
