'use client';

import { useCargaForm } from '@/modules/cargaQuimica/components/form/CargaFormContext';
import CargaFormField from '@/modules/cargaQuimica/components/form/CargaFormField';
import ResumoProdutoCarga from '@/modules/cargaQuimica/components/form/ResumoProdutoCarga';
import { useProdutosAtivos } from '@/modules/cargaQuimica/hooks/useProdutosAtivos';
import {
  ErrorState,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { NativeSelect } from '@/shared/components/ui/native-select';

const ProdutoQuimicoSelect = () => {
  const { formValues, errors, saving, setField, validateField } =
    useCargaForm();
  const { state: produtos, retry } = useProdutosAtivos();

  const produtoSelecionado =
    produtos.kind === 'loaded'
      ? produtos.produtos.find(
          (produto) => String(produto.id) === formValues.produtoQuimicoId,
        )
      : undefined;
  return (
    <CargaFormField
      name="produtoQuimicoId"
      label="Produto químico"
      className="md:col-span-2"
      rodape={
        produtoSelecionado && (
          <ResumoProdutoCarga classeRisco={produtoSelecionado.classeRisco} />
        )
      }
    >
      {produtos.kind === 'error' ? (
        // id + tabIndex: o foco do submit e o Label ainda encontram o campo
        <div id="produtoQuimicoId" tabIndex={-1}>
          <ErrorState message={produtos.message} onRetry={retry} />
        </div>
      ) : (
        <NativeSelect
          id="produtoQuimicoId"
          name="produtoQuimicoId"
          value={formValues.produtoQuimicoId}
          required
          onChange={(event) => setField('produtoQuimicoId', event.target.value)}
          onBlur={() => validateField('produtoQuimicoId')}
          disabled={saving || produtos.kind === 'loading'}
          className="w-full!"
          {...getFieldA11yProps('produtoQuimicoId', errors.produtoQuimicoId)
            .inputProps}
        >
          <option value="" disabled>
            {produtos.kind === 'loading'
              ? 'Carregando produtos...'
              : 'Selecione um produto'}
          </option>
          {produtos.kind === 'loaded' &&
            produtos.produtos.map((produto) => (
              <option key={produto.id} value={produto.id}>
                {produto.nome} (
                {produto.numeroONU ? `ONU ${produto.numeroONU}, ` : ''}classe{' '}
                {produto.classeRisco})
              </option>
            ))}
        </NativeSelect>
      )}
    </CargaFormField>
  );
};

export default ProdutoQuimicoSelect;
