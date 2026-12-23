# Guia do frontend: páginas, componentes e API

Este guia mostra como criar uma tela no QuimiPort do começo ao fim: onde cada arquivo fica, quais componentes já existem e como buscar e enviar dados para a API.

Você não precisa decorar nada. Leia as seções 1 e 2 para entender o mapa do projeto e use o resto como consulta enquanto faz a sua task.

Para instalar e rodar o projeto, veja o [README](../README.md). Para branches, commits e PRs, veja o [CONTRIBUTING](../CONTRIBUTING.md).

**Conteúdo**

1. [As ferramentas em uma frase](#1-as-ferramentas-em-uma-frase)
2. [Onde fica cada coisa](#2-onde-fica-cada-coisa)
3. [Como criar uma página](#3-como-criar-uma-página)
4. [Como fazer requisições para a API](#4-como-fazer-requisições-para-a-api)
5. [Como usar e criar componentes](#5-como-usar-e-criar-componentes)
6. [Como enviar um formulário](#6-como-enviar-um-formulário)
7. [Problemas comuns](#7-problemas-comuns)
8. [Checklist da task](#8-checklist-da-task)

## 1. As ferramentas em uma frase

| Ferramenta       | Para que usamos                                                                    |
| ---------------- | ---------------------------------------------------------------------------------- |
| **React**        | Montar a tela com componentes, que são funções que devolvem HTML (JSX).            |
| **Next.js**      | Definir as URLs do site. Cada pasta dentro de `src/app` vira um endereço.          |
| **TypeScript**   | Dizer o formato dos dados. O editor avisa quando você usa um campo que não existe. |
| **Tailwind CSS** | Estilizar com classes direto no JSX, como `className="flex gap-2"`.                |
| **shadcn/ui**    | Componentes visuais prontos, como `Button`, `Input` e `Card`.                      |
| **axios**        | Fazer as requisições HTTP para o backend.                                          |

> Usamos uma versão recente do Next.js, e muitos tutoriais e respostas de IA mostram um jeito antigo. Na dúvida, copie o padrão que já existe no projeto ou consulte a documentação instalada em `node_modules/next/dist/docs/`.

## 2. Onde fica cada coisa

```text
src/
├── app/                  URLs do site (arquivos bem pequenos)
├── modules/              O código de cada assunto do sistema
│   └── produtoQuimico/
│       ├── pages/        As telas
│       ├── components/   Componentes usados só neste módulo
│       ├── hooks/        Carregamento de dados e estado reutilizável
│       ├── use-cases/    As ações: listar, criar, excluir...
│       ├── services/     Chama a API, converte os dados e traduz os erros
│       └── models/       Os tipos que as telas usam
├── infrastructure/
│   └── backend/
│       ├── api.ts        Configuração do axios (token, endereço, timeout)
│       ├── routes/       Endereços dos endpoints
│       └── dtos/         Formato dos dados que a API envia e recebe
└── shared/
    ├── components/       Componentes usados por vários módulos
    ├── navigation/       Menu lateral
    └── lib/              Funções utilitárias, como o tratamento de erros
```

Os dados sempre percorrem o mesmo caminho, da tela até o backend:

```text
app/…/page.tsx → pages → hooks → use-cases → services → routes → api.ts → backend
    (URL)       (tela)  (estado)  (ação)    (converte) (endpoint)  (axios)
```

Cada camada só conversa com a próxima. Se a API renomear um campo, por exemplo, corrigimos o DTO e o service, e nenhuma tela precisa mudar.

**O módulo [`produtoQuimico`](../src/modules/produtoQuimico) é a nossa referência.** Ele tem listagem, detalhe, cadastro e edição. Quando travar, abra o arquivo equivalente dele e compare.

### Como importar arquivos

Use sempre `@/`, que aponta para a pasta `src`:

```tsx
// Certo
import { Button } from '@/shared/components/ui/button';

// Evite
import { Button } from '../../../shared/components/ui/button';
```

Imports relativos (`./` e `../`) são bloqueados pelo ESLint (`no-restricted-imports`).

## 3. Como criar uma página

Daqui em diante, vamos criar a tela **Terminais**, em `/terminais`. O exemplo é fictício: esse endpoint não existe no nosso backend. Troque "terminal" pelo assunto da sua task.

São três passos: criar a tela, criar a URL e adicionar o item no menu.

### Passo 1: crie a tela no módulo

Comece simples, só com o título, para confirmar que a URL funciona. Na seção 4, esta tela passa a mostrar dados.

```tsx
'use client';

import { Title } from '@/shared/components/layout/Title';

function ListarTerminaisPage() {
  return (
    <Title
      eyebrow="Operações"
      description="Consulte os terminais disponíveis para as cargas."
    >
      Terminais
    </Title>
  );
}

export default ListarTerminaisPage;
```

Salve em `src/modules/terminal/pages/ListarTerminaisPage.tsx`.

**O que é o `'use client'`?** No Next.js, um componente roda no servidor por padrão e não pode reagir a cliques nem guardar estado. Coloque `'use client'` na primeira linha do arquivo quando ele usar `useState`, `useEffect`, `useRouter`, outros hooks ou eventos como `onClick`. No nosso projeto, quase todas as telas precisam dele.

### Passo 2: crie a URL

O caminho das pastas dentro de `src/app` define o endereço, e o arquivo precisa se chamar `page.tsx`:

| Arquivo em `src/app/(protected)/` | Endereço             |
| --------------------------------- | -------------------- |
| `produtos/page.tsx`               | `/produtos`          |
| `produtos/novo/page.tsx`          | `/produtos/novo`     |
| `produtos/[id]/page.tsx`          | `/produtos/7`        |
| `produtos/[id]/editar/page.tsx`   | `/produtos/7/editar` |

- `(protected)` tem parênteses, então **não aparece na URL**. Tudo o que está dentro dela exige login e já ganha menu, cabeçalho e rodapé.
- `[id]` tem colchetes, então aceita **qualquer valor**. É assim que fazemos páginas de detalhe.

O `page.tsx` só chama a tela do módulo. Não coloque lógica nem requisição nele:

```tsx
// src/app/(protected)/terminais/page.tsx
import ListarTerminaisPage from '@/modules/terminal/pages/ListarTerminaisPage';

export default function Page() {
  return <ListarTerminaisPage />;
}
```

Com `npm run dev` rodando, abra `/terminais`. O título já deve aparecer.

#### Se a página recebe um id

Na nossa versão do Next.js, `params` é uma Promise. Por isso a função é `async` e usa `await`:

```tsx
import DetalhesProdutoQuimicoPage from '@/modules/produtoQuimico/pages/DetalhesProdutoQuimicoPage';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DetalhesProdutoQuimicoPage id={id} />;
}
```

O `id` chega como texto. A tela converte com `Number(id)`.

#### Se só alguns perfis podem acessar

Envolva a tela com `ProtectedRoute` e informe os perfis. Sem `allowedRoles`, qualquer usuário logado entra.

```tsx
// src/app/(protected)/terminais/novo/page.tsx
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import ProtectedRoute from '@/modules/auth/components/ProtectedRoute';
import CriarTerminalPage from '@/modules/terminal/pages/CriarTerminalPage';

const terminalEditors = [UserRole.ADMINISTRADOR, UserRole.OPERADOR];

export default function Page() {
  return (
    <ProtectedRoute allowedRoles={terminalEditors}>
      <CriarTerminalPage />
    </ProtectedRoute>
  );
}
```

A `CriarTerminalPage` é criada na seção 6.

Para esconder um botão dentro da tela, use o hook `useCurrentUser`, que informa o perfil de quem está logado:

```tsx
const { role } = useCurrentUser();
const canManage = role === UserRole.ADMINISTRADOR || role === UserRole.OPERADOR;
```

### Passo 3: adicione no menu

Abra [`menuItems.ts`](../src/shared/navigation/menuItems.ts) e inclua um item na lista `items`. O ícone vem do [lucide-react](https://lucide.dev/icons) e precisa ser importado no topo do arquivo.

```ts
{
  label: 'Terminais',
  href: '/terminais',
  icon: Warehouse,
  roles: allRoles,
  active: location.pathname.startsWith('/terminais'),
},
```

`roles` define quem vê o item no menu, mas não bloqueia a página. Quem bloqueia é o `ProtectedRoute`.

## 4. Como fazer requisições para a API

Vamos buscar a lista de terminais. São seis arquivos pequenos, criados de baixo para cima: cada um usa o anterior.

> **Antes de começar, veja se parte disso já existe.** Produtos, cargas, usuários e login já têm `routes` e `dtos` prontos em `src/infrastructure/backend`. O módulo `cargaQuimica` já tem também services, use-cases e um hook. Nesses casos, sua task pode começar direto na tela.

### 4.1. DTO: o formato que a API usa

O DTO é uma cópia fiel do contrato do backend. Confira os nomes dos campos no repositório `Tech-Challenge-QuimiPort`.

```ts
// src/infrastructure/backend/dtos/terminal.dtos.ts
export interface TerminalResponseDto {
  id: number;
  nome: string;
  cidade: string | null;
  status: boolean;
}

export interface CreateTerminalRequestDto {
  nome: string;
  cidade?: string;
}
```

### 4.2. Routes: o endereço do endpoint

Use sempre o `api` do projeto, nunca `fetch` ou um `axios` novo. O tipo entre `< >` é o formato da resposta.

```ts
// src/infrastructure/backend/routes/terminal.routes.ts
import { api } from '@/infrastructure/backend/api';
import type {
  PaginatedResponseDto,
  PaginationQueryDto,
} from '@/infrastructure/backend/dtos/pagination.dtos';
import type {
  CreateTerminalRequestDto,
  TerminalResponseDto,
} from '@/infrastructure/backend/dtos/terminal.dtos';

const baseUrl = 'terminais';

export const terminalApiRoutes = {
  findAll: (params?: PaginationQueryDto) => {
    return api.get<PaginatedResponseDto<TerminalResponseDto>>(baseUrl, {
      params,
    });
  },
  create: (data: CreateTerminalRequestDto) => {
    return api.post<TerminalResponseDto>(baseUrl, data);
  },
};
```

Escreva `'terminais'`, sem `/api` e sem `http://localhost`. O endereço base vem de `NEXT_PUBLIC_API_URL`, no arquivo `.env`.

O [`api.ts`](../src/infrastructure/backend/api.ts) já cuida do login por você: ele envia o token em toda requisição e o renova quando expira.

Para os outros métodos, siga o mesmo formato:

```ts
api.get<Tipo>(`${baseUrl}/${id}`); // buscar um
api.put<Tipo>(`${baseUrl}/${id}`, data); // atualizar
api.patch<Tipo>(`${baseUrl}/${id}/inativar`); // alterar uma parte
api.delete<Tipo>(`${baseUrl}/${id}`); // excluir
```

### 4.3. Model: o formato que a tela usa

Parece com o DTO, mas é pensado para a tela. Aqui, `cidade` nunca é `null`, então a tela não precisa se preocupar com isso.

```ts
// src/modules/terminal/models/terminal.ts
export interface Terminal {
  id: number;
  nome: string;
  cidade: string;
  status: boolean;
}

export type TerminalInput = Pick<Terminal, 'nome' | 'cidade'>;
```

### 4.4. Service: chama a API e converte

O service chama a rota e transforma o DTO em model. A função de conversão começa com `para`.

```ts
// src/modules/terminal/services/terminal.service.ts
import type { TerminalResponseDto } from '@/infrastructure/backend/dtos/terminal.dtos';
import { listAllPages } from '@/infrastructure/backend/listAllPages';
import { terminalApiRoutes } from '@/infrastructure/backend/routes/terminal.routes';
import type {
  Terminal,
  TerminalInput,
} from '@/modules/terminal/models/terminal';

function paraTerminal(data: TerminalResponseDto): Terminal {
  return {
    id: data.id,
    nome: data.nome,
    cidade: data.cidade ?? '',
    status: data.status,
  };
}

export async function listarTerminais(): Promise<Terminal[]> {
  const data = await listAllPages(terminalApiRoutes.findAll);
  return data.map(paraTerminal);
}

export async function criarTerminal(input: TerminalInput): Promise<Terminal> {
  const { data } = await terminalApiRoutes.create(input);
  return paraTerminal(data);
}
```

As listagens da API são paginadas: cada resposta traz só uma parte dos registros. O `listAllPages` busca todas as páginas e devolve um array só. Se a task pedir paginação na tela, chame `findAll({ page, limit })` diretamente; a resposta traz `data`, `total` e `totalPages`.

### 4.5. Use-case: o nome da ação

Um arquivo por ação, com o mesmo nome da função. Hoje a maioria só reexporta o service:

```ts
// src/modules/terminal/use-cases/listarTerminais.ts
export { listarTerminais } from '@/modules/terminal/services/terminal.service';
```

```ts
// src/modules/terminal/use-cases/criarTerminal.ts
export { criarTerminal } from '@/modules/terminal/services/terminal.service';
```

Telas e hooks importam do use-case, não do service.

### 4.6. Hook: carrega os dados e guarda o estado

Uma requisição demora e pode falhar. Por isso a tela sempre está em uma de três situações: carregando, com erro ou carregada. O hook guarda essa situação em `state`.

```ts
// src/modules/terminal/hooks/useTerminais.ts
'use client';

import { useEffect, useState } from 'react';
import type { Terminal } from '@/modules/terminal/models/terminal';
import { listarTerminais } from '@/modules/terminal/use-cases/listarTerminais';
import { getApiErrorMessage } from '@/shared/lib/apiErrors';

type TerminaisState =
  | { kind: 'loading' }
  | { kind: 'loaded'; terminais: Terminal[] }
  | { kind: 'error'; message: string };

export function useTerminais() {
  const [state, setState] = useState<TerminaisState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isEffectActive = true;

    listarTerminais()
      .then((terminais) => {
        if (isEffectActive) setState({ kind: 'loaded', terminais });
      })
      .catch((error: unknown) => {
        if (isEffectActive)
          setState({
            kind: 'error',
            message: getApiErrorMessage(
              error,
              'Não foi possível carregar os terminais.',
            ),
          });
      });

    return () => {
      isEffectActive = false;
    };
  }, [attempt]);

  function retry() {
    setState({ kind: 'loading' });
    setAttempt((value) => value + 1);
  }

  return { state, retry };
}
```

O que cada parte faz:

- **`useEffect`** roda a busca depois que a tela aparece. Ele roda de novo quando algo dentro de `[attempt]` muda.
- **`retry`** muda o `attempt`, e isso refaz a busca. É o que o botão "Tentar novamente" chama.
- **`isEffectActive`** evita atualizar a tela com uma resposta que chegou depois que o usuário já saiu dela.
- **`getApiErrorMessage`** transforma o erro em uma mensagem em português. O segundo parâmetro é usado quando não há mensagem melhor.

### 4.7. Use na tela

Agora a tela do passo 1 fica completa, com um bloco para cada situação:

```tsx
// src/modules/terminal/pages/ListarTerminaisPage.tsx
'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import TerminalTable from '@/modules/terminal/components/TerminalTable';
import { useTerminais } from '@/modules/terminal/hooks/useTerminais';
import {
  ErrorState,
  LoadingState,
} from '@/shared/components/feedback/Feedback';
import { Title } from '@/shared/components/layout/Title';
import { Button } from '@/shared/components/ui/button';

function ListarTerminaisPage() {
  const { state, retry } = useTerminais();

  return (
    <>
      <Title
        eyebrow="Operações"
        description="Consulte os terminais disponíveis para as cargas."
        actions={
          <Button asChild>
            <Link href="/terminais/novo">
              <Plus aria-hidden="true" />
              Novo terminal
            </Link>
          </Button>
        }
      >
        Terminais
      </Title>

      {state.kind === 'loading' && (
        <LoadingState>Carregando terminais...</LoadingState>
      )}
      {state.kind === 'error' && (
        <ErrorState message={state.message} onRetry={retry} />
      )}
      {state.kind === 'loaded' && <TerminalTable terminais={state.terminais} />}
    </>
  );
}

export default ListarTerminaisPage;
```

Para simplificar, o botão "Novo terminal" aparece aqui para todos. Em uma tela real, mostre-o só para quem pode cadastrar, com o `canManage` da [seção 3](#3-como-criar-uma-página): `actions={canManage && (<Button ...>)}`.

Falta só a `TerminalTable`, que criamos na próxima seção.

## 5. Como usar e criar componentes

### Primeiro, veja o que já existe

| Preciso de...                            | Use                                      | Onde fica em `src/shared/components` |
| ---------------------------------------- | ---------------------------------------- | ------------------------------------ |
| Título da página, com botões             | `Title`                                  | `layout/Title`                       |
| Logo do QuimiPort                        | `BrandLogo`                              | `layout/BrandLogo`                   |
| Botão                                    | `Button`                                 | `ui/button`                          |
| Campos de formulário                     | `Input`, `Textarea`, `Checkbox`, `Label` | `ui/input`, `ui/textarea`, ...       |
| Lista de opções                          | `NativeSelect`                           | `ui/native-select`                   |
| Caixa branca com conteúdo                | `Card`                                   | `ui/card`                            |
| Etiqueta de status                       | `Badge` com `statusStyles`               | `ui/badge`, `feedback/statusStyles`  |
| Tabela, com mensagem de lista vazia      | `DataTable`                              | `data-display/DataTable`             |
| Cartões de indicadores                   | `MetricGrid`                             | `data-display/MetricGrid`            |
| Aviso de carregando                      | `LoadingState`                           | `feedback/Feedback`                  |
| Erro ao carregar, com "Tentar novamente" | `ErrorState`                             | `feedback/Feedback`                  |
| Mensagem de sucesso ou erro              | `Feedback`                               | `feedback/Feedback`                  |
| Erro embaixo de um campo                 | `FieldError`                             | `feedback/Feedback`                  |
| Botão que pede confirmação               | `ConfirmButton`                          | `feedback/ConfirmButton`             |

Para ver as opções de um componente, segure `Ctrl` e clique no nome dele no VS Code. O bloco `interface ...Props` lista tudo o que ele aceita.

Para exibir a logo, use `<BrandLogo variant="horizontal" className="h-10" />` (`horizontal`, `vertical` ou `isolado`). Não referencie os arquivos de `public/` diretamente nem crie um `<img>` novo. Os originais em alta resolução ficam em `docs/brand/`.

Alguns usos do `Button`:

```tsx
<Button onClick={handleClick}>Salvar</Button>
<Button variant="outline">Cancelar</Button>
<Button pending={saving}>Salvar</Button> {/* desabilita e mostra o ícone girando */}

{/* Link com aparência de botão */}
<Button asChild>
  <Link href="/terminais/novo">Novo terminal</Link>
</Button>
```

### Onde criar um componente novo

```text
Só o meu módulo vai usar?
├── Sim → src/modules/<modulo>/components/
└── Não, outros módulos também → src/shared/components/
                                  ├── layout/        estrutura da página
                                  ├── data-display/  mostra dados
                                  └── feedback/      mensagens e confirmações
```

**Na dúvida, crie no módulo.** Mover para `shared` depois é fácil. Um componente que conhece regras de um assunto, como "filtro de cargas", fica no módulo desse assunto.

A pasta `shared/components/ui` é reservada para os componentes do shadcn. Para adicionar um que falta, rode `npx shadcn add <componente>` em vez de criar à mão.

### Exemplo: a tabela de terminais

Um componente recebe dados por **props**, os parâmetros da função. Descreva as props em uma `interface`:

```tsx
// src/modules/terminal/components/TerminalTable.tsx
import type { Terminal } from '@/modules/terminal/models/terminal';
import DataTable, {
  type DataTableColumn,
} from '@/shared/components/data-display/DataTable';
import { statusStyles } from '@/shared/components/feedback/statusStyles';
import { Badge } from '@/shared/components/ui/badge';

interface TerminalTableProps {
  terminais: Terminal[];
}

const columns: DataTableColumn<Terminal>[] = [
  { key: 'nome', header: 'Nome', render: (terminal) => terminal.nome },
  {
    key: 'cidade',
    header: 'Cidade',
    render: (terminal) => terminal.cidade || 'Não informada',
  },
  {
    key: 'status',
    header: 'Status',
    render: (terminal) => (
      <Badge
        variant="outline"
        className={
          terminal.status ? statusStyles.success : statusStyles.neutral
        }
      >
        {terminal.status ? 'Ativo' : 'Inativo'}
      </Badge>
    ),
  },
];

function TerminalTable({ terminais }: TerminalTableProps) {
  return (
    <DataTable
      title="Terminais cadastrados"
      rows={terminais}
      columns={columns}
      getRowKey={(terminal) => terminal.id}
      emptyMessage="Nenhum terminal cadastrado."
    />
  );
}

export default TerminalTable;
```

Cada item de `columns` é uma coluna, e `render` diz o que mostrar em cada linha.

Repare que a tabela não busca nada: ela só mostra o que recebe. **A tela cuida dos dados, e o componente cuida da aparência.**

Para um exemplo com busca, filtro, edição e exclusão, veja [`ProdutoQuimicoTable.tsx`](../src/modules/produtoQuimico/components/ProdutoQuimicoTable.tsx).

### Estilo com Tailwind

- Use as cores do tema, como `text-primary`, `text-muted-foreground`, `bg-card` e `border-border`, em vez de cores fixas como `#333`.
- O estilo sem prefixo vale para celular. `sm:` e `lg:` valem a partir de telas maiores: `flex flex-col sm:flex-row` empilha no celular e põe lado a lado no desktop.
- Para descobrir uma classe, pesquise na [documentação do Tailwind](https://tailwindcss.com/docs).

## 6. Como enviar um formulário

Dividimos em dois arquivos: o **formulário** cuida dos campos e dos erros, e a **página** decide o que fazer ao salvar. Assim, o mesmo formulário serve para cadastro e edição.

```tsx
// src/modules/terminal/components/TerminalForm.tsx
'use client';

import { useState, type FormEvent } from 'react';
import type { TerminalInput } from '@/modules/terminal/models/terminal';
import {
  Feedback,
  FieldError,
  getFieldA11yProps,
} from '@/shared/components/feedback/Feedback';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { normalizeApiError, type FieldErrors } from '@/shared/lib/apiErrors';

interface TerminalFormProps {
  onSubmit: (input: TerminalInput) => Promise<void>;
}

function TerminalForm({ onSubmit }: TerminalFormProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<keyof TerminalInput>
  >({});
  const nomeA11y = getFieldA11yProps('nome', fieldErrors.nome);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // impede o navegador de recarregar a página
    const formData = new FormData(event.currentTarget);
    const nome = String(formData.get('nome') ?? '').trim();
    const cidade = String(formData.get('cidade') ?? '').trim();

    setError('');
    setFieldErrors({});
    if (!nome) {
      setFieldErrors({ nome: 'Informe o nome do terminal.' });
      return;
    }

    setSaving(true);
    try {
      await onSubmit({ nome, cidade });
    } catch (error) {
      const apiError = normalizeApiError(error, {
        fallbackMessage: 'Não foi possível salvar o terminal.',
        knownFields: ['nome', 'cidade'],
      });
      setError(apiError.message);
      setFieldErrors(apiError.fieldErrors);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="max-w-3xl">
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <div className="space-y-2">
            <Label htmlFor="nome">Nome</Label>
            <Input id="nome" name="nome" {...nomeA11y.inputProps} />
            <FieldError id={nomeA11y.errorId} message={fieldErrors.nome} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cidade">Cidade</Label>
            <Input id="cidade" name="cidade" />
          </div>
          {error && <Feedback>{error}</Feedback>}
          <Button type="submit" pending={saving}>
            Salvar terminal
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default TerminalForm;
```

```tsx
// src/modules/terminal/pages/CriarTerminalPage.tsx
'use client';

import { useRouter } from 'next/navigation';
import TerminalForm from '@/modules/terminal/components/TerminalForm';
import type { TerminalInput } from '@/modules/terminal/models/terminal';
import { criarTerminal } from '@/modules/terminal/use-cases/criarTerminal';
import { Title } from '@/shared/components/layout/Title';

function CriarTerminalPage() {
  const router = useRouter();

  async function handleSubmit(input: TerminalInput) {
    await criarTerminal(input);
    router.push('/terminais');
  }

  return (
    <>
      <Title eyebrow="Terminais" description="Informe os dados do terminal.">
        Cadastrar terminal
      </Title>
      <TerminalForm onSubmit={handleSubmit} />
    </>
  );
}

export default CriarTerminalPage;
```

Pontos importantes:

- O `name` do `Input` é o nome usado em `formData.get('nome')`. Os dois precisam ser iguais.
- `pending={saving}` desabilita o botão enquanto salva e evita cadastro duplicado.
- O `router.push` vem depois do `await`. Se a API recusar, o código pula para o `catch` do formulário, a mensagem aparece e o usuário continua na tela com os campos preenchidos.
- `normalizeApiError` separa a mensagem geral (`message`) dos erros de cada campo (`fieldErrors`).

Na edição, o formulário também recebe os valores atuais. Veja `initialValue` em [`ProdutoQuimicoForm.tsx`](../src/modules/produtoQuimico/components/ProdutoQuimicoForm.tsx) e [`EditarProdutoQuimicoPage.tsx`](../src/modules/produtoQuimico/pages/EditarProdutoQuimicoPage.tsx).

Para excluir ou inativar, use o `ConfirmButton`, que pede confirmação antes de executar.

## 7. Problemas comuns

Quando uma requisição não funciona, abra o navegador, aperte `F12` e vá na aba **Network** (Rede). Clique na requisição para ver o endereço, o status e a resposta da API.

| O que aparece                                       | Causa provável e solução                                                                                       |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| "Não foi possível conectar à API"                   | O backend está desligado ou a porta do `.env` está errada. Depois de mudar o `.env`, reinicie o `npm run dev`. |
| Status `400`                                        | Algum campo foi enviado errado. A resposta da API diz qual. Compare com o DTO do backend.                      |
| Status `401` ou volta para o login                  | A sessão acabou. Faça login de novo.                                                                           |
| Status `403` ou "acesso negado"                     | Seu perfil não tem permissão. Teste com outro usuário.                                                         |
| Status `404` na API                                 | O endereço em `routes` está errado ou o registro não existe.                                                   |
| Página não encontrada no site                       | O arquivo não se chama `page.tsx` ou está na pasta errada.                                                     |
| Erro citando `useState` ou "Client Component"       | Falta `'use client'` na primeira linha do arquivo.                                                             |
| A requisição se repete sem parar                    | O `useEffect` está sem a lista `[]` no final ou com um valor que muda a cada renderização.                     |
| Cada requisição aparece duas vezes em `npm run dev` | É normal: em desenvolvimento, o React executa os efeitos duas vezes de propósito.                              |
| `Cannot find module '@/...'`                        | O caminho está errado. Maiúsculas e minúsculas precisam ser idênticas às do arquivo.                           |

Travou por mais de 30 minutos? Chame alguém do time e conte o que tentou, qual erro apareceu e o que a aba Network mostra.

## 8. Checklist da task

**Antes de começar**

- [ ] Vi se já existem `routes`, `dtos`, services e componentes que eu possa usar.
- [ ] Achei a tela mais parecida em `produtoQuimico` para usar de referência.

**A tela**

- [ ] O `page.tsx` só chama a tela do módulo.
- [ ] A tela mostra carregamento, erro e lista vazia, cada um com a sua mensagem.
- [ ] Os botões de salvar ficam desabilitados durante o envio.
- [ ] Testei com os perfis Administrador, Operador e Despachante.
- [ ] Testei no celular (`F12` e o ícone de celular) e no desktop.

**Antes do PR**

```bash
npm run format
npm run lint
npm run typecheck
npm run build
```

Os quatro precisam passar. Depois, siga o [CONTRIBUTING](../CONTRIBUTING.md) para abrir o PR.
