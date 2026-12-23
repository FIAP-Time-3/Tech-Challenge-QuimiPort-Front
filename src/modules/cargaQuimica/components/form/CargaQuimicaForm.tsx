'use client';

import type { FormEvent } from 'react';
import { useCargaForm } from '@/modules/cargaQuimica/components/form/CargaFormContext';
import ResumoProdutoCarga from '@/modules/cargaQuimica/components/form/ResumoProdutoCarga';
import { useProdutosAtivos } from '@/modules/cargaQuimica/hooks/useProdutosAtivos';
import {
  ErrorState,
  FieldError,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { Label } from '@/shared/components/ui/label';
import { NativeSelect } from '@/shared/components/ui/native-select';

// Fica dentro do CargaFormProvider, por isso pode usar useCargaForm()
const CargaQuimicaForm = () => {
  const { formValues, errors, saving, setField, validateField, submit } =
    useCargaForm();
  const { state: produtos, retry } = useProdutosAtivos();

  const produtoA11y = getFieldA11yProps(
    'produtoQuimicoId',
    errors.produtoQuimicoId,
  );

  const produtoSelecionado =
    produtos.kind === 'loaded'
      ? produtos.produtos.find(
          (produto) => String(produto.id) === formValues.produtoQuimicoId,
        )
      : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid grid-cols-1 md:grid-cols-2 mt-4"
    >
      {/* Produto químico: ocupa as 2 colunas */}
      <div className="flex flex-col gap-2 w-full md:col-span-2">
        <Label htmlFor="produtoQuimicoId">Produto químico</Label>

        {produtos.kind === 'error' ? (
          <ErrorState message={produtos.message} onRetry={retry} />
        ) : (
          <NativeSelect
            id="produtoQuimicoId"
            name="produtoQuimicoId"
            value={formValues.produtoQuimicoId}
            onChange={(event) =>
              setField('produtoQuimicoId', event.target.value)
            }
            onBlur={() => validateField('produtoQuimicoId')}
            disabled={saving || produtos.kind === 'loading'}
            className="w-full!"
            {...produtoA11y.inputProps}
          >
            <option value="" disabled>
              {produtos.kind === 'loading'
                ? 'Carregando produtos...'
                : 'Selecione um produto'}
            </option>
            {produtos.kind === 'loaded' &&
              produtos.produtos.map((produto) => (
                <option key={produto.id} value={produto.id}>
                  {produto.nome} (classe {produto.classeRisco})
                </option>
              ))}
          </NativeSelect>
        )}

        <FieldError
          id={produtoA11y.errorId}
          message={errors.produtoQuimicoId}
        />

        {produtoSelecionado && (
          <ResumoProdutoCarga classeRisco={produtoSelecionado.classeRisco} />
        )}
      </div>

      {/* próximos campos entram aqui */}
    </form>
  );
};

export default CargaQuimicaForm;
