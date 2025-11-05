# Testcase Management Backend (Node.js + Express + PostgreSQL, no Prisma)

This backend is designed for your **Testcase Management** module, with:
- User authentication (register + login, JWT)
- Testcase CRUD APIs
- Dashboard summary API (under testcase management)

It uses **plain PostgreSQL via `pg`**, no ORM.

## Tech stack

- Node.js + Express
- PostgreSQL (`pg` driver)
- JWT authentication
- bcrypt password hashing
- dotenv for configuration

## 1. Install dependencies

```bash
npm install
```

## 2. Configure database

Create a PostgreSQL database (e.g. `testcase_db`), then run:

```bash
psql -d testcase_db -f schema.sql
```

(or use any tool to run `schema.sql`).

## 3. Configure environment

```bash
cp .env.example .env
```

Update `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/testcase_db
PORT=4000
JWT_SECRET=your-secret
```

## 4. Run the server

```bash
npm run dev
```

Server runs at `http://localhost:4000`.

---

## API Overview

### Health check

```http
GET /api/health
```

### Auth

```http
POST /api/auth/register
Content-Type: application/json
{
  "name": "Aleena",
  "email": "aleena@example.com",
  "password": "secret123"
}
```

```http
POST /api/auth/login
Content-Type: application/json
{
  "email": "aleena@example.com",
  "password": "secret123"
}
```

Response includes `token` and `user`.  
Use the token in:

```http
Authorization: Bearer <token>
```

---

## Testcase Management (protected)

Base path: `/api/testcases`

### List testcases

```http
GET /api/testcases
Authorization: Bearer <token>
```

Optional query params:

- `projectId`
- `moduleId`

### Create testcase

```http
POST /api/testcases
Authorization: Bearer <token>
Content-Type: application/json

{
  "moduleId": "<module-uuid>",
  "title": "Login with valid credentials",
  "preconditions": "User exists",
  "priority": "HIGH",
  "status": "READY",
  "automationStatus": "MANUAL"
}
```

### Get one

```http
GET /api/testcases/:id
Authorization: Bearer <token>
```

### Update

```http
PUT /api/testcases/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated title"
}
```

### Delete

```http
DELETE /api/testcases/:id
Authorization: Bearer <token>
```

---

## Dashboard (inside Testcase Management)

Endpoint:

```http
GET /api/testcases/dashboard/summary
Authorization: Bearer <token>
```

Optional:

```http
GET /api/testcases/dashboard/summary?projectId=<project-uuid>
```

Response:

```json
{
  "success": true,
  "data": {
    "scope": "global",
    "projectId": null,
    "projects": {
      "total": 0,
      "active": 0
    },
    "testcases": {
      "total": 0
    },
    "executions": {
      "totalExecuted": 0,
      "statusBreakdown": {
        "PASS": 0,
        "FAIL": 0,
        "BLOCKED": 0,
        "NOT_EXECUTED": 0
      },
      "failureRate": 0
    }
  }
}
```

---

You can now wire your **NammaQA frontend** to:

- `/api/auth/*` for login/register
- `/api/testcases/*` for testcase pages
- `/api/testcases/dashboard/summary` for dashboard tiles and charts.

From here, you can add more modules (projects, modules, runs, issues) under `src/modules/` following the same style.
