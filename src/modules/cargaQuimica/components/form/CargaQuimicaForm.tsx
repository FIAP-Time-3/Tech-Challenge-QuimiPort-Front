'use client';

import type { FormEvent } from 'react';
import CargaFormField from '@/modules/cargaQuimica/components/form/CargaFormField';
import { useCargaForm } from '@/modules/cargaQuimica/components/form/CargaFormContext';
import ResumoProdutoCarga from '@/modules/cargaQuimica/components/form/ResumoProdutoCarga';
import { useProdutosAtivos } from '@/modules/cargaQuimica/hooks/useProdutosAtivos';
import { useResponsaveisTecnicos } from '@/modules/cargaQuimica/hooks/useResponsaveisTecnicos';
import { rotulosPerfilResponsavel } from '@/modules/cargaQuimica/services/cargaQuimica.service';
import {
  ErrorState,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { NativeSelect } from '@/shared/components/ui/native-select';
import { Input } from '@/shared/components/ui/input';
import { UnidadeMedida } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';

// Fica dentro do CargaFormProvider, por isso pode usar useCargaForm()
const CargaQuimicaForm = () => {
  const { formValues, errors, saving, setField, validateField, submit } =
    useCargaForm();
  const { state: produtos, retry } = useProdutosAtivos();
  const { state: responsaveis, retry: retryResponsaveis } =
    useResponsaveisTecnicos();

  const unidadeMedidaOptions = Object.values(UnidadeMedida).map((unidade) => (
    <option key={unidade} value={unidade}>
      {unidade}
    </option>
  ));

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
      className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      {/* Produto químico: ocupa as 2 colunas */}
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
                  {produto.nome} (classe {produto.classeRisco})
                </option>
              ))}
          </NativeSelect>
        )}
      </CargaFormField>

      <CargaFormField name="quantidade" label="Quantidade">
        <Input
          id="quantidade"
          name="quantidade"
          type="number"
          value={formValues.quantidade}
          onChange={(event) => setField('quantidade', event.target.value)}
          onBlur={() => validateField('quantidade')}
          disabled={saving}
          {...getFieldA11yProps('quantidade', errors.quantidade).inputProps}
        />
      </CargaFormField>

      <CargaFormField name="unidadeMedida" label="Unidade de medida">
        <NativeSelect
          id="unidadeMedida"
          name="unidadeMedida"
          value={formValues.unidadeMedida}
          onChange={(event) => setField('unidadeMedida', event.target.value)}
          onBlur={() => validateField('unidadeMedida')}
          disabled={saving}
          {...getFieldA11yProps('unidadeMedida', errors.unidadeMedida)
            .inputProps}
          className="w-full"
        >
          <option value="" disabled>
            Selecione uma unidade de medida
          </option>
          {unidadeMedidaOptions}
        </NativeSelect>
      </CargaFormField>

      <CargaFormField name="origem" label="Origem">
        <Input
          id="origem"
          name="origem"
          type="text"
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
          value={formValues.destino}
          onChange={(event) => setField('destino', event.target.value)}
          onBlur={() => validateField('destino')}
          disabled={saving}
          {...getFieldA11yProps('destino', errors.destino).inputProps}
        />
      </CargaFormField>

      <CargaFormField name="responsavelTecnicoId" label="Responsável técnico">
        {responsaveis.kind === 'error' ? (
          <ErrorState
            message={responsaveis.message}
            onRetry={retryResponsaveis}
          />
        ) : (
          <NativeSelect
            id="responsavelTecnicoId"
            name="responsavelTecnicoId"
            value={formValues.responsavelTecnicoId}
            onChange={(event) =>
              setField('responsavelTecnicoId', event.target.value)
            }
            onBlur={() => validateField('responsavelTecnicoId')}
            disabled={saving || responsaveis.kind === 'loading'}
            className="w-full"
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
                  {responsavel.name} (
                  {rotulosPerfilResponsavel[responsavel.role]})
                </option>
              ))}
          </NativeSelect>
        )}
      </CargaFormField>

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
    </form>
  );
};

export default CargaQuimicaForm;
