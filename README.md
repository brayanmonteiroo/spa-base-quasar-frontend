# spa-base-quasar-frontend

SPA base em Quasar (Vue 3 + Vite + TypeScript), rodando **somente em Docker** no desenvolvimento.

Backend API (repositório separado): Laravel em `http://localhost:8097`.

## Pré-requisitos

- Docker + Docker Compose
- Git
- Backend Laravel rodando em `:8097`

Não é necessário Node/npm no host para o fluxo diário.

## Portas (dev)

| Serviço           | Host                  |
| ----------------- | --------------------- |
| Quasar (Vite/HMR) | http://localhost:9020 |
| API (outro repo)  | http://localhost:8097 |

## Instalação passo a passo

### 1. Clonar

```bash
git clone git@github.com:brayanmonteiroo/spa-base-quasar-frontend.git
cd spa-base-quasar-frontend
```

### 2. Ambiente

```bash
cp .env.example .env
```

`VITE_API_URL=http://localhost:8097` (URL do browser, não o nome do container).

### 3. Subir o container

```bash
docker compose -f compose.dev.yaml up --build -d
```

### 4. Verificar

Abra http://localhost:9020 — a rota `/` é o login.

Login admin (após `db:seed` no backend):

- E-mail: `admin@spa-base.test`
- Senha: `password`

Com Compose Watch (sync de arquivos):

```bash
docker compose -f compose.dev.yaml watch
```

## Rotas da SPA

Rotas por arquivo (`build.filenameBasedRouting: true`) em `src/pages/`.
Layouts são páginas-pai (`index.vue`, `admin.vue`) com `<router-view />`.

| Rota                    | Acesso           |
| ----------------------- | ---------------- |
| `/`                     | Login (guest)    |
| `/forgot-password`      | Recuperar senha  |
| `/reset-password`       | Redefinir senha  |
| `/admin/dashboard`      | Autenticado      |
| `/admin/users`          | CRUD de usuários |
| `/admin/users/create`   | Criar usuário    |
| `/admin/users/:id/edit` | Editar usuário   |

Guards: guest autenticado → `/admin/dashboard`; `/admin/*` sem sessão → `/`.
Em produção, o host precisa fallback para `index.html` (history mode).

## Auth (Axios + Sanctum + Pinia)

- Pinia via `src/stores/index.ts` (`defineStore` de `#q-app`)
- Boots: `auth`, `dark` em `quasar.config.ts`
- Axios em `@/boot/axios` (`withCredentials` + `withXSRFToken`)
- Store `src/stores/auth.ts`: CSRF, login, logout, `fetchUser`
- Interceptor: `401`/`419` limpa sessão e redireciona para login

## Comandos úteis

```bash
# Logs
docker compose -f compose.dev.yaml logs -f

# Shell no container
docker compose -f compose.dev.yaml exec quasar sh

# Lint (formata + oxlint --fix) / typecheck
docker compose -f compose.dev.yaml exec quasar npm run lint
docker compose -f compose.dev.yaml exec quasar npm run typecheck

# Parar
docker compose -f compose.dev.yaml down
```

## Lint, typecheck, test e CI

Checagem completa (mesmo pipeline do GitHub Actions) — preferir o **container** (Node **24**, igual ao Actions):

```bash
# No container (recomendado)
docker compose -f compose.dev.yaml exec quasar npm run ci:check

# Host com Node 24 (ou 22.12+)
npm ci
npm run ci:check
```

Scripts npm:

| Script               | O que faz                                               |
| -------------------- | ------------------------------------------------------- |
| `npm run audit`      | `npm audit --audit-level=high`                          |
| `npm run lint`       | oxfmt (escreve) + oxlint `--fix`                        |
| `npm run lint:check` | oxfmt `--check` + oxlint (não altera)                   |
| `npm run typecheck`  | `vue-tsc --noEmit`                                      |
| `npm run test`       | Vitest (`vitest run`)                                   |
| `npm run test:watch` | Vitest em watch                                         |
| `npm run build`      | `quasar build`                                          |
| `npm run ci:check`   | `audit` + `lint:check` + `typecheck` + `test` + `build` |

Testes unitários usam a AE oficial `@quasar/testing-unit-vitest` (config derivada do `quasar.config.ts`). Arquivos em `test/vitest/__tests__/`.

### GitHub Actions

Workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml): em push/PR para `main`/`master`, Node **24**, `npm ci` e `npm run ci:check` (idêntico ao gate local).

## Estrutura Docker

```text
compose.dev.yaml          # na raiz
.dockerignore
docker/
└── development/
    └── Dockerfile
```

`devServer` em `quasar.config.ts`: host `0.0.0.0`, porta `9020`, polling (HMR estável com volume Docker).

## Stack

- Quasar 2 + `@quasar/app-vite` v3
- Vue 3 Composition API (`<script setup>`)
- TypeScript 6 (strict + vueShim)
- Filename-based routing (Vue Router 5)
- Axios + Pinia (auth SPA; Pinia via `stores/index.ts`)
- Vitest via `@quasar/testing-unit-vitest`
- oxlint + oxfmt
- Node **24** no Docker e no CI

## Assistentes de IA (Quasar)

Skills oficiais em `.agents/skills/` (lock em `skills-lock.json`), via
[`quasarframework/agent-skills`](https://github.com/quasarframework/agent-skills).

MCP `@quasar/mcp` (docs + API dos pacotes instalados no projeto):

- Cursor: `.cursor/mcp.json`
- VS Code / Copilot: `.vscode/mcp.json`

No monorepo, a raiz também tem `.cursor/mcp.json` com `--project spa-base-quasar-frontend`.
Após clonar, reinicie o cliente MCP se o servidor Quasar não aparecer.

## Observações

- Não versionar `.env` (já no `.gitignore`).
- `VITE_API_URL` é lido no browser — use a URL do host (`localhost:8097`).
