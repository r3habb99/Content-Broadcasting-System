# Content Broadcasting System

A Node.js backend for managing and broadcasting educational content. Teachers upload content, principals approve/reject, and approved content is broadcasted via a time-based rotation engine.

## Tech Stack

- **Runtime:** Node.js + Express 5
- **Database:** PostgreSQL 14 (Docker)
- **Auth:** JWT (1-hour expiry)
- **Upload:** Multer (local disk, collision-safe naming)
- **Security:** Helmet, CORS

## Architecture

```
Controller → Service → Repository → Database
```

- **Controllers** — HTTP layer only (parse request, send response)
- **Services** — Business logic, validation, orchestration
- **Repositories** — All raw SQL queries
- **Middlewares** — Auth (JWT), Role-based access, Error handling
- **Validators** — Input validation (wired as route middleware)

See [architecture-notes.txt](./architecture-notes.txt) for detailed design decisions.

## Setup

### 1. Clone the repository

```bash
git clone <repo-url>
cd content-broadcasting-system
```

### 2. Configure environment

```bash
cp .env-example .env
```

Default `.env`:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=content_system
JWT_SECRET=supersecret
```

### 3. Start PostgreSQL (Docker)

```bash
docker compose up -d
```

This auto-runs `init/schema.sql` to create tables.

### 4. Install dependencies

```bash
npm install
```

### 5. Start the server

```bash
npm start
```

Server runs at `http://localhost:5000`

---

## API Endpoints

Base URL: `http://localhost:5000/api/v1`

### Auth

#### Register
```bash
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@school.com",
  "password": "Secret@123",
  "role": "teacher"
}
```

Response:
```json
{
  "success": true,
  "message": "User registered",
  "data": {
    "id": 1,
    "email": "john@school.com",
    "role": "teacher"
  }
}
```

#### Login
```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@school.com",
  "password": "Secret@123"
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Teacher — Upload Content

```bash
POST /api/v1/content/
Authorization: Bearer <teacher_token>
Content-Type: multipart/form-data

Fields:
  title: "Math Chapter 1"
  subject: "maths"
  description: "Chapter 1 notes" (optional)
  start_time: "2026-04-27T10:00:00Z"
  end_time: "2026-04-27T12:00:00Z"
  duration: 5
  file: <image file>
```

Response:
```json
{
  "success": true,
  "message": "Content uploaded, pending approval",
  "data": {
    "id": 1,
    "title": "Math Chapter 1",
    "subject": "maths",
    "file_path": "/uploads/1714200000000-a1b2c3d4e5f6g7h8.jpg",
    "status": "pending"
  }
}
```

### Principal — View Pending Content

```bash
GET /api/v1/content/pending?page=1&limit=10&subject=maths&teacherId=5
Authorization: Bearer <principal_token>
```

Query params:
- `page` — page number, default `1`
- `limit` — items per page, default `10`
- `subject` — optional subject filter (partial match)
- `teacherId` — optional teacher ID filter

Response:
```json
{
  "success": true,
  "message": "Pending content retrieved",
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  }
}
```

### Principal — Approve Content

```bash
POST /api/v1/content/:id/approve
Authorization: Bearer <principal_token>
```

Response:
```json
{
  "success": true,
  "message": "Content approved",
  "data": {
    "id": 1,
    "status": "approved",
    "approved_by": 2,
    "approved_at": "2026-04-27T10:15:00.000Z"
  }
}
```

### Principal — Reject Content

```bash
POST /api/v1/content/:id/reject
Authorization: Bearer <principal_token>
Content-Type: application/json

{
  "reason": "Image quality too low"
}
```

Response:
```json
{
  "success": true,
  "message": "Content rejected",
  "data": {
    "id": 1,
    "status": "rejected",
    "rejection_reason": "Image quality too low"
  }
}
```

### Public — Get Live Broadcasting Content

```bash
GET /api/v1/content/live/:teacherId
```

No authentication required.

Response:
```json
{
  "success": true,
  "message": "Live content retrieved",
  "data": {
    "id": 1,
    "title": "Math Chapter 1",
    "subject": "maths",
    "file_url": "http://localhost:5000/uploads/1714200000000-a1b2c3d4e5f6g7h8.jpg"
  }
}
```

---

## Assumptions

1. **Rotation is per subject** — each subject rotates independently
2. **Single active content returned** — the live API returns one content item at a time
3. **Local file storage** — files stored on disk under `/uploads`
4. **Deterministic rotation** — uses elapsed time from earliest start_time, not random selection
5. **Only teachers upload** — principals only approve/reject
6. **File types** — only JPEG, PNG, GIF images accepted (max 10MB)

## Skipped Features

- **S3/Cloud upload** — using local disk for simplicity
- **Redis caching** — live API queries DB directly
- **WebSocket live updates** — using polling-based approach
- **Email notifications** — no notification on approval/rejection
- **Swagger docs** — API documented in README

## Database Schema

See [init/schema.sql](./init/schema.sql) for full DDL.

| Table | Purpose |
|-------|---------|
| `users` | Teacher/principal credentials + role |
| `content` | Upload metadata, approval status, schedule window |
| `content_schedule` | Rotation order + duration per content |

### Constraints
- `users.role` CHECK: `('teacher', 'principal')`
- `content.status` CHECK: `('pending', 'approved', 'rejected')`
- `content_schedule.content_id` FK with `ON DELETE CASCADE`