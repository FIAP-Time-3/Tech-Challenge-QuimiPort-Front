<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Guia do frontend (QuimiPort)

Antes de criar ou alterar páginas, componentes, hooks, services ou requisições à API, leia [docs/guia-frontend.md](docs/guia-frontend.md). Ele define:

- onde cada arquivo fica (`src/app`, `src/modules/<modulo>`, `src/infrastructure/backend`, `src/shared`);
- a sequência de camadas para uma requisição: DTO → routes → model → service → use-case → hook → tela;
- como usar e criar componentes, e quando colocar um componente em `modules` ou em `shared`;
- o padrão de formulários, estados de carregamento e erro, e o controle de acesso por perfil com `ProtectedRoute`.

Siga os exemplos e as convenções de nomes desse guia, usando `@/` nos imports e o módulo `produtoQuimico` como referência. Não crie um cliente HTTP novo: use `api` de `src/infrastructure/backend/api.ts`.
