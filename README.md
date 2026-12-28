# Cursos Online - Projeto 14

API REST em **NestJS** + **MongoDB (Mongoose)** para gerenciar cursos, aulas, inscrições, progresso de alunos e estoque, com autenticação JWT. O frontend React permite login, dashboard e CRUD de cursos.

Não há reprodução de vídeo, upload de arquivos, emissão de certificados nem painel administrativo completo nesta versão.

## Tecnologias

- **Frontend:** React 18, React Router, Axios, CSS próprio
- **Backend:** Node.js 18+, NestJS 10 (`@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express` como adapter HTTP), Mongoose
- **Banco:** MongoDB
- **Autenticação:** JWT (`jsonwebtoken`) e hash com `bcryptjs`; rotas protegidas por um `AuthGuard` nativo do NestJS
- **Testes:** Jest (estruturais e de integração com MongoDB)

## Estrutura

```
backend/
  server.js                 # bootstrap NestJS, CORS e conexão MongoDB
  src/
    app.module.js           # módulo raiz com todos os controllers
    controllers/            # classes com a regra de negócio
    routes/                 # controllers decorados com decorators nativos do NestJS
    middleware/auth.js      # AuthGuard (JWT)
    models/
    utils/
  tests/courses.test.js
frontend/
  src/
    config.js
    pages/
    services/
  public/
```

## Configuração

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start        # ou npm run dev
```

Variáveis de ambiente:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | Sim | Segredo para assinar/validar tokens JWT. O servidor não inicia sem ela. |
| `MONGO_URI` | Recomendada | URI do MongoDB. Padrão: `mongodb://localhost:27017/cursosonline_db`. |
| `PORT` | Não | Porta HTTP do backend. Padrão: `5000`. |
| `CORS_ORIGIN` | Não | Origens permitidas, separadas por vírgula. Sem valor, libera todas. |

O backend precisa de um MongoDB acessível. Exemplo com Docker:

```bash
docker run -d --name cursos-mongo -p 27017:27017 mongo:7
```

### Frontend

```bash
cd frontend
npm install
npm start        # http://localhost:3000
```

O frontend usa `REACT_APP_API_URL` (padrão `http://localhost:5000`). A tela de login autentica em `/api/auth/login`; o usuário pode ser criado via `POST /api/auth/register`. A rota `/cursos` lista, cria, edita e remove cursos usando `/api/courses`.

## API

Exceto `/api/health` e `/api/auth/*`, todas as rotas exigem `Authorization: Bearer <token>` e retornam `401` com `{ "error": "..." }` quando o token falta ou é inválido. Erros de validação/negócio retornam `{ "error": "..." }` com o status HTTP adequado.

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica se o servidor está online. |
| `POST` | `/api/auth/register` | Cria usuário (`name`, `email`, `password`, `role` opcional: `admin`, `gerente`, `funcionario`, `cliente`). Retorna `201` com token e usuário sem senha. |
| `POST` | `/api/auth/login` | Autentica com `email` e `password`. Retorna `200` com token JWT (validade de 1h) e usuário. |

### Cursos (`Course`)

Campos: `title` (obrigatório), `description`, `startDate`, `endDate`, `credits` (padrão `0`), `category` (`eletronico`, `moveis`, `alimentos`, `vestuario`, `oficina`, `outros`; padrão `outros`), `price` (padrão `0`) e `instructorId`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/courses` | Lista cursos; aceita `?category=`. |
| `GET` | `/api/courses/{id}` | Busca curso por ID. |
| `POST` | `/api/courses` | Cria curso (`title` obrigatório). |
| `PUT` | `/api/courses/{id}` | Atualiza curso. |
| `DELETE` | `/api/courses/{id}` | Remove curso. |

### Aulas (`Lesson`)

Campos: `title` e `courseId` (obrigatórios), `type` (`video`, `texto` ou `pdf`; obrigatório na criação), `videoUrl`, `text`, `pdf`, `durationMinutes`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/lessons` | Lista aulas; aceita `?courseId=`. |
| `GET` | `/api/lessons/{id}` | Busca aula por ID. |
| `POST` | `/api/lessons` | Cria aula. |
| `PUT` | `/api/lessons/{id}` | Atualiza aula. |
| `DELETE` | `/api/lessons/{id}` | Remove aula. |

### Inscrições (`Enrollment`)

Campos: `studentId` e `courseId` (obrigatórios, ObjectId), `role` (`student` ou `instructor`; padrão `student`), `enrolledAt`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/enrollments` | Lista inscrições; aceita `?courseId=`. |
| `GET` | `/api/enrollments/{id}` | Busca inscrição por ID. |
| `POST` | `/api/enrollments` | Cria inscrição; rejeita aluno já inscrito no mesmo curso. |
| `PUT` | `/api/enrollments/{id}` | Atualiza inscrição. |
| `DELETE` | `/api/enrollments/{id}` | Remove inscrição. |

### Progresso (`Progress`)

Campos: `studentId`, `courseId`, `lessonId` (obrigatórios), `completed` (booleano), `percentage` (0 a 100; valores fora do intervalo são limitados a 0/100).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/progress` | Lista progresso; aceita `?studentId=`, `?courseId=` e `?lessonId=`. |
| `GET` | `/api/progress/{id}` | Busca progresso por ID. |
| `POST` | `/api/progress` | Cria registro de progresso. |
| `PUT` | `/api/progress/{id}` | Atualiza progresso. |
| `DELETE` | `/api/progress/{id}` | Remove progresso. |

### Estoque (`Inventory`)

Campos: `name` e `sku` (obrigatórios; `sku` único), `quantity` (padrão `0`), `minQuantity` (padrão `5`), `maxQuantity` (padrão `100`), `unit` (padrão `un`), `category` (mesmas categorias de curso; padrão `outros`), `price`, `supplier`, `status` (`ativo`, `inativo`, `esgotado`; padrão `ativo`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/estoque` | Lista itens; aceita `?category=` e `?lowStock=true`. |
| `GET` | `/api/estoque/{id}` | Busca item por ID. |
| `POST` | `/api/estoque` | Cria item. |
| `PUT` | `/api/estoque/{id}` | Atualiza item. |
| `DELETE` | `/api/estoque/{id}` | Remove item. |
| `PUT` | `/api/estoque/{id}/stock` | Atualiza quantidade (`{ "quantity": 10 }`). |

## Testes

```bash
cd backend
npm test
```

- Sem `MONGO_URI`, executam 5 testes estruturais (models, controllers NestJS, validação de curso, ausência de Express direto, health/autenticação).
- Com `MONGO_URI`, executam também 6 testes de integração contra MongoDB (registro/login/tokens, CRUD de cursos, aulas, inscrições, progresso e estoque, incluindo atualização de estoque).

Exemplo:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/cursos_test npm test
```

No PowerShell:

```powershell
$env:MONGO_URI="mongodb://127.0.0.1:27017/cursos_test"; npm test
```

Build do frontend:

```bash
cd frontend
npm run build
```

## Limitações conhecidas

- A reprodução de vídeo/PDF não está implementada: as aulas apenas armazenam URLs/campos de texto.
- O frontend cobre login, dashboard e CRUD de cursos; aulas, inscrições, progresso e estoque são acessíveis apenas pela API.
- Não há tela de cadastro de usuário no frontend (use `POST /api/auth/register`).
- O `role` do usuário é armazenado no token, mas não há autorização por perfil nas rotas (qualquer usuário autenticado pode gerenciar os cadastros).
- O backend usa `@nestjs/platform-express` como adapter HTTP padrão do NestJS; o código da aplicação não importa Express diretamente.
