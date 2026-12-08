# Guia de Contribuição — QuimiPort Frontend

Este guia define o fluxo de trabalho do time (`FIAP-Time-3`) para manter a branch `main` sempre estável e permitir desenvolvimento paralelo com mínimo de conflitos.

## Fluxo de Branches

- **`main`**: código pronto para entrega/produção. **Commits e pushes diretos são bloqueados.** Recebe alterações apenas via Pull Request a partir de `dev`.
- **`dev`**: branch de integração contínua do time. **Commits e pushes diretos são bloqueados.** Recebe features e correções via Pull Request.
- **Branches de trabalho** (sempre criadas a partir de `dev`):
  - `feat/<numero-da-issue>-descricao-curta` (ex.: `feat/5-listagem-cargas`)
  - `fix/<numero-da-issue>-descricao-curta` (ex.: `fix/2-permissao-despachante`)
  - `docs/<numero-da-issue>-descricao-curta` (ex.: `docs/14-readme-fase3`)
  - `chore/<numero-da-issue>-descricao-curta` (ex.: `chore/12-setup-vitest`)

### Passo a passo para trabalhar em uma Issue

1. Escolha uma issue aberta sem responsável (_Assignee_) e atribua a si mesmo no GitHub.
2. Atualize sua branch `dev` local e crie sua branch de trabalho:
   ```bash
   git checkout dev
   git pull origin dev
   git checkout -b feat/<numero>-<slug>
   ```
3. Desenvolva respeitando os módulos/arquivos combinados na issue para evitar conflitos com o restante do time.
4. Antes de abrir o PR, valide localmente:
   ```bash
   npm run format:check
   npm run lint
   npm run typecheck
   npm run build
   ```
5. Envie a branch e abra um **Pull Request para `dev`** preenchendo o template e referenciando a issue (`Closes #<numero>`).
6. Aguarde o CI ficar verde e pelo menos **1 aprovação** de outro integrante do time antes de fazer o merge.
7. Ao final de cada sprint/marco, abra um **Pull Request de `dev` para `main`** após validar os fluxos integrados.

## Proteções Automatizadas

### Hooks Locais (Husky)

Ao rodar `npm install`, o Husky é configurado automaticamente (`"prepare": "husky"`):

- **`pre-commit`**: bloqueia commits diretos em `main` e `dev`, além de rodar `prettier --check` e `eslint` nos arquivos modificados (_staged_).
- **`pre-push`**: bloqueia `git push` direto para `main` e `dev`.

### CI (GitHub Actions)

Todo Pull Request para `dev` ou `main` executa automaticamente o workflow `.github/workflows/frontend.yml`:

- **Lint, Typecheck and Build**: `npm ci`, `format:check`, `lint`, `typecheck` e `build`.
- **Build and Test Docker Compose**: sobe o container e verifica `/`, `/login` e `/health`.

### Proteção Remota no GitHub (Rulesets / Branch Protection)

> **Nota sobre plano GitHub da organização `FIAP-Time-3`**: a organização está no plano _GitHub Free_, que habilita _Branch Protection / Rulesets_ em repositórios **públicos** (ou privados com GitHub Team). Assim que o repositório estiver público, ative a proteção nas branches `main` e `dev` exigindo Pull Request, 1 aprovação, conversas resolvidas, status checks (`Lint, Typecheck and Build` e `Build and Test Docker Compose`) e bloqueando force push e exclusão de branch.

## Convenção de Commits

Utilize [Conventional Commits](https://www.conventionalcommits.org/):

- `feat: adiciona listagem paginada de cargas químicas`
- `fix: oculta ações de edição para despachante no detalhe do produto`
- `docs: atualiza README com arquitetura e setup integrado`
- `test: adiciona testes de permissões por perfil`
- `refactor: extrai componente de transições de status`
- `chore: configura hooks do husky e templates de PR`
