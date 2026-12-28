'use client';

import type { ReactNode } from 'react';
import {
  useCargaForm,
  type Campo,
} from '@/modules/cargaQuimica/components/form/CargaFormContext';
import { FieldError } from '@/shared/components/feedback/Feedback';
import { Label } from '@/shared/components/ui/label';
import { cn } from '@/shared/lib/utils';

interface CargaFormFieldProps {
  name: Campo; // id do controle: liga o Label e o FieldError ao campo
  label: string;
  ajuda?: string;
  rodape?: ReactNode; // conteúdo extra abaixo do erro (ex.: resumo do produto)
  className?: string;
  children: ReactNode; // o controle: Input, NativeSelect, datetime-local...
}

// Estrutura comum de um campo: Label + controle + ajuda + erro.
// O controle (children) continua sendo escrito e controlado por quem usa.
const CargaFormField = ({
  name,
  label,
  ajuda,
  rodape,
  className,
  children,
}: CargaFormFieldProps) => {
  const { errors } = useCargaForm();

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      <Label htmlFor={name}>{label}</Label>
      {children}
      {ajuda && (
        <p id={`${name}-ajuda`} className="text-xs text-muted-foreground">
          {ajuda}
        </p>
      )}
      <FieldError id={`${name}-error`} message={errors[name]} />
      {rodape}
    </div>
  );
};

export default CargaFormField;
