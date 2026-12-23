'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { ProdutoQuimicoInput } from '@/modules/produtoQuimico/models/produtoQuimico';
import { mensagemErroProdutoQuimico } from '@/modules/produtoQuimico/services/produtoQuimico.errors';
import {
  Feedback,
  FieldError,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { NativeSelect } from '@/shared/components/ui/native-select';
import { Textarea } from '@/shared/components/ui/textarea';
import { normalizeApiError, type FieldErrors } from '@/shared/lib/apiErrors';

type ProdutoQuimicoField = keyof ProdutoQuimicoInput;

const NUMERO_ONU_REGEX = /^(?!0000)[0-9]{4}$/;
const KNOWN_FIELDS: readonly ProdutoQuimicoField[] = [
  'nome',
  'numeroONU',
  'descricao',
  'classeRisco',
  'status',
];

interface ProdutoQuimicoFormProps {
  title: string;
  initialValue?: ProdutoQuimicoInput;
  onSubmit: (input: ProdutoQuimicoInput) => Promise<void>;
}

function ProdutoQuimicoForm({
  title,
  initialValue,
  onSubmit,
}: ProdutoQuimicoFormProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<ProdutoQuimicoField>
  >({});

  const nomeA11y = getFieldA11yProps('nome', fieldErrors.nome);
  const numeroONUA11y = getFieldA11yProps('numeroONU', fieldErrors.numeroONU);
  const classeRiscoA11y = getFieldA11yProps(
    'classeRisco',
    fieldErrors.classeRisco,
  );

  function clearFieldError(field: ProdutoQuimicoField) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      return { ...current, [field]: undefined };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const formData = new FormData(event.currentTarget);
    const nome = String(formData.get('nome') ?? '').trim();
    const numeroONU = String(formData.get('numeroONU') ?? '').trim();
    const descricao = String(formData.get('descricao') ?? '').trim();
    const classeRisco = Number(formData.get('classeRisco'));
    const status = formData.get('status') === 'on';

    const validationErrors: FieldErrors<ProdutoQuimicoField> = {};
    if (!nome) validationErrors.nome = 'Informe o nome do produto.';
    if (!NUMERO_ONU_REGEX.test(numeroONU))
      validationErrors.numeroONU =
        'Informe o número ONU com exatamente 4 algarismos (de 0001 a 9999), sem prefixo UN/ONU.';
    if (!Number.isInteger(classeRisco) || classeRisco < 1 || classeRisco > 9)
      validationErrors.classeRisco =
        'Selecione uma classe de risco entre 1 e 9.';

    setError('');
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    try {
      await onSubmit({ nome, numeroONU, descricao, classeRisco, status });
    } catch (submitError) {
      setError(
        mensagemErroProdutoQuimico(
          submitError,
          'Não foi possível salvar o produto. Tente novamente.',
        ),
      );
      setFieldErrors(
        normalizeApiError(submitError, { knownFields: KNOWN_FIELDS })
          .fieldErrors,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-6"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={saving}
        >
          <fieldset disabled={saving} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="nome" className="text-sm font-medium">
                  Nome do produto
                </Label>
                <Input
                  id="nome"
                  name="nome"
                  required
                  defaultValue={initialValue?.nome}
                  placeholder="Ex.: Acetona"
                  {...nomeA11y.inputProps}
                  onChange={() => clearFieldError('nome')}
                />
                <FieldError id={nomeA11y.errorId} message={fieldErrors.nome} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="numeroONU" className="text-sm font-medium">
                  Número ONU
                </Label>
                <Input
                  id="numeroONU"
                  name="numeroONU"
                  required
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="off"
                  defaultValue={initialValue?.numeroONU}
                  placeholder="Ex.: 1090"
                  {...numeroONUA11y.inputProps}
                  onChange={() => clearFieldError('numeroONU')}
                />
                <FieldError
                  id={numeroONUA11y.errorId}
                  message={fieldErrors.numeroONU}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="classeRisco" className="text-sm font-medium">
                  Classe de risco ONU
                </Label>
                <NativeSelect
                  id="classeRisco"
                  name="classeRisco"
                  required
                  defaultValue={initialValue?.classeRisco ?? ''}
                  className="w-full"
                  {...classeRiscoA11y.inputProps}
                  onChange={() => clearFieldError('classeRisco')}
                >
                  <option value="" disabled>
                    Selecione uma classe
                  </option>
                  {Array.from({ length: 9 }, (_, index) => index + 1).map(
                    (riskClass) => (
                      <option key={riskClass} value={riskClass}>
                        Classe {riskClass}
                      </option>
                    ),
                  )}
                </NativeSelect>
                <FieldError
                  id={classeRiscoA11y.errorId}
                  message={fieldErrors.classeRisco}
                />
              </div>
              <div className="space-y-2 sm:col-span-3">
                <Label htmlFor="descricao" className="text-sm font-medium">
                  Descrição
                </Label>
                <Textarea
                  id="descricao"
                  name="descricao"
                  rows={4}
                  defaultValue={initialValue?.descricao}
                  placeholder="Descrição ou observações sobre o produto"
                  className="resize-y bg-background"
                />
              </div>
              <div className="flex items-center gap-2 sm:col-span-3">
                <Checkbox
                  id="status"
                  disabled={saving}
                  name="status"
                  defaultChecked={initialValue?.status ?? true}
                />
                <Label htmlFor="status">Produto ativo</Label>
              </div>
            </div>
            {error && <Feedback>{error}</Feedback>}
            <div className="flex justify-end gap-2 border-t border-border pt-5">
              <Button asChild variant="outline">
                <Link href="/produtos">Cancelar</Link>
              </Button>
              <Button type="submit" pending={saving}>
                {saving ? 'Salvando...' : 'Salvar produto'}
              </Button>
            </div>
          </fieldset>
        </form>
      </CardContent>
    </Card>
  );
}

export default ProdutoQuimicoForm;
