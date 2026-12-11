# ClinicFly Web

Interface web do ClinicFly, uma SPA em React para operação da clínica médica. Consome a API REST do monorepo e adapta navegação, ações e formulários ao papel do usuário autenticado.

- [README principal](../../README.md)
- [Documentação da API](../api/README.md)

## Índice

- [Visão geral](#visão-geral)
- [Stack](#stack)
- [Requisitos](#requisitos)
- [Configuração](#configuração)
- [Execução](#execução)
- [Scripts](#scripts)
- [Arquitetura](#arquitetura)
- [Rotas e controle de acesso](#rotas-e-controle-de-acesso)
- [Módulos da aplicação](#módulos-da-aplicação)
- [Sessão e autenticação](#sessão-e-autenticação)
- [Camada de API](#camada-de-api)
- [Formulários e validação](#formulários-e-validação)
- [Interface e tema](#interface-e-tema)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Build e deploy](#build-e-deploy)
- [Qualidade e CI](#qualidade-e-ci)
- [Solução de problemas](#solução-de-problemas)
- [Limitações atuais](#limitações-atuais)

## Visão geral

O front é uma aplicação **React 19 + TypeScript + Vite** organizada por **features de negócio**. Cada módulo concentra suas próprias rotas, tipos, schemas, chamadas HTTP, hooks de dados, componentes e páginas.

Principais características:

- Rotas declarativas com `createBrowserRouter` e carregamento lazy por página.
- Proteção de rotas por autenticação e papel.
- Sessão persistida em `localStorage` e sincronizada com o cache do TanStack Query.
- Formulários com React Hook Form + Zod.
- Feedback de erros da API por campo e por mensagem geral.
- Layout responsivo com Material UI.
- Proxy de desenvolvimento para a API em `/api`.

## Stack

| Item               | Tecnologia              |
| ------------------ | ----------------------- |
| Runtime            | Navegador moderno       |
| Biblioteca         | React 19                |
| Build              | Vite 8                  |
| Linguagem          | TypeScript              |
| Roteamento         | React Router 7          |
| UI                 | Material UI 9 + Emotion |
| Estado de servidor | TanStack Query 5        |
| HTTP               | Axios                   |
| Formulários        | React Hook Form 7       |
| Validação          | Zod 4                   |
| Ícones             | MUI Icons               |

## Requisitos

- Node.js 22+
- npm 10+
- API do ClinicFly em execução para login e carregamento dos dados

## Configuração

Na raiz do monorepo:

```bash
npm install
```

O front usa `/api` como base URL padrão. Em desenvolvimento, o proxy do Vite encaminha `/api` para `http://localhost:3000` e remove o prefixo.

Opcionalmente, crie `apps/web/.env`:

```dotenv
VITE_API_URL=/api
```

Para apontar diretamente para outra API:

```dotenv
VITE_API_URL=http://localhost:3000
```

### Variáveis de ambiente

| Variável       | Obrigatória | Padrão | Descrição                 |
| -------------- | ----------- | ------ | ------------------------- |
| `VITE_API_URL` | Não         | `/api` | URL base usada pelo Axios |

> Variáveis `VITE_*` são embutidas no bundle durante o build. Alterá-las exige um novo build.

## Execução

Com a API rodando em `http://localhost:3000`:

```bash
npm run dev --workspace=web
```

Acesse `http://localhost:5173`.

### Proxy de desenvolvimento

Configuração em `vite.config.ts`:

```ts
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
},
```

Consequências:

- O front chama `/api/login`; a API recebe `/login`.
- O proxy existe apenas em desenvolvimento.
- Em produção, `VITE_API_URL` deve apontar para a URL pública real da API.

## Scripts

| Script      | Comando                | Descrição                                      |
| ----------- | ---------------------- | ---------------------------------------------- |
| `dev`       | `vite`                 | Servidor de desenvolvimento na porta `5173`    |
| `build`     | `tsc -b && vite build` | Typecheck/build dos projetos TS e gera `dist/` |
| `preview`   | `vite preview`         | Serve o build localmente                       |
| `typecheck` | `tsc --noEmit`         | Checagem de tipos                              |
| `lint`      | `eslint .`             | Lint do workspace Web                          |

Execução a partir da raiz:

```bash
npm run dev --workspace=web
npm run build --workspace=web
npm run preview --workspace=web
npm run typecheck --workspace=web
npm run lint --workspace=web
```

## Arquitetura

### Bootstrap

```text
main.tsx
└── App
    └── AppProviders (TanStack Query + MUI Theme + CssBaseline)
        └── RouterProvider
            └── RootLayout (Outlet + ScrollRestoration)
```

- `src/main.tsx`: monta o React em modo estrito.
- `src/app/App.tsx`: compõe providers e roteador.
- `src/app/providers.tsx`: configura `QueryClientProvider` e `ThemeProvider`.
- `src/app/router.tsx`: define layouts, guards e rotas lazy.

### Organização por feature

Cada diretório em `src/features` segue, quando aplicável, esta estrutura:

```text
features/<feature>/
├── api/          # chamadas Axios e query keys
├── components/   # tabelas, formulários, cards e diálogos
├── hooks/        # useQuery/useMutation e hooks auxiliares
├── pages/        # páginas ligadas às rotas
├── schemas/      # schemas Zod dos formulários
├── types/        # tipos e constantes do domínio
├── routes.tsx    # rotas lazy exportadas para o router
└── index.ts      # barrel export
```

### Fluxo de dados

```mermaid
flowchart LR
  Page[Página] --> Hook[Hook<br/>useQuery/useMutation]
  Hook --> Api[API do feature<br/>Axios]
  Api --> Client[shared/api/client]
  Client -->|Bearer token| Backend[API REST]
  Hook --> Cache[TanStack Query]
  Cache --> Page
```

- Páginas não chamam Axios diretamente; usam hooks do próprio feature.
- Hooks usam query keys centralizadas em `api/<feature>-keys.ts`.
- Mutações invalidam queries relacionadas após sucesso.
- Erros HTTP são convertidos em mensagens amigáveis por `parseApiError`.

### Guards de rota

| Guard             | Responsabilidade                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| `ProtectedRoute`  | Exige sessão; sem sessão, redireciona para `/login` preservando a origem                             |
| `PublicOnlyRoute` | Impede usuário autenticado de acessar `/login`; redireciona para a rota padrão do papel              |
| `RequireRole`     | Exige que o papel esteja na lista permitida; caso contrário, redireciona para a rota padrão do papel |
| `RouteErrorPage`  | Renderiza erros de rota                                                                              |
| `NotFoundPage`    | Página 404 para caminhos desconhecidos                                                               |

> A proteção no front é de experiência do usuário. A autorização efetiva é sempre aplicada pela API.

## Rotas e controle de acesso

### Rotas

| Rota                   | Página                  | Papéis                                |
| ---------------------- | ----------------------- | ------------------------------------- |
| `/login`               | Login                   | Público (bloqueado para autenticados) |
| `/`                    | Home autenticada        | Todos                                 |
| `/users`               | Lista de usuários       | `ADMIN`                               |
| `/users/:id`           | Detalhes do usuário     | `ADMIN`                               |
| `/patients`            | Lista de pacientes      | `ADMIN`, `RECEPTIONIST`, `DOCTOR`     |
| `/patients/:id`        | Detalhes do paciente    | `ADMIN`, `RECEPTIONIST`, `DOCTOR`     |
| `/doctors`             | Lista de médicos        | `ADMIN`                               |
| `/doctors/:id`         | Detalhes do médico      | `ADMIN`                               |
| `/appointments`        | Agenda/agendamentos     | `ADMIN`, `RECEPTIONIST`, `DOCTOR`     |
| `/appointments/:id`    | Detalhes do agendamento | `ADMIN`, `RECEPTIONIST`, `DOCTOR`     |
| `/medical-records`     | Lista de prontuários    | `DOCTOR`                              |
| `/medical-records/:id` | Detalhes do prontuário  | `DOCTOR`                              |
| `*`                    | Página não encontrada   | Público                               |

As páginas são carregadas com `lazy`, gerando code splitting por feature.

### Rota padrão por papel

| Papel          | Destino após login |
| -------------- | ------------------ |
| `ADMIN`        | `/users`           |
| `RECEPTIONIST` | `/patients`        |
| `DOCTOR`       | `/appointments`    |

### Navegação

O cabeçalho (`AppLayout`) exibe:

- Marca ClinicFly.
- Itens de navegação permitidos para o papel.
- Nome do usuário e chip com o papel.
- Aviso **"Sem vínculo médico"** quando um `DOCTOR` não possui `doctorId`.
- Botão **Sair**.

| Item                     | `ADMIN` | `RECEPTIONIST` | `DOCTOR` |
| ------------------------ | ------- | -------------- | -------- |
| Usuários                 | Sim     | —              | —        |
| Pacientes                | Sim     | Sim            | Sim      |
| Médicos                  | Sim     | —              | —        |
| Consultas / Minha Agenda | Sim     | Sim            | Sim      |
| Prontuários              | —       | —              | Sim      |

## Módulos da aplicação

### Autenticação

**Páginas/arquivos:** `features/auth`

- Login com e-mail e senha.
- Validação local com Zod.
- Exibição de erro retornado pela API.
- Persistência de `{ token, user }` em `localStorage`.
- Redirecionamento para a rota padrão do papel ou para a origem tentada.
- Logout local limpa sessão, cache do TanStack Query e redireciona para `/login`.

### Usuários

**Papéis:** `ADMIN`

- Listagem com busca local por nome, e-mail, papel técnico ou rótulo do papel.
- Criação, edição, visualização e exclusão.
- Formulários separados para criação e edição; na edição, senha em branco mantém a senha atual.
- A API impede autoexclusão, auto-rebaixamento e remoção do último administrador.

### Pacientes

**Papéis:** leitura para todos; escrita para `ADMIN` e `RECEPTIONIST`.

- Listagem com busca por nome, CPF ou e-mail.
- Criação, edição, visualização e exclusão para perfis autorizados.
- Médicos acessam em modo somente leitura.
- CPF, CRM e telefones são normalizados para apenas dígitos antes do envio.

### Médicos

**Papel:** `ADMIN`

- Listagem com busca por nome, CRM, especialidade ou e-mail.
- Alternância **"Mostrar inativos"**.
- Criação, edição e visualização.
- Desativação lógica com diálogo de confirmação (não há exclusão física).
- Vínculo opcional com um usuário de login `DOCTOR` ainda não vinculado.
- Edição permite alterar `isActive`.

### Agendamentos

**Papéis:** leitura para todos; escrita para `ADMIN` e `RECEPTIONIST`; médico atualiza apenas `status` e `notes`.

- Listagem com filtros por:
  - data específica;
  - período (`De`/`Até`);
  - médico;
  - paciente;
  - status.
- Busca local por paciente, médico, motivo ou número.
- Tabela com data, horário, paciente, médico, status e motivo.
- Criação, edição e exclusão para `ADMIN`/`RECEPTIONIST`.
- Médico vê apenas a própria agenda e, na edição, os campos de paciente, médico, data e horário ficam desabilitados.
- A API bloqueia conflitos de horário e retorna `409` com mensagem amigável.

### Prontuários

**Papel:** `DOCTOR`

- Listagem com filtros por paciente e período de criação.
- Busca local por paciente, médico, queixa, diagnóstico, observações ou número.
- Criação, edição, visualização e exclusão de prontuários próprios.
- Na criação, o usuário seleciona um agendamento **sem prontuário existente**.
- Paciente e médico são derivados do agendamento selecionado.
- Suporte a deep link opcional: `/medical-records?appointmentId=123`, que abre o diálogo de criação já vinculado ao agendamento.
- Após a criação, a edição permite alterar somente queixa principal, diagnóstico e observações.

## Sessão e autenticação

### Estrutura da sessão

```ts
interface AuthSession {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: 'ADMIN' | 'RECEPTIONIST' | 'DOCTOR';
    doctorId?: number | null;
  };
}
```

### Persistência

- Chaves usadas no `localStorage`:
  - `clinicfly.auth.token`
  - `clinicfly.auth.user`
- A sessão é validada estruturalmente ao ser lida. Dados inválidos são descartados.
- `useAuth` expõe `user`, `role`, `doctorId`, flags de papel e `isAuthenticated`.

### Interceptor de resposta

O cliente Axios:

- Adiciona `Authorization: Bearer <token>` quando há token.
- Em `401` fora da rota de login:
  - limpa a sessão;
  - redireciona para `/login`.
- Em `401` no login, mantém a tela atual para exibir a mensagem.

### Expiração

O token tem validade definida pela API (`JWT_EXPIRES_IN`). Não há refresh automático. Ao expirar, a próxima requisição autenticada resulta em `401` e o usuário volta ao login.

## Camada de API

### Cliente

`src/shared/api/client.ts`:

- `baseURL`: `import.meta.env.VITE_API_URL ?? '/api'`
- `timeout`: 15 segundos
- `Content-Type: application/json`
- Injeção automática do token
- Tratamento global de `401`

### Query keys

Cada feature mantém suas chaves em `api/<feature>-keys.ts`. Isso permite:

- cache consistente;
- invalidação precisa após mutações;
- reutilização de dados entre páginas.

### Cache e retry

`src/shared/api/query-client.ts`:

| Configuração           | Valor                                |
| ---------------------- | ------------------------------------ |
| `staleTime`            | 30 segundos                          |
| `gcTime`               | 5 minutos                            |
| `refetchOnWindowFocus` | `false`                              |
| Retry de queries       | até 2 tentativas, exceto erros `4xx` |
| Retry de mutations     | desabilitado                         |

### Tratamento de erros

`src/shared/api/errors.ts` converte erros Axios em:

```ts
interface ParsedApiError {
  message: string;
  fieldErrors: Record<string, string>;
}
```

Comportamento:

- Sem resposta HTTP → mensagem de falha de conexão.
- `401` → mensagem de sessão expirada.
- `403` → mensagem de permissão negada.
- Erros de validação Zod da API → mapa de erros por campo.
- Outros erros → `message` da API ou fallback genérico.

## Formulários e validação

- Todos os formulários principais usam **React Hook Form** com `zodResolver`.
- Schemas Zod replicam as regras essenciais da API para feedback imediato.
- Erros de validação da API são mapeados de volta para os campos correspondentes.
- Erros não mapeados aparecem como alerta geral no formulário.
- Payloads são normalizados antes do envio:
  - trim de textos;
  - CPF, CRM e telefone apenas com dígitos;
  - horários truncados para `HH:mm`;
  - textos vazios convertidos em `null` quando aplicável;
  - senha vazia removida no update de usuário.
- Diálogos ficam em tela cheia em breakpoints pequenos.

### Regras principais

| Formulário  | Regras                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| Login       | E-mail válido; senha de 6 a 50 caracteres                                                                  |
| Usuário     | Nome 2–100; e-mail válido; senha 6–50; papel obrigatório                                                   |
| Paciente    | Nome 2–100; CPF com 11 dígitos; data ISO; gênero; telefone 10–11; e-mail válido                            |
| Médico      | Nome 2–100; CRM 4–7 dígitos; especialidade 2–100; telefone 10–11; e-mail válido                            |
| Agendamento | Paciente/médico obrigatórios; data; horários válidos; fim maior que início; motivo até 500; notas até 1000 |
| Prontuário  | Agendamento obrigatório; queixa até 500; diagnóstico até 2000; observações até 4000                        |

## Interface e tema

`src/shared/theme/theme.ts` define:

| Token         | Valor                       |
| ------------- | --------------------------- |
| Primária      | `#1976d2`                   |
| Secundária    | `#9c27b0`                   |
| Fundo padrão  | `#f5f5f5`                   |
| Fonte         | `Roboto, Arial, sans-serif` |
| Border radius | `8px`                       |

Componentes principais:

- `AppLayout`: AppBar, navegação por papel, identificação do usuário e logout.
- `AuthLayout`: centraliza a tela de login.
- `RootLayout`: `Outlet` + restauração de scroll.
- Tabelas responsivas com ações de ver, editar e excluir.
- Cards de detalhes por recurso.
- Diálogos de criação/edição e confirmação de exclusão.
- Estados de carregamento, erro e lista vazia.

## Estrutura de pastas

```text
apps/web/
├── index.html
├── vite.config.ts
├── tsconfig*.json
└── src/
    ├── main.tsx
    ├── app/
    │   ├── App.tsx
    │   ├── providers.tsx
    │   ├── router.tsx
    │   └── layouts/
    ├── features/
    │   ├── auth/
    │   ├── users/
    │   ├── patients/
    │   ├── doctors/
    │   ├── appointments/
    │   └── medical-records/
    ├── pages/
    │   ├── home-page.tsx
    │   └── not-found-page.tsx
    └── shared/
        ├── api/
        ├── lib/
        ├── routing/
        └── theme/
```

## Build e deploy

```bash
npm run build --workspace=web
```

O build:

1. Executa a checagem/build dos projetos TypeScript.
2. Gera os arquivos estáticos em `apps/web/dist`.
3. Incorpora o valor de `VITE_API_URL` no bundle.

### Requisitos de hospedagem

- Servir `dist/` como SPA.
- Configurar fallback de todas as rotas para `index.html`, pois o roteamento é client-side.
- Definir `VITE_API_URL` com a URL pública da API **antes** do build.
- Garantir que `CORS_ORIGIN` da API inclua a origem do front.
- Servir preferencialmente via HTTPS.

### Preview local do build

```bash
npm run preview --workspace=web
```

> O proxy `/api` do Vite não é aplicado ao build de produção. Se `VITE_API_URL` não for definido, o bundle usará `/api`, que precisa ser servido/proxiado pelo host de produção.

## Qualidade e CI

Comandos:

```bash
npm run lint
npm run typecheck
npm run build
npm run format:check
```

O workflow da raiz executa lint, typecheck, testes e build em Node.js 22. O workspace Web não possui suíte de testes própria no momento; a etapa de testes da CI cobre o workspace da API.

## Solução de problemas

| Sintoma                              | Causa provável                                 | Solução                                             |
| ------------------------------------ | ---------------------------------------------- | --------------------------------------------------- |
| Tela de login, mas API não responde  | API não está rodando na porta `3000`           | `npm run dev --workspace=api`                       |
| `404` em `/api/...`                  | Proxy indisponível ou API em outra porta       | Confira `vite.config.ts` e a porta da API           |
| Erro de CORS em produção             | Origem não permitida pela API                  | Ajuste `CORS_ORIGIN` na API                         |
| Sessão some sozinha                  | Token expirado ou usuário alterado no banco    | Faça login novamente                                |
| Login redireciona direto para a home | Já existe sessão válida                        | Use **Sair** ou limpe o `localStorage`              |
| Médico vê aviso "Sem vínculo médico" | Usuário `DOCTOR` sem `doctors.userId`          | Peça a um `ADMIN` para vincular o usuário ao médico |
| Rotas internas dão `404` após deploy | Servidor não possui fallback para `index.html` | Configure SPA fallback                              |
| Front chama URL errada em produção   | `VITE_API_URL` ausente/incorreta no build      | Rebuild com a variável correta                      |

## Limitações atuais

- Sem suíte de testes automatizados no workspace Web.
- Sessão em `localStorage`, sem refresh token nem renovação automática.
- Sem paginação ou busca server-side; buscas nas listagens são locais.
- Sem internacionalização; a interface está em português.
- Sem tratamento offline/PWA.
- Zustand está declarado nas dependências, mas o fluxo atual de sessão usa `localStorage` + TanStack Query.
