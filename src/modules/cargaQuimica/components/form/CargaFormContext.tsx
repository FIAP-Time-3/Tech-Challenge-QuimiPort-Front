'use client';

import { CargaQuimicaInput } from '@/modules/cargaQuimica/models/cargaQuimica';
// Contexto do formulário de criação de cargas químicas
import {
  cargaQuimicaFormSchema,
  CargaQuimicaFormValues,
} from '@/modules/cargaQuimica/models/cargaQuimicaForm.schema';
import { normalizeApiError } from '@/shared/lib/apiErrors';
import { createContext, FC, ReactNode, useContext, useState } from 'react';

export type Campo = keyof CargaQuimicaFormValues;
type Erros = Partial<Record<Campo, string>>;

// ordem visual do formulário, usada para focar o primeiro campo com erro
const ordemCampos: Campo[] = [
  'produtoQuimicoId',
  'quantidade',
  'unidadeMedida',
  'origem',
  'destino',
  'responsavelTecnicoId',
  'dataEntrada',
];

// strings vazias evitam o aviso "uncontrolled → controlled" do React
const valoresVazios: CargaQuimicaFormValues = {
  produtoQuimicoId: '',
  quantidade: '',
  unidadeMedida: '' as never,
  origem: '',
  destino: '',
  responsavelTecnicoId: '',
  dataEntrada: '',
};

interface CargaFormContextProps {
  formValues: CargaQuimicaFormValues;
  errors: Erros;
  saving: boolean;
  submitError: string;
  setField: (campo: Campo, valor: string) => void;
  validateField: (campo: Campo) => void;
  submit: () => Promise<void>;
}

const CargaFormContext = createContext<CargaFormContextProps | null>(null);

interface CargaFormProviderProps {
  children: ReactNode;
  onSubmit: (input: CargaQuimicaInput) => Promise<void>;
}

export const CargaFormProvider: FC<CargaFormProviderProps> = ({
  children,
  onSubmit,
}) => {
  const [formValues, setFormValues] =
    useState<CargaQuimicaFormValues>(valoresVazios);
  const [errors, setErrors] = useState<Erros>({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  function extrairErros(issues: { path: PropertyKey[]; message: string }[]) {
    const resultado: Erros = {};
    for (const issue of issues) {
      const campo = issue.path[0] as Campo;
      if (campo && !resultado[campo]) resultado[campo] = issue.message;
    }
    return resultado;
  }

  function setField(campo: Campo, valor: string) {
    setFormValues((atual) => ({ ...atual, [campo]: valor }));
    setErrors((atual) => ({ ...atual, [campo]: undefined }));
  }

  function validateField(campo: Campo) {
    const resultado = cargaQuimicaFormSchema.safeParse(formValues);
    if (resultado.success) return;
    const mensagem = extrairErros(resultado.error.issues)[campo];
    if (mensagem) setErrors((atual) => ({ ...atual, [campo]: mensagem }));
  }

  async function submit() {
    if (saving) return;
    setSubmitError('');

    const resultado = cargaQuimicaFormSchema.safeParse(formValues);
    if (!resultado.success) {
      const novosErros = extrairErros(resultado.error.issues);
      setErrors(novosErros);
      const primeiroCampoComErro = ordemCampos.find(
        (campo) => novosErros[campo],
      );
      if (primeiroCampoComErro)
        document.getElementById(primeiroCampoComErro)?.focus();
      return;
    }

    setSaving(true);
    try {
      await onSubmit(resultado.data);
    } catch (error) {
      const apiError = normalizeApiError(error, {
        fallbackMessage: 'Não foi possível registrar a carga.',
        knownFields: ordemCampos,
      });
      setSubmitError(apiError.message);
      setErrors(apiError.fieldErrors);
    } finally {
      setSaving(false);
    }
  }

  return (
    <CargaFormContext.Provider
      value={{
        formValues,
        errors,
        saving,
        submitError,
        setField,
        validateField,
        submit,
      }}
    >
      {children}
    </CargaFormContext.Provider>
  );
};

export function useCargaForm() {
  const ctx = useContext(CargaFormContext);

  if (!ctx) {
    throw new Error(
      'useCargaForm deve ser usado dentro de um CargaFormProvider',
    );
  }

  return ctx;
}
