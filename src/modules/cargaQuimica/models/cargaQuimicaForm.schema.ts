// Schema do formulário de criação de cargas químicas
import { UnidadeMedida } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import { CargaQuimicaInput } from '@/modules/cargaQuimica/models/cargaQuimica';
import * as z from 'zod';

export const cargaQuimicaFormSchema = z
  .object({
    produtoQuimicoId: z.string().nonempty('Selecione um produto químico'),
    // A API exige inteiro > 0. Só dígitos são aceitos: "1.000" ou "12,5" são
    // recusados com aviso, em vez de serem lidos como 1 ou 12,5 sem o usuário saber.
    quantidade: z
      .string()
      .trim()
      .min(1, 'Informe a quantidade.')
      .regex(
        /^\d+$/,
        'Informe um número inteiro, sem pontos, vírgulas ou letras.',
      )
      .transform(Number)
      .pipe(
        z
          .number('Informe um número válido.')
          .int('Informe um número inteiro.')
          .positive('Informe uma quantidade maior que zero.'),
      ),
    unidadeMedida: z.enum(UnidadeMedida, 'Selecione uma unidade de medida'),
    origem: z
      .string()
      .trim()
      .min(2, 'Informe uma origem válida')
      .max(120, 'Informe uma origem válida'),
    destino: z
      .string()
      .trim()
      .min(2, 'Informe um destino válido')
      .max(120, 'Informe um destino válido'),
    responsavelTecnicoId: z
      .string()
      .nonempty('Selecione um responsável técnico'),
    dataEntrada: z
      .string()
      .optional()
      .refine(
        (value) => !value || new Date(value) <= new Date(),
        'Informe uma data válida, que não esteja no futuro.',
      ),
  })
  .refine(
    ({ origem, destino }) =>
      origem.toLocaleLowerCase('pt-BR') !== destino.toLocaleLowerCase('pt-BR'),
    {
      message: 'O destino deve ser diferente da origem.',
      path: ['destino'],
    },
  )
  .transform((dados): CargaQuimicaInput => ({
    ...dados,
    produtoQuimicoId: Number(dados.produtoQuimicoId),
    responsavelTecnicoId: Number(dados.responsavelTecnicoId),
    dataEntrada: dados.dataEntrada
      ? new Date(dados.dataEntrada).toISOString()
      : undefined,
  }));

export type CargaQuimicaFormValues = z.input<typeof cargaQuimicaFormSchema>;
