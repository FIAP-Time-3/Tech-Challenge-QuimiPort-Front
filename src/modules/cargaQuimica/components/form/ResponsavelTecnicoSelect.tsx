'use client';

import { useCargaForm } from '@/modules/cargaQuimica/components/form/CargaFormContext';
import CargaFormField from '@/modules/cargaQuimica/components/form/CargaFormField';
import { useResponsaveisTecnicos } from '@/modules/cargaQuimica/hooks/useResponsaveisTecnicos';
import { rotulosPerfilResponsavel } from '@/modules/cargaQuimica/models/perfisResponsavel';
import {
  ErrorState,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { NativeSelect } from '@/shared/components/ui/native-select';

const ResponsavelTecnicoSelect = () => {
  const { formValues, errors, saving, setField, validateField } =
    useCargaForm();
  const { state: responsaveis, retry: retryResponsaveis } =
    useResponsaveisTecnicos();

  return (
    <CargaFormField name="responsavelTecnicoId" label="Responsável técnico">
      {responsaveis.kind === 'error' ? (
        // id + tabIndex: o foco do submit e o Label ainda encontram o campo
        <div id="responsavelTecnicoId" tabIndex={-1}>
          <ErrorState
            message={responsaveis.message}
            onRetry={retryResponsaveis}
          />
        </div>
      ) : (
        <NativeSelect
          id="responsavelTecnicoId"
          name="responsavelTecnicoId"
          value={formValues.responsavelTecnicoId}
          required
          onChange={(event) =>
            setField('responsavelTecnicoId', event.target.value)
          }
          onBlur={() => validateField('responsavelTecnicoId')}
          disabled={saving || responsaveis.kind === 'loading'}
          className="w-full!"
          {...getFieldA11yProps(
            'responsavelTecnicoId',
            errors.responsavelTecnicoId,
          ).inputProps}
        >
          <option value="" disabled>
            {responsaveis.kind === 'loading'
              ? 'Carregando responsáveis...'
              : 'Selecione um responsável'}
          </option>
          {responsaveis.kind === 'loaded' &&
            responsaveis.responsaveis.map((responsavel) => (
              <option key={responsavel.id} value={responsavel.id}>
                {responsavel.name} ({rotulosPerfilResponsavel[responsavel.role]}
                )
              </option>
            ))}
        </NativeSelect>
      )}
    </CargaFormField>
  );
};

export default ResponsavelTecnicoSelect;
