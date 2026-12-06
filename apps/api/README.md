# ClinicFly API

API em Express + TypeScript + Sequelize (PostgreSQL) para gestão de clínica
médica (usuários, pacientes, médicos, consultas e prontuários).

## Requisitos

- Node.js
- PostgreSQL (ou use o `docker compose` na raiz do monorepo)

## Setup

```bash
# na raiz do monorepo
npm install
npm run db:up

# configure as variáveis de ambiente
cp apps/api/.env.example apps/api/.env
```

Variáveis usadas pela API:

| Variável | Descrição |
| --- | --- |
| `DATABASE_URL` | String de conexão do PostgreSQL |
| `JWT_SECRET` | Segredo usado para assinar os tokens |
| `JWT_EXPIRES_IN` | Expiração do token (ex.: `1h`, `7d`) |
| `CORS_ORIGIN` | Origem permitida no CORS |
| `ADMIN_NAME` | Nome do admin criado pelo seed |
| `ADMIN_EMAIL` | E-mail do admin criado pelo seed |
| `ADMIN_PASSWORD` | Senha do admin criado pelo seed |

## Banco de dados

```bash
npm run db:migrate --workspace=api      # aplica migrations
npm run db:migrate:status --workspace=api
npm run db:migrate:undo --workspace=api
```

### Primeiro administrador

A API não expõe mais registro público. O primeiro `ADMIN` é criado pelo seed
(idempotente):

```bash
npm run db:seed:admin --workspace=api
```

O seed lê `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` do ambiente. Se o
e-mail já existir, ele apenas garante que o usuário tenha role `ADMIN`.

## Scripts

```bash
npm run dev	        # executa em modo watch
npm run build	        # compila para dist
npm start	        # executa a versão compilada
npm run typecheck	# verifica os tipos
npm run test	        # testes (watch)
npm run test:run	# testes (uma execução)
```

## Autenticação e permissões

- `POST /login` é público e retorna `{ user, token }`.
- O token JWT carrega `{ id, email, role, doctorId? }` e deve ser enviado em
  `Authorization: Bearer <token>`.
- As rotas são protegidas por role (`authorize`) e, para médicos, por
  ownership (`doctorId` do token).

### Matriz de permissões

| Recurso | ADMIN | RECEPTIONIST | DOCTOR |
| --- | --- | --- | --- |
| `/users` | CRUD | — | — |
| `/patients` | CRUD | CRUD | leitura |
| `/doctors` | CRUD | — | — |
| `/appointments` | CRUD | CRUD | leitura + `PATCH` (`status`/`notes`) apenas dos próprios |
| `/medical-records` | — | — | CRUD apenas dos próprios |

Um usuário `DOCTOR` precisa estar vinculado a um cadastro em `doctors`
(`doctors.userId`) para acessar agenda/prontuários.

### Vincular usuário médico

1. Crie o usuário com role `DOCTOR` em `POST /users`.
2. Vincule ao cadastro de médico com `PATCH /doctors/:id`:

```json
{ "userId": 7 }
```

Só é possível vincular usuários com role `DOCTOR` que ainda não estejam
vinculados a outro médico. Para desvincular, envie `{ "userId": null }`.
Médicos inativos não conseguem fazer login nem continuar usando tokens já
emitidos.

## Endpoints

- `POST /login`
- `/users` (ADMIN)
- `/patients`
- `/doctors` (ADMIN)
- `/appointments`
- `/medical-records` (DOCTOR)

Os controllers usam Zod para validação e o `errorMiddleware` padroniza as
respostas de erro (`400`, `401`, `403`, `404`, `409`, `500`).
