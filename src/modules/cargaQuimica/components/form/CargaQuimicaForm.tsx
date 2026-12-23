'use client';

import type { FormEvent } from 'react';
import { useCargaForm } from '@/modules/cargaQuimica/components/form/CargaFormContext';
import ResumoProdutoCarga from '@/modules/cargaQuimica/components/form/ResumoProdutoCarga';
import { useProdutosAtivos } from '@/modules/cargaQuimica/hooks/useProdutosAtivos';
import { useResponsaveisTecnicos } from '@/modules/cargaQuimica/hooks/useResponsaveisTecnicos';
import { rotulosPerfilResponsavel } from '@/modules/cargaQuimica/services/cargaQuimica.service';
import {
  ErrorState,
  FieldError,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { Label } from '@/shared/components/ui/label';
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

  const responsavelA11y = getFieldA11yProps(
    'responsavelTecnicoId',
    errors.responsavelTecnicoId,
  );
  const dataEntradaA11y = getFieldA11yProps(
    'dataEntrada',
    errors.dataEntrada,
    'dataEntrada-ajuda',
  );

  const produtoA11y = getFieldA11yProps(
    'produtoQuimicoId',
    errors.produtoQuimicoId,
  );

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
      className="grid grid-cols-1 md:grid-cols-2 mt-4 gap-2"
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

      <div className="flex flex-col gap-2 w-full mt-2">
        <Label htmlFor="quantidade">Quantidade</Label>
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
        <FieldError
          id={getFieldA11yProps('quantidade', errors.quantidade).errorId}
          message={errors.quantidade}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-2">
        <Label htmlFor="unidadeMedida">Unidade de medida</Label>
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
        <FieldError
          id={getFieldA11yProps('unidadeMedida', errors.unidadeMedida).errorId}
          message={errors.unidadeMedida}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-2">
        <Label htmlFor="origem">Origem</Label>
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
        <FieldError
          id={getFieldA11yProps('origem', errors.origem).errorId}
          message={errors.origem}
        />
      </div>
      <div className="flex flex-col gap-2 w-full mt-2">
        <Label htmlFor="destino">Destino</Label>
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
        <FieldError
          id={getFieldA11yProps('destino', errors.destino).errorId}
          message={errors.destino}
        />
      </div>

      {/* Responsável técnico */}
      <div className="flex flex-col gap-2 w-full mt-2">
        <Label htmlFor="responsavelTecnicoId">Responsável técnico</Label>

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
            {...responsavelA11y.inputProps}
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

        <FieldError
          id={responsavelA11y.errorId}
          message={errors.responsavelTecnicoId}
        />
      </div>

      {/* Data de entrada (opcional) */}
      <div className="flex flex-col gap-2 w-full mt-2">
        <Label htmlFor="dataEntrada">Data de entrada (opcional)</Label>
        <Input
          id="dataEntrada"
          name="dataEntrada"
          type="datetime-local"
          value={formValues.dataEntrada ?? ''}
          onChange={(event) => setField('dataEntrada', event.target.value)}
          onBlur={() => validateField('dataEntrada')}
          disabled={saving}
          {...dataEntradaA11y.inputProps}
        />
        <p id="dataEntrada-ajuda" className="text-xs text-muted-foreground">
          Em branco, vale o momento do registro.
        </p>
        <FieldError id={dataEntradaA11y.errorId} message={errors.dataEntrada} />
      </div>
    </form>
  );
};

export default CargaQuimicaForm;
