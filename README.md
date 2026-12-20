<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/logo-vertical-claro.png" />
  <img src="public/logo-vertical.png" alt="QuimiPort - Gestão de cargas químicas" width="340" />
</picture>

<br />

**Front-end do QuimiPort: gerenciamento de cargas químicas em um contexto portuário, inspirado nas operações do Porto de Santos.**

<p>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Docker-pronto-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
</p>

<p>
  <a href="#instalação-e-execução">Começar</a> ·
  <a href="#execução-com-docker">Docker</a> ·
  <a href="docs/guia-frontend.md">Guia do frontend</a> ·
  <a href="CONTRIBUTING.md">Contribuindo</a>
</p>

<sub>Tech Challenge · Fase 3 · PósTech Full Stack Development (FIAP) · Time 3</sub>

</div>

---

## Sobre o projeto

O QuimiPort ajuda a controlar cargas e produtos químicos com **rastreabilidade**, **controle de documentação obrigatória** e **classificação de risco** antes da liberação e da movimentação. Este repositório contém a interface web, que consome a API do backend (repositório `Tech-Challenge-QuimiPort`).

| Perfil            | O que faz                                                                      |
| ----------------- | ------------------------------------------------------------------------------ |
| **Administrador** | Gerencia administradores, operadores e despachantes; cadastra e edita produtos |
| **Operador**      | Gerencia despachantes; cadastra e edita produtos                               |
| **Despachante**   | Consulta produtos e a visão geral, sem ações de alteração                      |

**Principais recursos:** autenticação com token (JWT) e renovação automática, rotas protegidas por perfil, dashboard de indicadores, gestão de produtos químicos, configuração inicial do administrador (`/first-access`) e interface responsiva.

## Conteúdo

- [Requisitos](#requisitos)
- [Instalação e execução](#instalação-e-execução)
- [Execução com Docker](#execução-com-docker)
- [Verificações locais e CI](#verificações-locais-e-ci)
- [Interface](#interface)
- [Convenções do código](#convenções-do-código)

## Requisitos

- Node.js 24 (versão indicada no arquivo `.nvmrc`)
- npm
- Backend do QuimiPort em execução (repositório `Tech-Challenge-QuimiPort`)

## Instalação e execução

Na raiz do repositório:

```bash
npm install
cp .env.example .env
npm run dev
```

As telas usam a API por meio das rotas e dos DTOs em
`src/infrastructure/backend`. O login carrega o usuário em `/me`; o refresh
renova os tokens e atualiza esse perfil. Sem administrador ativo, `/login`
redireciona para `/first-access`, que apresenta o formulário de configuração
inicial. A página `/health` é pública.

O arquivo `.env` configura a API local em `http://localhost:3010/api` (porta
padrão do backend rodando via `npm run start:dev`). Se o backend estiver
rodando via Docker Compose na porta `3000`, altere `NEXT_PUBLIC_API_URL` para
`http://localhost:3000/api` e reinicie o servidor do Next.js.

Por padrão, o Next.js disponibiliza a aplicação em http://localhost:3000.

## Execução com Docker

Com o backend em execução (por padrão via Docker Compose na porta `3000`), suba
o frontend na raiz deste repositório:

```bash
docker compose up -d --build
```

Se o backend estiver rodando localmente em Node (porta `3010`), informe o
endereço do upstream ao subir o container:

```bash
API_UPSTREAM=http://host.docker.internal:3010 docker compose up -d --build
```

O frontend fica em http://localhost:8080. O servidor standalone do Next.js serve
as rotas do App Router e encaminha `/api/` (via `src/app/api/[...path]/route.ts`)
para a API definida em `API_UPSTREAM`. Na imagem Docker, `NEXT_PUBLIC_API_URL` é
definida como `/api` durante o build.

## Verificações locais e CI

```bash
npm run build
npm run lint
npm run typecheck
npm run format:check
```

## Interface

O roteamento utiliza o Next.js App Router em `src/app/`. Tailwind CSS v4 e
shadcn/ui estão inicializados com o preset Nova e primitives Radix. Para
adicionar um componente shadcn futuramente, execute `npx shadcn add <componente>`
na raiz do repositório.

### Identidade visual

<p align="center">
  <img src="public/logo-horizontal.png" alt="Logo QuimiPort - Gestão de cargas químicas" width="420" />
</p>

Os arquivos de marca ficam em `public/` (otimizados, com fundo transparente) e
os originais em `docs/brand/`.

| Arquivo                                                                    | Uso                                                |
| -------------------------------------------------------------------------- | -------------------------------------------------- |
| `public/logo-horizontal.png`                                               | Menu lateral, login e cabeçalhos                   |
| `public/logo-vertical.png`                                                 | Cartões de compartilhamento (Open Graph / Twitter) |
| `public/logo-isolado.png`                                                  | Ícone sem texto, para espaços pequenos             |
| `public/favicon.png`, `src/app/favicon.ico`, `public/apple-touch-icon.png` | Ícone da aba e atalho no celular                   |

Use o componente `BrandLogo`
(`src/shared/components/layout/BrandLogo.tsx`) para exibir a logo na interface.
Os metadados (título, ícones e Open Graph) ficam em `src/app/layout.tsx`. Para
que o link compartilhado traga a imagem com endereço absoluto, defina
`NEXT_PUBLIC_SITE_URL` (opcional; o padrão é
`https://tech-challenge-quimi-port-front.vercel.app`). A imagem de
pré-visualização para WhatsApp, Slack e redes sociais é `public/og-quimiport.png`
(1200×630).

## Convenções do código

- Componentes e páginas: `PascalCase.tsx`, como `ProdutoQuimicoForm.tsx`.
- Arquivos especiais do App Router em `src/app/`: convenção do Next.js
  (`layout.tsx`, `page.tsx`, `not-found.tsx`, `route.ts`).
- Hooks: `useNome.ts`, na pasta `hooks`, como `useCurrentUser.ts`.
- Serviços: `camelCase.service.ts`; armazenamento: `camelCase.storage.ts`.
- Rotas da API: `camelCase.routes.ts`; contratos: `camelCase.dtos.ts`.
- Modelos: `camelCase.ts`. Use o nome do domínio do backend, como
  `produtoQuimico`, `cargaQuimica` e `user`.
- Casos de uso: um arquivo por ação, com o mesmo nome da função exportada,
  como `criarProdutoQuimico.ts`. As ações dos domínios em português seguem
  essa nomenclatura; contratos HTTP mantêm os nomes exigidos pelo backend.
- Os imports devem respeitar exatamente as letras maiúsculas e minúsculas
  do arquivo. As quebras de linha seguem o `.gitattributes` da raiz.

As rotas autenticadas ficam sob o grupo `src/app/(protected)/layout.tsx`, que
aplica `ProtectedRoute` e `AppLayout`. O layout fornece sidebar, header, rodapé
e `MainContent`. Cada página usa `Title` para o título, descrição e ações, sem
duplicar a estrutura do layout. Os estados de carregamento, erro e lista vazia
devem ser apresentados separadamente; navegue após uma alteração somente quando
a API confirmar seu sucesso.

Ao gerar componentes de UI, ajuste os nomes dos arquivos e imports ao padrão
`PascalCase` adotado no projeto.
