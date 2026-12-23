'use client';

import {
  CheckCircle2,
  Download,
  FileCheck2,
  FileText,
  Upload,
} from 'lucide-react';
import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import type { TipoDocumento } from '@/infrastructure/backend/dtos/cargaQuimica.dtos';
import type { DocumentoCarga } from '@/modules/cargaQuimica/models/cargaQuimica';
import {
  mensagemErroCargaQuimica,
  mensagemErroDownloadDocumento,
} from '@/modules/cargaQuimica/services/cargaQuimica.errors';
import {
  formatarDataHoraCarga,
  rotulosTipoDocumento,
} from '@/modules/cargaQuimica/services/cargaQuimica.service';
import { adicionarDocumentoCarga } from '@/modules/cargaQuimica/use-cases/adicionarDocumentoCarga';
import { baixarDocumentoCarga } from '@/modules/cargaQuimica/use-cases/baixarDocumentoCarga';
import { validarDocumentoCarga } from '@/modules/cargaQuimica/use-cases/validarDocumentoCarga';
import ConfirmButton from '@/shared/components/feedback/ConfirmButton';
import {
  Feedback,
  FieldError,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { statusStyles } from '@/shared/components/feedback/statusStyles';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/shared/components/ui/native-select';

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MiB
const tiposObrigatorios: TipoDocumento[] = ['FISPQ', 'NOTA_FISCAL'];

type SituacaoTipoDocumento = {
  kind: 'nao_enviado' | 'aguardando_validacao' | 'validado';
  label: 'Não enviado' | 'Enviado (aguardando validação)' | 'Validado';
  badgeClassName: string;
  detail: string;
};

function formatarTamanhoArquivo(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kib = bytes / 1024;
  if (kib < 1024) return `${kib.toFixed(1)} KiB`;
  return `${(kib / 1024).toFixed(2)} MiB`;
}

function validarArquivoPdf(file: File | null): string | null {
  if (!file) {
    return 'Selecione um arquivo PDF para enviar.';
  }

  const hasPdfExtension = file.name.toLocaleLowerCase('pt-BR').endsWith('.pdf');
  const hasInvalidMime = file.type !== '' && file.type !== 'application/pdf';

  if (!hasPdfExtension || hasInvalidMime) {
    return 'Selecione um arquivo válido em formato PDF (.pdf).';
  }

  if (file.size <= 0) {
    return 'O arquivo PDF selecionado está vazio.';
  }

  if (file.size > MAX_PDF_BYTES) {
    return 'O arquivo excede o tamanho máximo permitido de 10 MiB.';
  }

  return null;
}

function obterSituacaoTipoDocumento(
  documentos: DocumentoCarga[],
  tipo: TipoDocumento,
): SituacaoTipoDocumento {
  const anexos = documentos
    .filter((doc) => doc.tipoDocumento === tipo)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  if (anexos.length === 0) {
    return {
      kind: 'nao_enviado',
      label: 'Não enviado',
      badgeClassName: statusStyles.neutral,
      detail: 'Nenhum arquivo PDF enviado.',
    };
  }

  const validado = anexos.find((doc) => doc.validado);
  if (validado) {
    return {
      kind: 'validado',
      label: 'Validado',
      badgeClassName: statusStyles.success,
      detail: `Enviado em ${formatarDataHoraCarga(validado.createdAt)}`,
    };
  }

  return {
    kind: 'aguardando_validacao',
    label: 'Enviado (aguardando validação)',
    badgeClassName: statusStyles.warning,
    detail: `Enviado em ${formatarDataHoraCarga(anexos[0].createdAt)}`,
  };
}

export interface CargaDocumentosCardProps {
  cargaId: number;
  documentos: DocumentoCarga[];
  canManage: boolean;
  onUpdated: () => void | Promise<void>;
}

function CargaDocumentosCard({
  cargaId,
  documentos,
  canManage,
  onUpdated,
}: CargaDocumentosCardProps) {
  const idPrefix = useId();
  const tipoSelectId = `${idPrefix}-tipo-documento`;
  const fileInputId = `${idPrefix}-arquivo-pdf`;
  const fileHintId = `${idPrefix}-arquivo-hint`;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tipoDocumento, setTipoDocumento] = useState<TipoDocumento>('FISPQ');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [downloadingDocId, setDownloadingDocId] = useState<number | null>(null);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const { errorId: fileErrorId, inputProps: fileA11yProps } = getFieldA11yProps(
    fileInputId,
    fileError,
    fileHintId,
  );

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setActionError('');
    setActionSuccess('');
    setSelectedFile(file);
    setFileError(file ? (validarArquivoPdf(file) ?? '') : '');
  }

  async function handleUploadSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading) return;

    setActionError('');
    setActionSuccess('');

    const validationMessage = validarArquivoPdf(selectedFile);
    if (validationMessage || !selectedFile) {
      setFileError(
        validationMessage ?? 'Selecione um arquivo PDF para enviar.',
      );
      return;
    }

    setFileError('');
    setUploading(true);
    try {
      await adicionarDocumentoCarga(cargaId, {
        tipoDocumento,
        arquivo: selectedFile,
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      await onUpdated();
      setActionSuccess(
        `${rotulosTipoDocumento[tipoDocumento]} enviado com sucesso.`,
      );
    } catch (error: unknown) {
      setActionError(
        mensagemErroCargaQuimica(
          error,
          'Não foi possível enviar o documento PDF. Tente novamente.',
        ),
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(doc: DocumentoCarga) {
    if (downloadingDocId !== null) return;

    setActionError('');
    setDownloadingDocId(doc.id);
    let objectUrl: string | null = null;
    try {
      const { blob, fileName } = await baixarDocumentoCarga(cargaId, doc.id);
      const downloadName = fileName.toLocaleLowerCase('pt-BR').endsWith('.pdf')
        ? fileName
        : `${fileName}.pdf`;

      objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = downloadName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch (error: unknown) {
      const message = await mensagemErroDownloadDocumento(
        error,
        'Não foi possível baixar o documento PDF.',
      );
      setActionError(message);
    } finally {
      if (objectUrl) {
        const urlToRevoke = objectUrl;
        window.setTimeout(() => {
          URL.revokeObjectURL(urlToRevoke);
        }, 1000);
      }
      setDownloadingDocId(null);
    }
  }

  async function handleValidate(doc: DocumentoCarga) {
    setActionError('');
    setActionSuccess('');
    try {
      await validarDocumentoCarga(cargaId, doc.id);
      await onUpdated();
      setActionSuccess(
        `${rotulosTipoDocumento[doc.tipoDocumento]} #${doc.id} validado com sucesso.`,
      );
    } catch (error: unknown) {
      throw new Error(
        mensagemErroCargaQuimica(
          error,
          'Não foi possível validar o documento.',
        ),
        { cause: error },
      );
    }
  }

  const situacoes = tiposObrigatorios.map((tipo) => ({
    tipo,
    rotulo: rotulosTipoDocumento[tipo],
    situacao: obterSituacaoTipoDocumento(documentos, tipo),
  }));

  const aptaParaLiberacao = situacoes.every(
    (item) => item.situacao.kind === 'validado',
  );

  const documentosOrdenados = [...documentos].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>Documentação obrigatória</CardTitle>
          <CardDescription className="mt-1">
            {canManage
              ? 'A liberação da carga exige FISPQ e Nota Fiscal enviadas em PDF e validadas.'
              : 'Consulte a situação da FISPQ e da Nota Fiscal exigidas para liberação da carga.'}
          </CardDescription>
        </div>
        <Badge
          variant="outline"
          className={
            aptaParaLiberacao ? statusStyles.success : statusStyles.warning
          }
        >
          <span
            className="size-1.5 rounded-full bg-current"
            aria-hidden="true"
          />
          {aptaParaLiberacao
            ? 'Apta para liberação'
            : 'Documentação pendente para liberação'}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {situacoes.map(({ tipo, rotulo, situacao }) => (
            <div
              key={tipo}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
                >
                  <FileCheck2 className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{rotulo}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {situacao.detail}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className={situacao.badgeClassName}>
                <span
                  className="size-1.5 rounded-full bg-current"
                  aria-hidden="true"
                />
                {situacao.label}
              </Badge>
            </div>
          ))}
        </div>

        {actionError && <Feedback>{actionError}</Feedback>}
        {actionSuccess && (
          <Feedback variant="success">{actionSuccess}</Feedback>
        )}

        {canManage && (
          <form
            onSubmit={handleUploadSubmit}
            aria-busy={uploading}
            noValidate
            className="rounded-lg border border-border bg-muted/20 p-4"
          >
            <fieldset disabled={uploading} className="space-y-4">
              <legend className="text-sm font-medium">
                Enviar documento PDF
              </legend>
              <div className="grid gap-4 sm:grid-cols-[minmax(180px,220px)_minmax(0,1fr)_auto] sm:items-start">
                <div className="space-y-1.5">
                  <Label htmlFor={tipoSelectId}>Tipo de documento</Label>
                  <NativeSelect
                    id={tipoSelectId}
                    value={tipoDocumento}
                    onChange={(event) =>
                      setTipoDocumento(event.target.value as TipoDocumento)
                    }
                    className="w-full bg-background"
                  >
                    {tiposObrigatorios.map((tipo) => (
                      <NativeSelectOption key={tipo} value={tipo}>
                        {rotulosTipoDocumento[tipo]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={fileInputId}>Arquivo PDF</Label>
                  <Input
                    ref={fileInputRef}
                    id={fileInputId}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileChange}
                    className="bg-background"
                    {...fileA11yProps}
                  />
                  <p id={fileHintId} className="text-xs text-muted-foreground">
                    {selectedFile && !fileError
                      ? `Selecionado: ${selectedFile.name} (${formatarTamanhoArquivo(selectedFile.size)})`
                      : 'Apenas formato .pdf, tamanho máximo de 10 MiB.'}
                  </p>
                  <FieldError id={fileErrorId} message={fileError} />
                </div>

                <div className="sm:pt-6">
                  <Button
                    type="submit"
                    pending={uploading}
                    className="w-full sm:w-auto"
                  >
                    {!uploading && <Upload aria-hidden="true" />}
                    {uploading ? 'Enviando...' : 'Enviar PDF'}
                  </Button>
                </div>
              </div>
            </fieldset>
          </form>
        )}

        <div className="space-y-3">
          <h3 className="text-sm font-medium">
            Arquivos enviados ({documentosOrdenados.length})
          </h3>
          {documentosOrdenados.length === 0 ? (
            <p
              role="status"
              className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground"
            >
              Nenhum documento PDF enviado para esta carga.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {documentosOrdenados.map((doc) => (
                <li
                  key={doc.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
                    >
                      <FileText className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">
                        {rotulosTipoDocumento[doc.tipoDocumento]}{' '}
                        <span className="font-normal text-muted-foreground">
                          #{doc.id}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Enviado em {formatarDataHoraCarga(doc.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className={
                        doc.validado
                          ? statusStyles.success
                          : statusStyles.warning
                      }
                    >
                      <span
                        className="size-1.5 rounded-full bg-current"
                        aria-hidden="true"
                      />
                      {doc.validado
                        ? 'Validado'
                        : 'Enviado (aguardando validação)'}
                    </Badge>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      pending={downloadingDocId === doc.id}
                      disabled={
                        downloadingDocId !== null && downloadingDocId !== doc.id
                      }
                      aria-label={`Baixar PDF de ${rotulosTipoDocumento[doc.tipoDocumento]} #${doc.id}`}
                      onClick={() => void handleDownload(doc)}
                    >
                      {downloadingDocId !== doc.id && (
                        <Download aria-hidden="true" />
                      )}
                      {downloadingDocId === doc.id
                        ? 'Baixando...'
                        : 'Baixar PDF'}
                    </Button>

                    {canManage && !doc.validado && (
                      <ConfirmButton
                        variant="default"
                        size="sm"
                        aria-label={`Validar ${rotulosTipoDocumento[doc.tipoDocumento]} #${doc.id}`}
                        message={`Confirmar a validação de ${rotulosTipoDocumento[doc.tipoDocumento]} #${doc.id}? Após validado, este documento constará como apto para a liberação da carga.`}
                        onConfirm={() => handleValidate(doc)}
                      >
                        <CheckCircle2 aria-hidden="true" />
                        Validar
                      </ConfirmButton>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default CargaDocumentosCard;
