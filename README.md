# ClinicFly

Sistema web para gestão de clínica médica, organizado como um monorepo com **API REST** e **SPA React**. A aplicação cobre autenticação com papéis, cadastro de usuários, pacientes e médicos, agenda de consultas com controle de conflitos e prontuários médicos.

> Projeto em desenvolvimento ativo. Esta documentação descreve o estado atual do código.

## Índice

- [Visão geral](#visão-geral)
- [Principais recursos](#principais-recursos)
- [Stack tecnológica](#stack-tecnológica)
- [Arquitetura](#arquitetura)
- [Estrutura do monorepo](#estrutura-do-monorepo)
- [Requisitos](#requisitos)
- [Início rápido](#início-rápido)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Banco de dados](#banco-de-dados)
- [Autenticação e permissões](#autenticação-e-permissões)
- [Qualidade e CI](#qualidade-e-ci)
- [Documentação dos aplicativos](#documentação-dos-aplicativos)
- [Convenções de desenvolvimento](#convenções-de-desenvolvimento)
- [Solução de problemas](#solução-de-problemas)
- [Evoluções planejadas](#evoluções-planejadas)

## Visão geral

O ClinicFly é dividido em dois aplicativos independentes:

| Aplicativo                       | Responsabilidade                                                     | Porta padrão |
| -------------------------------- | -------------------------------------------------------------------- | ------------ |
| [`apps/api`](apps/api/README.md) | API REST, regras de negócio, autenticação, persistência e migrations | `3000`       |
| [`apps/web`](apps/web/README.md) | Interface web (SPA) consumindo a API                                 | `5173`       |

O monorepo usa **npm workspaces**, portanto as dependências são instaladas uma única vez na raiz.

## Principais recursos

- **Autenticação JWT** com login por e-mail e senha.
- **Controle de acesso baseado em papéis (RBAC)**: `ADMIN`, `RECEPTIONIST` e `DOCTOR`.
- **Gestão de usuários** com proteção contra autoexclusão e remoção do último administrador.
- **Cadastro de pacientes** com validação de CPF, e-mail, telefone e data de nascimento.
- **Cadastro de médicos** com CRM, especialidade, status ativo/inativo e vínculo opcional a um usuário de login.
- **Agenda de consultas** com filtros por data, período, médico, paciente e status.
- **Validação de conflito de horário** por médico, impedindo agendamentos sobrepostos.
- **Prontuários médicos** vinculados a um agendamento, com acesso restrito ao médico responsável.
- **Interface responsiva** construída com Material UI, formulários validados com Zod e cache de dados com TanStack Query.
- **Segurança da API** com Helmet, CORS restrito, rate limiting, limite de payload e sanitização de entrada.

## Stack tecnológica

| Camada         | Tecnologias                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| API            | Node.js, TypeScript, Express 5, Sequelize 6, PostgreSQL, Zod, JWT, bcrypt, Vitest, tsup                    |
| Web            | React 19, TypeScript, Vite 8, React Router 7, Material UI 9, TanStack Query 5, Axios, React Hook Form, Zod |
| Infraestrutura | Docker Compose (PostgreSQL 17), GitHub Actions                                                             |
| Qualidade      | ESLint 9, Prettier, TypeScript estrito                                                                     |

## Arquitetura

```mermaid
flowchart LR
  Browser[Navegador] -->|HTTP| Web[Web SPA<br/>React + Vite :5173]
  Web -->|/api em desenvolvimento<br/>proxy Vite| API[API REST<br/>Express :3000]
  Web -.->|produção: VITE_API_URL| API
  API -->|Sequelize| DB[(PostgreSQL 17<br/>:5432)]
```

- Em **desenvolvimento**, o Vite faz proxy de `/api` para `http://localhost:3000` e remove o prefixo antes de encaminhar a requisição.
- Em **produção**, o build do front deve receber `VITE_API_URL` apontando para a URL pública da API, e a API deve permitir a origem do front em `CORS_ORIGIN`.
- A API não usa prefixo global (`/api`); os endpoints são expostos diretamente na raiz, como `GET /patients` e `POST /login`.

## Estrutura do monorepo

```text
clinicfly/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── modules/          # auth, users, patients, doctors, appointments, medical-records
│   │   │   └── shared/           # config, banco, middlewares, erros e tipos
│   │   ├── .env.example
│   │   └── README.md
│   └── web/
│       ├── src/
│       │   ├── app/              # bootstrap, providers, layouts e rotas
│       │   ├── features/         # módulos de negócio
│       │   ├── shared/           # API client, roteamento, tema e utilitários
│       │   └── pages/            # home e 404
│       └── README.md
├── .github/workflows/ci.yml
├── docker-compose.yml
├── eslint.config.js
├── package.json
└── README.md
```

## Requisitos

- **Node.js 22+** (versão usada na CI)
- **npm 10+**
- **PostgreSQL 17** local ou via Docker
- **Docker e Docker Compose** (opcional, recomendado para o banco)

## Início rápido

Na raiz do repositório:

```bash
# 1. Instale as dependências de todos os workspaces
npm install

# 2. Crie o arquivo de ambiente da API
cp apps/api/.env.example apps/api/.env

# 3. Ajuste DATABASE_URL e demais variáveis em apps/api/.env
#    Com o Docker Compose deste repositório, use:
#    DATABASE_URL=postgres://postgres:postgres@localhost:5432/clinicfly

# 4. Suba o PostgreSQL
npm run db:up

# 5. Aplique as migrations
npm run db:migrate --workspace=api

# 6. Crie o primeiro administrador
npm run db:seed:admin --workspace=api
```

Depois, inicie os dois aplicativos em terminais separados:

```bash
# Terminal 1 — API em http://localhost:3000
npm run dev --workspace=api

# Terminal 2 — Web em http://localhost:5173
npm run dev --workspace=web
```

Acesse [http://localhost:5173](http://localhost:5173) e entre com o usuário administrador definido em `ADMIN_EMAIL` e `ADMIN_PASSWORD`.

O front usa `/api` como base URL padrão apenas quando `VITE_API_URL` não está definido. Em desenvolvimento, crie opcionalmente `apps/web/.env` com:

```bash
VITE_API_URL=/api
```

## Variáveis de ambiente

### API (`apps/api/.env`)

| Variável         | Obrigatória      | Padrão                  | Descrição                                       |
| ---------------- | ---------------- | ----------------------- | ----------------------------------------------- |
| `DATABASE_URL`   | Sim              | —                       | String de conexão do PostgreSQL                 |
| `JWT_SECRET`     | Sim              | —                       | Segredo usado para assinar e validar tokens JWT |
| `JWT_EXPIRES_IN` | Não              | `1h`                    | Validade do token (ex.: `1h`, `7d`)             |
| `CORS_ORIGIN`    | Não              | `http://localhost:5173` | Origem permitida no CORS                        |
| `PORT`           | Não              | `3000`                  | Porta HTTP da API                               |
| `TRUST_PROXY`    | Não              | —                       | Hops de proxy confiáveis (ex.: `1`)             |
| `ADMIN_NAME`     | Sim, para o seed | —                       | Nome do administrador inicial                   |
| `ADMIN_EMAIL`    | Sim, para o seed | —                       | E-mail do administrador inicial                 |
| `ADMIN_PASSWORD` | Sim, para o seed | —                       | Senha do administrador inicial                  |

> A API usa `PORT` (padrão `3000`). Em produção atrás de um proxy reverso, configure `TRUST_PROXY` para o rate limit usar o IP real do cliente.

### Web (`apps/web/.env`)

| Variável       | Obrigatória | Padrão | Descrição                        |
| -------------- | ----------- | ------ | -------------------------------- |
| `VITE_API_URL` | Não         | `/api` | URL base da API usada pelo Axios |

> Variáveis `VITE_*` são incorporadas no momento do build. Para produção, defina `VITE_API_URL` antes de executar `npm run build --workspace=web`.

## Scripts

### Raiz do monorepo

| Comando                | Descrição                                                      |
| ---------------------- | -------------------------------------------------------------- |
| `npm install`          | Instala dependências de todos os workspaces                    |
| `npm run lint`         | Executa o ESLint em todo o repositório                         |
| `npm run typecheck`    | Executa a checagem de tipos em todos os workspaces             |
| `npm run format`       | Formata os arquivos com Prettier                               |
| `npm run format:check` | Verifica a formatação sem alterar arquivos                     |
| `npm run build`        | Compila API e Web                                              |
| `npm run dev`          | Sobe API e Web em paralelo                                     |
| `npm run dev:api`      | Sobe somente a API em modo watch                               |
| `npm run dev:web`      | Sobe somente o Web (Vite)                                      |
| `npm test`             | Executa os testes disponíveis nos workspaces (atualmente, API) |
| `npm run db:up`        | Sobe o PostgreSQL via Docker Compose                           |
| `npm run db:down`      | Derruba os containers                                          |
| `npm run db:logs`      | Acompanha os logs do PostgreSQL                                |

### API

```bash
npm run dev --workspace=api
npm run build --workspace=api
npm start --workspace=api
npm run typecheck --workspace=api
npm run test:run --workspace=api
```

### Web

```bash
npm run dev --workspace=web
npm run build --workspace=web
npm run preview --workspace=web
npm run typecheck --workspace=web
npm run lint --workspace=web
```

Consulte os READMEs de cada aplicativo para a lista completa de scripts e detalhes de implementação.

## Banco de dados

O `docker-compose.yml` sobe um PostgreSQL 17 com:

| Configuração | Valor           |
| ------------ | --------------- |
| Usuário      | `postgres`      |
| Senha        | `postgres`      |
| Banco        | `clinicfly`     |
| Porta        | `5432`          |
| Volume       | `postgres_data` |

O modelo de domínio atual é composto por:

- `users`: usuários de acesso, com papel `ADMIN`, `RECEPTIONIST` ou `DOCTOR`.
- `patients`: pacientes da clínica.
- `doctors`: profissionais médicos; podem estar vinculados a um usuário (`userId`) e possuem status ativo/inativo.
- `appointments`: consultas agendadas para um paciente e um médico.
- `medical_records`: prontuários, com relação 1:1 com um agendamento.

```mermaid
erDiagram
  USERS ||--o| DOCTORS : "perfil médico"
  PATIENTS ||--o{ APPOINTMENTS : "possui"
  DOCTORS ||--o{ APPOINTMENTS : "atende"
  PATIENTS ||--o{ MEDICAL_RECORDS : "possui"
  DOCTORS ||--o{ MEDICAL_RECORDS : "registra"
  APPOINTMENTS ||--o| MEDICAL_RECORDS : "gera"
```

As migrations ficam em `apps/api/src/shared/database/migrations` e são aplicadas via Sequelize CLI. Detalhes e exemplos estão no [README da API](apps/api/README.md).

## Autenticação e permissões

1. O usuário faz `POST /login` com e-mail e senha.
2. A API valida a senha com bcrypt e retorna `{ user, token }`.
3. O front armazena a sessão em `localStorage` e envia o token em `Authorization: Bearer <token>`.
4. A API valida o JWT e confirma no banco se o usuário, o papel e o vínculo médico continuam válidos.
5. Em respostas `401`, o front limpa a sessão e redireciona para `/login`.

### Matriz de permissões

| Recurso      | `ADMIN`            | `RECEPTIONIST` | `DOCTOR`                                                 |
| ------------ | ------------------ | -------------- | -------------------------------------------------------- |
| Usuários     | CRUD               | —              | —                                                        |
| Pacientes    | CRUD               | CRUD           | Leitura                                                  |
| Médicos      | CRUD + desativação | —              | —                                                        |
| Agendamentos | CRUD               | CRUD           | Leitura dos próprios + atualização de `status` e `notes` |
| Prontuários  | —                  | —              | CRUD dos próprios                                        |

> Um usuário `DOCTOR` precisa estar vinculado a um cadastro em `doctors` para acessar agenda e prontuários. O vínculo é feito por um `ADMIN` no cadastro do médico.

## Qualidade e CI

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) executa em `push` e `pull_request` para a branch `main`:

1. **Lint** com ESLint.
2. **Typecheck** em todos os workspaces.
3. **Testes** com um serviço PostgreSQL 17.
4. **Build** da API e do Web, após os jobs anteriores passarem.

Para reproduzir localmente:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run format:check
```

## Documentação dos aplicativos

- [API — `apps/api/README.md`](apps/api/README.md): configuração, endpoints, contratos, regras de negócio, banco de dados e permissões.
- [Web — `apps/web/README.md`](apps/web/README.md): arquitetura do front, rotas, fluxo de sessão, módulos, formulários e build.

## Convenções de desenvolvimento

- **TypeScript estrito** na API e no Web.
- **ESLint + Prettier** como padrão de estilo (`singleQuote`, `semi`, `trailingComma: all`).
- **Zod** para validação de entrada na API e nos formulários do front.
- **Camadas explícitas na API**: rota → controller → service → repository → model.
- **Organização por feature no Web**: `api`, `hooks`, `components`, `pages`, `schemas` e `types`.
- **Mensagens de erro em português** para o usuário final.
- **Sem registro público**: o primeiro administrador é criado pelo seed.

## Solução de problemas

| Sintoma                                            | Causa provável                                      | Solução                                                                          |
| -------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------- |
| `DATABASE_URL environment variable is not defined` | `.env` ausente ou incompleto                        | Crie `apps/api/.env` a partir de `.env.example`                                  |
| Erro de conexão com o banco                        | PostgreSQL não está rodando                         | Execute `npm run db:up` e confira `npm run db:logs`                              |
| Tabelas inexistentes                               | Migrations não aplicadas                            | Execute `npm run db:migrate --workspace=api`                                     |
| Não consigo fazer login                            | Seed não executado ou credenciais erradas           | Execute `npm run db:seed:admin --workspace=api` e confira as variáveis `ADMIN_*` |
| Erro de CORS no navegador                          | Origem do front diferente de `CORS_ORIGIN`          | Ajuste `CORS_ORIGIN` na API                                                      |
| Front recebe `404` em `/api/...`                   | API não está na porta `3000` ou proxy indisponível  | Inicie `npm run dev --workspace=api`                                             |
| Médico sem acesso à agenda                         | Usuário `DOCTOR` sem vínculo com cadastro de médico | Vincule o usuário ao médico via `PATCH /doctors/:id` com `{ "userId": <id> }`    |

## Evoluções planejadas

- Paginação e busca server-side nas listagens.
- Documentação OpenAPI/Swagger para a API.
- Refresh token e revogação centralizada de sessão.
- Auditoria de alterações em prontuários e agendamentos.
- Ampliação da suíte de testes automatizados.
