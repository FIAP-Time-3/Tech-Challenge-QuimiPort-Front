'use client';

import type { FormEvent } from 'react';
import CargaFormField from '@/modules/cargaQuimica/components/form/CargaFormField';
import { useCargaForm } from '@/modules/cargaQuimica/components/form/CargaFormContext';
import {
  Feedback,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { Input } from '@/shared/components/ui/input';
import ProdutoQuimicoSelect from '@/modules/cargaQuimica/components/form/ProdutoQuimicoSelect';
import ResponsavelTecnicoSelect from '@/modules/cargaQuimica/components/form/ResponsavelTecnicoSelect';
import UnidadeMedidaSelect from '@/modules/cargaQuimica/components/form/UnidadeMedidaSelect';
import { Button } from '@/shared/components/ui/button';

// Fica dentro do CargaFormProvider, por isso pode usar useCargaForm()
const CargaQuimicaForm = () => {
  const {
    formValues,
    errors,
    saving,
    submitError,
    setField,
    validateField,
    submit,
  } = useCargaForm();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      <ProdutoQuimicoSelect />

      <CargaFormField name="quantidade" label="Quantidade">
        <Input
          id="quantidade"
          name="quantidade"
          type="text"
          inputMode="numeric"
          placeholder="Ex.: 500"
          required
          value={formValues.quantidade}
          onChange={(event) => setField('quantidade', event.target.value)}
          onBlur={() => validateField('quantidade')}
          disabled={saving}
          {...getFieldA11yProps('quantidade', errors.quantidade).inputProps}
        />
      </CargaFormField>

      <UnidadeMedidaSelect />

      <CargaFormField name="origem" label="Origem">
        <Input
          id="origem"
          name="origem"
          type="text"
          placeholder="Ex.: Porto de Rotterdam"
          required
          value={formValues.origem}
          onChange={(event) => setField('origem', event.target.value)}
          onBlur={() => validateField('origem')}
          disabled={saving}
          {...getFieldA11yProps('origem', errors.origem).inputProps}
        />
      </CargaFormField>

      <CargaFormField name="destino" label="Destino">
        <Input
          id="destino"
          name="destino"
          type="text"
          placeholder="Ex.: Porto de Santos"
          required
          value={formValues.destino}
          onChange={(event) => setField('destino', event.target.value)}
          onBlur={() => validateField('destino')}
          disabled={saving}
          {...getFieldA11yProps('destino', errors.destino).inputProps}
        />
      </CargaFormField>

      <ResponsavelTecnicoSelect />

      <CargaFormField
        name="dataEntrada"
        label="Data de entrada (opcional)"
        ajuda="Em branco, vale o momento do registro."
      >
        <Input
          id="dataEntrada"
          name="dataEntrada"
          type="datetime-local"
          value={formValues.dataEntrada ?? ''}
          onChange={(event) => setField('dataEntrada', event.target.value)}
          onBlur={() => validateField('dataEntrada')}
          disabled={saving}
          {...getFieldA11yProps(
            'dataEntrada',
            errors.dataEntrada,
            'dataEntrada-ajuda',
          ).inputProps}
        />
      </CargaFormField>

      {/* Erro geral da API (rede, 500, conflito que não é de um campo) */}
      {submitError && (
        <Feedback className="md:col-span-2 mt-2">{submitError}</Feedback>
      )}

      <div className="mt-6 border border-border md:col-span-2" />
      {/* Actions buttons*/}
      <div className="md:col-span-2 flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          disabled={saving}
          onClick={() => window.history.back()}
        >
          Cancelar
        </Button>

        <Button type="submit" pending={saving}>
          {saving ? 'Registrando...' : 'Registrar carga'}
        </Button>
      </div>
    </form>
  );
};

export default CargaQuimicaForm;
