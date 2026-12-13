# ClinicFly API

API REST do ClinicFly, responsável por autenticação, regras de negócio, persistência e controle de acesso do sistema de gestão de clínica médica.

- [README principal](../../README.md)
- [Aplicativo Web](../web/README.md)

## Índice

- [Visão geral](#visão-geral)
- [Stack](#stack)
- [Arquitetura interna](#arquitetura-interna)
- [Requisitos](#requisitos)
- [Configuração](#configuração)
- [Execução](#execução)
- [Scripts](#scripts)
- [Banco de dados](#banco-de-dados)
- [Autenticação](#autenticação)
- [Controle de acesso](#controle-de-acesso)
- [Convenções HTTP](#convenções-http)
- [Endpoints](#endpoints)
- [Contratos por recurso](#contratos-por-recurso)
- [Regras de negócio](#regras-de-negócio)
- [Erros](#erros)
- [Testes](#testes)
- [Build e produção](#build-e-produção)
- [Solução de problemas](#solução-de-problemas)
- [Limitações atuais](#limitações-atuais)

## Visão geral

A API é uma aplicação **Express 5 + TypeScript** com persistência em **PostgreSQL** via **Sequelize 6**. As rotas são organizadas por módulo de negócio e protegidas por JWT e papéis.

Responsabilidades principais:

- Autenticar usuários e emitir tokens JWT.
- Validar payloads, parâmetros e query strings com Zod.
- Aplicar regras de negócio de usuários, pacientes, médicos, consultas e prontuários.
- Garantir isolamento de dados para médicos.
- Padronizar respostas de erro.
- Gerenciar schema do banco por migrations e bootstrap do primeiro administrador por seed.

## Stack

| Item           | Tecnologia                    |
| -------------- | ----------------------------- |
| Runtime        | Node.js 22+                   |
| Linguagem      | TypeScript 5.9 (strict)       |
| Framework HTTP | Express 5                     |
| ORM            | Sequelize 6                   |
| Banco          | PostgreSQL 17                 |
| Validação      | Zod 4                         |
| Autenticação   | JWT (`jsonwebtoken`) + bcrypt |
| Testes         | Vitest 5                      |
| Build          | tsup (ESM)                    |
| CLI de banco   | sequelize-cli                 |

## Arquitetura interna

Cada módulo em `src/modules` segue o mesmo fluxo:

```text
routes → controllers → services → repositories → models
             │            │
             └── DTOs     └── regras de negócio
             └── validações Zod
             └── mappers de resposta
```

```text
src/
├── app.ts                         # bootstrap do Express, CORS, rotas e error middleware
├── modules/
│   ├── auth/                      # login e emissão de JWT
│   ├── users/                     # CRUD de usuários (ADMIN)
│   ├── patients/                  # CRUD de pacientes
│   ├── doctors/                   # CRUD/desativação de médicos e vínculo com usuário
│   ├── appointments/              # agenda, filtros e conflito de horários
│   └── medical-records/           # prontuários restritos ao médico responsável
└── shared/
    ├── auth/roles.ts              # definição dos papéis
    ├── config/                    # conexão Sequelize e config do CLI
    ├── database/
    │   ├── migrations/            # schema versionado
    │   ├── models/                # modelos e associações
    │   └── seeds/                 # criação do primeiro ADMIN
    ├── errors/                    # AppError
    ├── middlewares/               # auth, authorize, requireDoctorProfile, erros
    └── types/                     # tipos de autenticação e Express
```

### Pontos importantes da implementação

- O `authMiddleware` não confia apenas no JWT: ele busca o usuário no banco a cada requisição e confere se e-mail e papel continuam iguais aos do token.
- Para `DOCTOR`, o middleware também resolve o cadastro de médico pelo `userId`, valida se o médico está ativo e se o `doctorId` do token corresponde ao vínculo atual.
- Os controllers usam Zod e deixam o `errorMiddleware` formatar erros de validação, conflito de unicidade e erros internos.
- Os mappers removem campos sensíveis, como `password`, das respostas de usuário.

## Requisitos

- Node.js 22+
- npm 10+
- PostgreSQL 17 local ou via Docker Compose na raiz do monorepo

## Configuração

Execute os comandos na **raiz do monorepo** para respeitar os workspaces:

```bash
npm install
cp apps/api/.env.example apps/api/.env
```

Edite `apps/api/.env`:

```dotenv
DATABASE_URL=postgres://postgres:postgres@localhost:5432/clinicfly
PORT=3000
TRUST_PROXY=
JWT_SECRET=troque-por-um-segredo-forte
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:5173

ADMIN_NAME=Administrador
ADMIN_EMAIL=admin@clinica.com
ADMIN_PASSWORD=troque-esta-senha
```

### Variáveis

| Variável         | Obrigatória      | Padrão                  | Descrição                                               |
| ---------------- | ---------------- | ----------------------- | ------------------------------------------------------- |
| `DATABASE_URL`   | Sim              | —                       | String de conexão PostgreSQL                            |
| `JWT_SECRET`     | Sim              | —                       | Segredo de assinatura/validação do JWT                  |
| `JWT_EXPIRES_IN` | Não              | `1h`                    | Expiração do token (formato aceito pelo `jsonwebtoken`) |
| `CORS_ORIGIN`    | Não              | `http://localhost:5173` | Origem única permitida no CORS                          |
| `PORT`           | Não              | `3000`                  | Porta HTTP da API                                       |
| `TRUST_PROXY`    | Não              | —                       | Hops de proxy confiáveis (ex.: `1`)                     |
| `ADMIN_NAME`     | Sim, para o seed | —                       | Nome do admin inicial                                   |
| `ADMIN_EMAIL`    | Sim, para o seed | —                       | E-mail do admin inicial                                 |
| `ADMIN_PASSWORD` | Sim, para o seed | —                       | Senha do admin inicial                                  |

> A porta HTTP vem de `PORT` (padrão `3000`). A API não usa prefixo `/api`; o proxy do Vite no front remove esse prefixo em desenvolvimento.

## Execução

```bash
# Desenvolvimento com watch
npm run dev --workspace=api

# Build de produção
npm run build --workspace=api

# Executar build
npm start --workspace=api
```

A API ficará disponível em `http://localhost:3000`.

## Scripts

| Script               | Comando                                               | Descrição                     |
| -------------------- | ----------------------------------------------------- | ----------------------------- |
| `dev`                | `tsx watch src/app.ts`                                | Executa em modo watch         |
| `build`              | `tsup src/app.ts --format esm --out-dir dist --clean` | Compila para `dist/`          |
| `start`              | `node dist/app.js`                                    | Executa o build               |
| `typecheck`          | `tsc --noEmit`                                        | Checagem de tipos             |
| `test`               | `vitest`                                              | Testes em watch               |
| `test:run`           | `vitest run`                                          | Testes em execução única      |
| `test:watch`         | `vitest`                                              | Atalho para watch             |
| `test:coverage`      | `vitest run --coverage`                               | Testes com cobertura          |
| `migration:generate` | `sequelize-cli migration:generate`                    | Gera uma migration            |
| `db:migrate`         | `sequelize-cli db:migrate`                            | Aplica migrations pendentes   |
| `db:migrate:undo`    | `sequelize-cli db:migrate:undo`                       | Reverte a última migration    |
| `db:migrate:status`  | `sequelize-cli db:migrate:status`                     | Lista status das migrations   |
| `db:seed:admin`      | `tsx src/shared/database/seeds/create-admin.ts`       | Cria/garante o primeiro ADMIN |

Exemplos a partir da raiz:

```bash
npm run db:migrate --workspace=api
npm run db:migrate:status --workspace=api
npm run db:migrate:undo --workspace=api
npm run db:seed:admin --workspace=api
npm run test:run --workspace=api
```

## Banco de dados

### Subir o PostgreSQL

```bash
npm run db:up
npm run db:logs
```

O `docker-compose.yml` da raiz configura:

- Imagem `postgres:17`
- Usuário `postgres`
- Senha `postgres`
- Banco `clinicfly`
- Porta `5432`
- Volume persistente `postgres_data`

### Migrations

As migrations estão em `src/shared/database/migrations`:

| Migration                | Descrição                                                   |
| ------------------------ | ----------------------------------------------------------- |
| `create-users`           | Cria `users`                                                |
| `patients`               | Cria `patients`                                             |
| `create-doctors`         | Cria `doctors`                                              |
| `create-appointments`    | Cria `appointments` e índice por médico/data/horário        |
| `create-medical-records` | Cria `medical_records`, unicidade por agendamento e índices |
| `add-role-to-users`      | Adiciona `role` com padrão `RECEPTIONIST`                   |
| `add-user-id-to-doctors` | Adiciona vínculo opcional `doctors.userId`                  |

```bash
npm run db:migrate --workspace=api
npm run db:migrate:status --workspace=api
npm run db:migrate:undo --workspace=api
```

### Seed do primeiro administrador

A API não possui registro público. O primeiro `ADMIN` é criado pelo seed:

```bash
npm run db:seed:admin --workspace=api
```

O seed é idempotente:

- Se o e-mail não existir, cria o usuário com `role = ADMIN` e senha com bcrypt.
- Se o e-mail já existir, apenas garante que o papel seja `ADMIN`.
- Exige `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` no ambiente.

### Modelo de dados

```mermaid
erDiagram
  USERS {
    int id PK
    string name
    string email UK
    string password
    enum role
  }

  PATIENTS {
    int id PK
    string name
    string cpf UK
    date birthDate
    enum gender
    string phone
    string email UK
  }

  DOCTORS {
    int id PK
    int userId FK
    string name
    string crm UK
    string specialty
    string phone
    string email UK
    boolean isActive
  }

  APPOINTMENTS {
    int id PK
    int patientId FK
    int doctorId FK
    date date
    time startTime
    time endTime
    enum status
    text reason
    text notes
  }

  MEDICAL_RECORDS {
    int id PK
    int appointmentId FK
    int patientId FK
    int doctorId FK
    text chiefComplaint
    text diagnosis
    text notes
  }

  USERS ||--o| DOCTORS : "userId"
  PATIENTS ||--o{ APPOINTMENTS : "patientId"
  DOCTORS ||--o{ APPOINTMENTS : "doctorId"
  PATIENTS ||--o{ MEDICAL_RECORDS : "patientId"
  DOCTORS ||--o{ MEDICAL_RECORDS : "doctorId"
  APPOINTMENTS ||--o| MEDICAL_RECORDS : "appointmentId"
```

### Relacionamentos e exclusão

- `doctors.userId` é opcional, único e usa `ON DELETE SET NULL`.
- `appointments.patientId` e `appointments.doctorId` usam `ON DELETE CASCADE`.
- `medical_records.appointmentId` é obrigatório, único e usa `ON DELETE CASCADE`.
- `medical_records.patientId` e `medical_records.doctorId` usam `ON DELETE CASCADE`.

> A exclusão de um paciente remove em cascata seus agendamentos e prontuários. A exclusão de um agendamento remove o prontuário associado. O endpoint de exclusão de médico **não apaga** o registro: ele apenas marca `isActive = false`.

## Autenticação

### Login

```http
POST /login
Content-Type: application/json
```

```json
{
  "email": "admin@clinica.com",
  "password": "troque-esta-senha"
}
```

Resposta `200`:

```json
{
  "user": {
    "id": 1,
    "name": "Administrador",
    "email": "admin@clinica.com",
    "role": "ADMIN"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

Para um usuário `DOCTOR` vinculado, a resposta também inclui `doctorId`:

```json
{
  "user": {
    "id": 7,
    "name": "Dra. Ana",
    "email": "ana@clinica.com",
    "role": "DOCTOR",
    "doctorId": 3
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Token

O JWT carrega:

```json
{
  "id": 7,
  "email": "ana@clinica.com",
  "role": "DOCTOR",
  "doctorId": 3,
  "iat": 1760000000,
  "exp": 1760003600
}
```

Envie o token nas rotas protegidas:

```http
Authorization: Bearer <token>
```

### Regras de sessão

- A senha é comparada com bcrypt.
- Usuários `DOCTOR` precisam ter cadastro em `doctors` e o médico precisa estar ativo para conseguir login.
- Médicos inativos não conseguem autenticar nem continuar usando tokens já emitidos.
- Alterações de papel, e-mail ou vínculo médico invalidam tokens antigos na próxima requisição.
- A API não possui refresh token nem endpoint de logout no servidor; o logout é feito no cliente removendo a sessão local.

## Controle de acesso

Papéis disponíveis:

| Papel          | Uso esperado                                               |
| -------------- | ---------------------------------------------------------- |
| `ADMIN`        | Administração geral: usuários, médicos, pacientes e agenda |
| `RECEPTIONIST` | Operação da recepção: pacientes e agenda                   |
| `DOCTOR`       | Agenda própria e prontuários próprios                      |

### Matriz de permissões

| Recurso            | `ADMIN`            | `RECEPTIONIST` | `DOCTOR`                                           |
| ------------------ | ------------------ | -------------- | -------------------------------------------------- |
| `/users`           | CRUD               | —              | —                                                  |
| `/patients`        | CRUD               | CRUD           | Leitura                                            |
| `/doctors`         | CRUD + desativação | —              | —                                                  |
| `/appointments`    | CRUD               | CRUD           | Leitura dos próprios + `PATCH` de `status`/`notes` |
| `/medical-records` | —                  | —              | CRUD dos próprios                                  |

### Vínculo usuário médico

O vínculo conecta um usuário de login (`users.role = DOCTOR`) a um cadastro profissional (`doctors`).

1. Crie o usuário com papel `DOCTOR` em `POST /users`.
2. Vincule ao médico em `PATCH /doctors/:id`:

```json
{ "userId": 7 }
```

Regras:

- O usuário precisa existir e ter papel `DOCTOR`.
- O usuário não pode estar vinculado a outro médico.
- É possível desvincular enviando `{ "userId": null }`.
- Apenas um usuário pode estar vinculado a cada médico (`doctors.userId` é único).

### Isolamento do médico

- `GET /appointments` força o filtro `doctorId` para o médico autenticado.
- `GET /appointments/:id` e `PATCH /appointments/:id` negam acesso a consultas de outro médico.
- `PATCH /appointments/:id` para `DOCTOR` aceita somente `status` e `notes`.
- `GET /medical-records` força o filtro `doctorId` para o médico autenticado.
- `GET/PATCH/DELETE /medical-records/:id` negam acesso a prontuários de outro médico.
- Um usuário `DOCTOR` sem vínculo recebe `403` nas rotas de agenda/prontuários.

## Convenções HTTP

| Aspecto                   | Convenção                                                       |
| ------------------------- | --------------------------------------------------------------- |
| Base URL local            | `http://localhost:3000`                                         |
| Prefixo                   | Nenhum (as rotas começam direto em `/login`, `/patients`, etc.) |
| Formato                   | JSON (`application/json`)                                       |
| Nomenclatura              | `camelCase`                                                     |
| Datas                     | `YYYY-MM-DD`                                                    |
| Horários                  | `HH:mm` ou `HH:mm:ss`; a API normaliza para `HH:mm:ss`          |
| IDs                       | Inteiros positivos                                              |
| Listagens                 | Retornam arrays completos, sem paginação                        |
| Autenticação              | `Authorization: Bearer <token>`                                 |
| Status de criação         | `201`                                                           |
| Status de remoção         | `204`                                                           |
| Status de validação       | `400`                                                           |
| Status de autenticação    | `401`                                                           |
| Status de autorização     | `403`                                                           |
| Status de não encontrado  | `404`                                                           |
| Status de conflito        | `409`                                                           |
| Status de erro inesperado | `500`                                                           |

### Exemplo com cURL

```bash
# Login
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@clinica.com","password":"troque-esta-senha"}'

# Listar pacientes
curl http://localhost:3000/patients \
  -H "Authorization: Bearer <token>"
```

## Endpoints

### Resumo

| Método   | Rota                   | Acesso                            | Descrição                                |
| -------- | ---------------------- | --------------------------------- | ---------------------------------------- |
| `POST`   | `/login`               | Público                           | Autentica e retorna usuário + token      |
| `GET`    | `/users`               | `ADMIN`                           | Lista usuários                           |
| `GET`    | `/users/:id`           | `ADMIN`                           | Busca usuário por ID                     |
| `POST`   | `/users`               | `ADMIN`                           | Cria usuário                             |
| `PATCH`  | `/users/:id`           | `ADMIN`                           | Atualiza usuário                         |
| `DELETE` | `/users/:id`           | `ADMIN`                           | Remove usuário                           |
| `GET`    | `/patients`            | `ADMIN`, `RECEPTIONIST`, `DOCTOR` | Lista pacientes                          |
| `GET`    | `/patients/:id`        | `ADMIN`, `RECEPTIONIST`, `DOCTOR` | Busca paciente por ID                    |
| `POST`   | `/patients`            | `ADMIN`, `RECEPTIONIST`           | Cria paciente                            |
| `PATCH`  | `/patients/:id`        | `ADMIN`, `RECEPTIONIST`           | Atualiza paciente                        |
| `DELETE` | `/patients/:id`        | `ADMIN`, `RECEPTIONIST`           | Remove paciente                          |
| `GET`    | `/doctors`             | `ADMIN`                           | Lista médicos (filtro `includeInactive`) |
| `GET`    | `/doctors/:id`         | `ADMIN`                           | Busca médico por ID                      |
| `POST`   | `/doctors`             | `ADMIN`                           | Cria médico                              |
| `PATCH`  | `/doctors/:id`         | `ADMIN`                           | Atualiza médico                          |
| `DELETE` | `/doctors/:id`         | `ADMIN`                           | Desativa médico                          |
| `GET`    | `/appointments`        | `ADMIN`, `RECEPTIONIST`, `DOCTOR` | Lista agendamentos com filtros           |
| `GET`    | `/appointments/:id`    | `ADMIN`, `RECEPTIONIST`, `DOCTOR` | Busca agendamento por ID                 |
| `POST`   | `/appointments`        | `ADMIN`, `RECEPTIONIST`           | Cria agendamento                         |
| `PATCH`  | `/appointments/:id`    | `ADMIN`, `RECEPTIONIST`, `DOCTOR` | Atualiza agendamento                     |
| `DELETE` | `/appointments/:id`    | `ADMIN`, `RECEPTIONIST`           | Remove agendamento                       |
| `GET`    | `/medical-records`     | `DOCTOR`                          | Lista prontuários do médico autenticado  |
| `GET`    | `/medical-records/:id` | `DOCTOR`                          | Busca prontuário próprio                 |
| `POST`   | `/medical-records`     | `DOCTOR`                          | Cria prontuário próprio                  |
| `PATCH`  | `/medical-records/:id` | `DOCTOR`                          | Atualiza prontuário próprio              |
| `DELETE` | `/medical-records/:id` | `DOCTOR`                          | Remove prontuário próprio                |

## Contratos por recurso

### Usuários

Rotas exclusivas de `ADMIN`.

#### Campos

| Campo      | Tipo   | Regras                                   |
| ---------- | ------ | ---------------------------------------- |
| `name`     | string | 2 a 100 caracteres                       |
| `email`    | string | E-mail válido e único                    |
| `password` | string | 6 a 50 caracteres; armazenada com bcrypt |
| `role`     | enum   | `ADMIN`, `RECEPTIONIST` ou `DOCTOR`      |

#### Criar

```http
POST /users
```

```json
{
  "name": "Maria Recepção",
  "email": "maria@clinica.com",
  "password": "senha123",
  "role": "RECEPTIONIST"
}
```

Resposta `201`:

```json
{
  "id": 2,
  "name": "Maria Recepção",
  "email": "maria@clinica.com",
  "role": "RECEPTIONIST",
  "createdAt": "2026-12-10T12:00:00.000Z",
  "updatedAt": "2026-12-10T12:00:00.000Z"
}
```

#### Atualizar

`PATCH /users/:id` aceita qualquer subconjunto de `name`, `email`, `password` e `role`. Ao menos um campo deve ser enviado.

Proteções:

- Não é possível remover o próprio usuário.
- Não é possível rebaixar o próprio usuário.
- Não é possível remover ou rebaixar o último administrador.
- `password` vazia não deve ser enviada pelo cliente; o front remove esse campo.

#### Resposta

A senha nunca é retornada.

### Pacientes

#### Campos

| Campo       | Tipo        | Regras                       |
| ----------- | ----------- | ---------------------------- |
| `name`      | string      | 2 a 100 caracteres           |
| `cpf`       | string      | Exatamente 11 dígitos; único |
| `birthDate` | string      | Data ISO `YYYY-MM-DD`        |
| `gender`    | enum        | `male`, `female` ou `other`  |
| `phone`     | string/null | 10 ou 11 dígitos; opcional   |
| `email`     | string      | E-mail válido; único         |

#### Criar

```http
POST /patients
```

```json
{
  "name": "João da Silva",
  "cpf": "12345678901",
  "birthDate": "1985-04-12",
  "gender": "male",
  "phone": "11999998888",
  "email": "joao@email.com"
}
```

Resposta `201` com os campos persistidos, `id`, `createdAt` e `updatedAt`.

#### Atualizar

`PATCH /patients/:id` aceita qualquer subconjunto dos campos. Ao menos um campo deve ser enviado.

#### Conflitos

- CPF já cadastrado → `409`
- E-mail já cadastrado → `409`

### Médicos

Rotas exclusivas de `ADMIN`.

#### Campos

| Campo       | Tipo        | Regras                                         |
| ----------- | ----------- | ---------------------------------------------- |
| `name`      | string      | 2 a 100 caracteres                             |
| `crm`       | string      | 4 a 7 dígitos; único                           |
| `specialty` | string      | 2 a 100 caracteres                             |
| `phone`     | string/null | 10 ou 11 dígitos; opcional                     |
| `email`     | string      | E-mail válido; único                           |
| `userId`    | number/null | Opcional; usuário `DOCTOR` ainda não vinculado |
| `isActive`  | boolean     | Somente no `PATCH`; padrão `true` na criação   |

#### Listar

```http
GET /doctors
GET /doctors?includeInactive=true
```

Por padrão, apenas médicos ativos são retornados. A lista é ordenada por nome.

#### Criar

```http
POST /doctors
```

```json
{
  "name": "Dra. Ana Souza",
  "crm": "123456",
  "specialty": "Cardiologia",
  "phone": "11988887777",
  "email": "ana@clinica.com",
  "userId": 7
}
```

O `userId` é opcional. Se enviado:

- O usuário precisa existir.
- O usuário precisa ter papel `DOCTOR`.
- O usuário não pode estar vinculado a outro médico.

#### Atualizar

`PATCH /doctors/:id` aceita qualquer subconjunto dos campos, incluindo `isActive` e `userId` (`null` para desvincular).

#### Desativar

`DELETE /doctors/:id` executa uma **desativação lógica** (`isActive = false`) e retorna `204`.

Efeitos:

- Médico inativo não consegue fazer login.
- Tokens já emitidos deixam de funcionar.
- Médico inativo não pode receber novos agendamentos (`409`).
- É possível reativar via `PATCH /doctors/:id` com `{ "isActive": true }`.

#### Conflitos

- CRM já cadastrado → `409`
- E-mail já cadastrado → `409`
- Usuário inexistente → `404`
- Usuário sem papel `DOCTOR` → `409`
- Usuário vinculado a outro médico → `409`

### Agendamentos

#### Campos

| Campo       | Tipo        | Regras                                                                 |
| ----------- | ----------- | ---------------------------------------------------------------------- |
| `patientId` | number      | Paciente existente                                                     |
| `doctorId`  | number      | Médico existente e ativo                                               |
| `date`      | string      | Data ISO `YYYY-MM-DD`                                                  |
| `startTime` | string      | `HH:mm` ou `HH:mm:ss`                                                  |
| `endTime`   | string      | Maior que `startTime`                                                  |
| `status`    | enum        | `scheduled`, `confirmed`, `completed`, `cancelled`; padrão `scheduled` |
| `reason`    | string/null | Até 500 caracteres                                                     |
| `notes`     | string/null | Até 1000 caracteres                                                    |

#### Listar e filtrar

```http
GET /appointments?date=2026-12-10
GET /appointments?startDate=2026-12-01&endDate=2026-12-31
GET /appointments?doctorId=3&status=confirmed
GET /appointments?patientId=10
```

| Query       | Tipo   | Descrição                     |
| ----------- | ------ | ----------------------------- |
| `date`      | data   | Filtra um dia específico      |
| `startDate` | data   | Início do período (inclusivo) |
| `endDate`   | data   | Fim do período (inclusivo)    |
| `doctorId`  | number | Filtra por médico             |
| `patientId` | number | Filtra por paciente           |
| `status`    | enum   | Filtra por status             |

Regras de combinação:

- `startDate` deve ser menor ou igual a `endDate`.
- Se `startDate` e `endDate` forem enviados, o filtro é por intervalo.
- Se apenas um dos dois for enviado, aplica-se `>=` ou `<=`.
- Se `date` e algum campo de período forem enviados juntos, os filtros de período sobrescrevem `date` no backend. O front evita essa combinação ao selecionar uma data.
- Para `DOCTOR`, o filtro `doctorId` é sempre sobrescrito pelo vínculo do usuário autenticado.

Ordenação: `date ASC`, depois `startTime ASC`.

A resposta inclui os objetos aninhados `patient` e `doctor`.

#### Criar

```http
POST /appointments
```

```json
{
  "patientId": 10,
  "doctorId": 3,
  "date": "2026-12-15",
  "startTime": "09:00",
  "endTime": "09:30",
  "status": "scheduled",
  "reason": "Consulta de rotina",
  "notes": "Paciente hipertenso"
}
```

Validações:

- Paciente precisa existir.
- Médico precisa existir e estar ativo.
- `endTime` deve ser maior que `startTime`.
- Não pode haver sobreposição de horário para o mesmo médico na mesma data.

Conflito → `409` com `{ "message": "Horário já ocupado para este médico" }`.

#### Atualizar

`PATCH /appointments/:id` aceita qualquer subconjunto dos campos.

- `ADMIN` e `RECEPTIONIST` podem alterar todos os campos.
- `DOCTOR` pode alterar **somente** `status` e `notes`, e apenas em consultas próprias.
- Se o médico enviar qualquer outro campo, recebe `403`.
- A checagem de conflito é refeita ao alterar data, horário ou médico.

#### Remover

`DELETE /appointments/:id` remove o agendamento e, por cascata, o prontuário associado. Acesso: `ADMIN` e `RECEPTIONIST`.

### Prontuários

Todas as rotas exigem `role = DOCTOR` e vínculo médico ativo.

#### Campos de criação

| Campo            | Tipo        | Regras                                                 |
| ---------------- | ----------- | ------------------------------------------------------ |
| `appointmentId`  | number      | Agendamento existente; único por prontuário            |
| `patientId`      | number      | Precisa corresponder ao paciente do agendamento        |
| `doctorId`       | number      | Opcional; se enviado, precisa ser o médico autenticado |
| `chiefComplaint` | string      | 1 a 500 caracteres                                     |
| `diagnosis`      | string      | 1 a 2000 caracteres                                    |
| `notes`          | string/null | Até 4000 caracteres                                    |

#### Listar e filtrar

```http
GET /medical-records
GET /medical-records?patientId=10
GET /medical-records?appointmentId=25
GET /medical-records?startDate=2026-12-01&endDate=2026-12-31
```

| Query           | Tipo   | Descrição                                                    |
| --------------- | ------ | ------------------------------------------------------------ |
| `appointmentId` | number | Filtra por agendamento                                       |
| `patientId`     | number | Filtra por paciente                                          |
| `doctorId`      | number | Aceito na validação, mas sobrescrito pelo médico autenticado |
| `startDate`     | data   | Início do período de criação (`createdAt`)                   |
| `endDate`       | data   | Fim do período de criação (`createdAt`)                      |

A lista é sempre restrita ao médico autenticado, ordenada por `createdAt DESC` e inclui `appointment`, `patient` e `doctor`.

#### Criar

```http
POST /medical-records
```

```json
{
  "appointmentId": 25,
  "patientId": 10,
  "chiefComplaint": "Dor de cabeça há três dias",
  "diagnosis": "Cefaleia tensional",
  "notes": "Orientado a retornar se os sintomas persistirem"
}
```

Regras:

- O agendamento precisa existir.
- Cada agendamento pode ter no máximo um prontuário.
- O paciente e o médico do prontuário precisam corresponder aos do agendamento.
- O `doctorId` é sempre definido pelo usuário autenticado.
- O médico só acessa/edita/remove prontuários próprios.

#### Atualizar

`PATCH /medical-records/:id` aceita somente:

- `chiefComplaint`
- `diagnosis`
- `notes`

As chaves estrangeiras (`appointmentId`, `patientId`, `doctorId`) são imutáveis após a criação.

## Regras de negócio

### Usuários

- E-mail único.
- Senha armazenada com bcrypt (custo 10).
- Administrador não pode se autoexcluir.
- Administrador não pode rebaixar a si mesmo.
- O último administrador não pode ser removido nem rebaixado.

### Pacientes

- CPF e e-mail únicos.
- CPF armazenado apenas com dígitos.
- Telefone armazenado apenas com dígitos.

### Médicos

- CRM e e-mail únicos.
- Vínculo 1:1 opcional com usuário `DOCTOR`.
- Desativação lógica em vez de exclusão física.
- Médico inativo bloqueia login, tokens e novos agendamentos.

### Agendamentos

- Data, horário inicial, horário final, paciente e médico obrigatórios.
- Horário final precisa ser posterior ao inicial.
- Sobreposição de horário para o mesmo médico é bloqueada.
- Médico só enxerga e atualiza os próprios agendamentos.
- Médico só altera `status` e `notes`.

### Prontuários

- Um prontuário por agendamento.
- Prontuário sempre pertence ao médico autenticado.
- Dados clínicos só são acessíveis ao médico responsável.
- Vínculos com agendamento, paciente e médico são imutáveis após criação.

## Erros

### Formato padrão

Erros de regra de negócio:

```json
{
  "message": "Paciente não encontrado"
}
```

Erros de validação Zod:

```json
{
  "message": "Dados inválidos",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

Violação de unicidade detectada pelo banco:

```json
{
  "message": "Registro já cadastrado"
}
```

Erro inesperado:

```json
{
  "message": "Erro interno do servidor"
}
```

### Códigos e causas comuns

| Status | Quando ocorre                                                                             |
| ------ | ----------------------------------------------------------------------------------------- |
| `400`  | Payload, query ou parâmetro inválido pelo Zod                                             |
| `401`  | Token ausente, inválido ou usuário alterado/inativado                                     |
| `403`  | Papel sem permissão, médico sem vínculo, médico inativo ou acesso a dados de outro médico |
| `404`  | Recurso não encontrado                                                                    |
| `409`  | Duplicidade, conflito de horário, vínculo inválido ou regra de negócio violada            |
| `500`  | Erro não tratado ou configuração ausente, como `JWT_SECRET`                               |

### Mensagens comuns

| Mensagem                                                       | Status | Contexto                                                      |
| -------------------------------------------------------------- | ------ | ------------------------------------------------------------- |
| `No token provided`                                            | `401`  | Nenhum token enviado                                          |
| `Invalid token`                                                | `401`  | Token inválido, expirado ou desatualizado em relação ao banco |
| `Acesso negado`                                                | `403`  | Papel sem permissão na rota                                   |
| `Usuário médico sem vínculo com cadastro de médico`            | `403`  | `DOCTOR` sem `doctors.userId`                                 |
| `Médico inativo`                                               | `403`  | Login ou uso de token por médico desativado                   |
| `Acesso negado a agendamento de outro médico`                  | `403`  | Médico acessando agenda alheia                                |
| `Médico só pode atualizar status e observações do agendamento` | `403`  | Médico tentando alterar outros campos                         |
| `Acesso negado a prontuário de outro médico`                   | `403`  | Médico acessando prontuário alheio                            |
| `Horário já ocupado para este médico`                          | `409`  | Sobreposição de agenda                                        |
| `Já existe prontuário para este agendamento`                   | `409`  | Duplicidade de prontuário                                     |
| `Paciente não corresponde ao agendamento`                      | `409`  | Inconsistência na criação do prontuário                       |
| `Médico não corresponde ao agendamento`                        | `409`  | Inconsistência na criação do prontuário                       |

## Testes

O projeto usa **Vitest** com ambiente `node` e cobertura configurada para `src/**/*.ts`.

```bash
npm run test:run --workspace=api
npm run test:coverage --workspace=api
```

Arquivos de teste seguem o padrão `src/**/*.test.ts`.

> A suíte atual é enxuta e cobre a configuração de banco. Recomenda-se ampliar os testes de services, middlewares e rotas antes de evoluções maiores.

## Build e produção

```bash
npm run build --workspace=api
npm start --workspace=api
```

O build gera `dist/app.js` em formato ESM. Para produção:

1. Configure `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `PORT` e, se houver proxy reverso, `TRUST_PROXY`.
2. Execute as migrations no banco de destino.
3. Rode o seed do administrador apenas no primeiro provisionamento.
4. Exponha a API atrás de um proxy reverso com HTTPS.
5. Aponte `CORS_ORIGIN` para a origem exata do frontend.
6. Não versione o arquivo `.env`.

### Considerações de segurança

- Senhas nunca são retornadas nas respostas.
- O papel e o vínculo do médico são revalidados no banco a cada requisição autenticada.
- O token tem validade configurável via `JWT_EXPIRES_IN`.
- O sistema não possui cadastro público de usuários.
- Headers de segurança via Helmet e CORS restrito à origem configurada.
- Rate limit global e limite mais rígido no `/login`.
- Limite de payload JSON e sanitização de body/params/query contra XSS e HTTP Parameter Pollution.

## Solução de problemas

| Sintoma                                            | Causa provável                                | Solução                                               |
| -------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------- |
| `DATABASE_URL environment variable is not defined` | `.env` ausente                                | Crie `apps/api/.env` e defina `DATABASE_URL`          |
| `ECONNREFUSED 5432`                                | PostgreSQL não iniciado                       | `npm run db:up`                                       |
| `relation "users" does not exist`                  | Migrations pendentes                          | `npm run db:migrate --workspace=api`                  |
| Login retorna `401`                                | Senha/e-mail incorretos ou seed não executado | Execute o seed e confira as credenciais               |
| Login de médico retorna `403`                      | Usuário sem vínculo ou médico inativo         | Vincule via `PATCH /doctors/:id` e confira `isActive` |
| `401` após alteração de usuário                    | Token antigo com dados desatualizados         | Faça login novamente                                  |
| Erro de CORS no front                              | Origem divergente                             | Ajuste `CORS_ORIGIN`                                  |
| `JWT secret is not defined`                        | `JWT_SECRET` ausente                          | Defina a variável no `.env`                           |

## Limitações atuais

- Sem paginação, ordenação configurável ou busca server-side nas listagens.
- Sem documentação OpenAPI/Swagger.
- Sem refresh token ou revogação centralizada de sessão.
- Sem transações explícitas nas operações compostas; a verificação de conflito de agenda é feita na camada de serviço e não por constraint de exclusão no banco.
- Sem trilha de auditoria para alterações em prontuários e agendamentos.
- Cobertura de testes ainda inicial.
