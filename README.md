# TaskFlow Backend (Express + PostgreSQL)

## 1) Overview
This repository contains the backend implementation for the TaskFlow assignment.  
It provides JWT-based authentication, project management, task management, role-safe access control, migration-based PostgreSQL schema management, and Dockerized local setup.

## 🛠 Technology Stack

**Core Language & Runtime:**
- **JavaScript (ES6+)**: The primary programming language used.
- **Node.js**: The reliable JavaScript runtime environment executing the backend logic.

**Libraries & Frameworks:**
- **Express (`express`)**: A fast, unopinionated, and minimalist web framework for Node.js used for API routing and middleware.
- **PostgreSQL (`pg`)**: The robust relational database used for data persistence. The `pg` (node-postgres) client is used for executing raw SQL queries without an ORM.
- **Zod (`zod`)**: Used for robust, declaration-based schema validation of all incoming API requests.
- **JSON Web Token (`jsonwebtoken`)**: Used for secure, stateless user authentication and issuing access tokens.
- **Bcrypt (`bcrypt`)**: Employed for secure password hashing (cost factor 12) and verification.


**Infrastructure & Tooling:**
- **Docker & Docker Compose**: Used for containerization, providing a consistent local development setup that automatically provisions the database.

## 2) Architecture Decisions
- **Thin controllers, model-driven DB access**: controllers handle request/response flow; all SQL is isolated in `models/`.
- **Migration-first schema**: no runtime auto-create; schema is managed through SQL migration files with explicit up/down support.
- **Validation middleware**: request validation is centralized in reusable middleware and Zod schemas for consistency and cleaner controllers.
- **JSON-only API contract**: all endpoints return JSON and use consistent error envelopes per assignment.
- **Auth and permission boundaries**:
  - Authentication (`401`) is separated from authorization (`403`).
  - Project and task ownership checks are enforced server-side.
- **Operational simplicity**: migrations and seeding run automatically at container startup for a zero-manual-step Docker flow.

Tradeoffs:
- No ORM used to keep SQL explicit and easy to review.
- Integration tests are not yet implemented (documented below in section 7).

## 3) Running Locally
Prerequisite: Docker Desktop (or Docker Engine + Compose plugin).

```bash
git clone <your-repository-url>
cd taskflow
cp .env.example .env
docker compose up --build
```

API base URL:

```text
http://localhost:3000
```

## 4) Running Migrations
Migrations run automatically when the API container starts.

Manual commands (non-Docker):

```bash
npm install
npm run migrate
```

Available scripts:

```bash
npm run migrate
npm run migrate:down
npm run seed
npm run start:local
```

`start:local` runs migration + seed + app startup in sequence.

## 5) Test Credentials
Seeded test account:

```text
Email:    test@example.com
Password: password123
```

## 6) API Reference
### Authentication
- `POST /auth/register`
- `POST /auth/login`

### Projects
- `GET /projects?page=1&limit=20`
- `POST /projects`
- `GET /projects/:id`
- `PATCH /projects/:id`
- `DELETE /projects/:id`
- `GET /projects/:id/stats`

### Tasks
- `GET /projects/:id/tasks?status=todo&assignee=<uuid>&page=1&limit=20`
- `POST /projects/:id/tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`

### Error format
- Validation error (`400`)
  - `{ "error": "validation failed", "fields": { "fieldName": "message" } }`
- Unauthenticated (`401`)
  - `{ "error": "unauthorized" }`
- Forbidden (`403`)
  - `{ "error": "forbidden" }`
- Not found (`404`)
  - `{ "error": "not found" }`

Postman collection:
- `postman/taskflow-backend.postman_collection.json`

## 7) What I'd Do With More Time
- Add at least 3 integration tests (auth and task permission flows).
- Add CI pipeline with migration verification + tests on pull requests.
- Add richer API docs with concrete request/response examples for every endpoint.
- Add performance indexes based on query plans from realistic data volumes.
