# Content Broadcasting System

A Node.js backend for managing and broadcasting educational content. Teachers upload subject-based material, principals approve or reject it, and approved content is exposed through a public broadcasting endpoint.

## Tech Stack

- **Runtime:** Node.js + Express 5
- **Database:** PostgreSQL (Docker)
- **Auth:** JWT with role-based access control
- **Upload:** Multer local storage
- **Logging:** Winston
- **Security:** Helmet, CORS
- **API Docs:** Swagger UI at `/api-docs`

## Features

- JWT authentication and role-based authorization for `teacher` and `principal`
- Teacher content upload with file validation and scheduling fields
- Approval workflow for pending uploads
- Public broadcasting endpoint for approved live content
- Subject-based scheduling and rotation logic
- Local file uploads stored in `uploads/`

## Folder Structure

```
src/
  config/
  controllers/
  middlewares/
  repositories/
  routes/
  services/
  utils/
  validators/
```

## Setup

### 1. Clone the repository

```bash
git clone <repo-url>
cd content-broadcasting-system
```

### 2. Configure environment

Create `.env` from `.env-example` and set values.

Example `.env`:

```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=content_system
JWT_SECRET=supersecret
```

### 3. Start PostgreSQL

```bash
docker compose up -d
```

This project uses `init/schema.sql` to create the required database tables.

### 4. Install dependencies

```bash
npm install
```

### 5. Start the server

```bash
npm start
```

Server runs at `http://localhost:5000`

### 6. Open Swagger docs

Visit `http://localhost:5000/api-docs`.

---

## API Reference

Base URL: `http://localhost:5000/api/v1`

### Authentication

#### Register

```bash
POST /api/v1/auth/register
Content-Type: application/json
```

Body:

```json
{
  "name": "Jane Doe",
  "email": "jane@school.com",
  "password": "Secret@123",
  "role": "teacher"
}
```

#### Login

```bash
POST /api/v1/auth/login
Content-Type: application/json
```

Body:

```json
{
  "email": "jane@school.com",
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
```

Form fields:
- `title` (required)
- `subject` (required)
- `description` (optional)
- `start_time` (optional, ISO 8601 date-time)
- `end_time` (optional, ISO 8601 date-time)
- `duration` (optional, minutes)
- `file` (required, JPG/PNG/GIF, max 10MB)

Example response:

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

### Principal — Approve Content

```bash
POST /api/v1/content/:id/approve
Authorization: Bearer <principal_token>
```

### Principal — Reject Content

```bash
POST /api/v1/content/:id/reject
Authorization: Bearer <principal_token>
Content-Type: application/json
```

Body:

```json
{
  "reason": "Image quality too low"
}
```

### Public — Live Content

```bash
GET /api/v1/content/live/:teacherId
```

No authentication required.

Example live response:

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

Example no-content response:

```json
{
  "success": true,
  "message": "No content currently broadcasting",
  "data": null
}
```

---

## Implementation Notes

- The public live endpoint returns only approved content that is currently active.
- If uploaded content has no valid `duration`, it is not eligible for broadcasting.
- Approved content must also be within its configured `start_time` and `end_time`.
- Pending or rejected content is never exposed via the public endpoint.
- File uploads are stored locally in `uploads/`.
- Swagger docs are available at `/api-docs`.

## Skipped / Optional Features

The current project does not yet include:

- Redis caching or rate limiting
- S3/cloud storage
- analytics / usage tracking
- email notifications
- full teacher content history endpoint
- subject-only public filtering beyond teacher-specific broadcasting

## Database Schema

See `init/schema.sql` for the current database tables:
- `users`
- `content`
- `content_schedule`

---

See [architecture-notes.txt](./architecture-notes.txt) for design rationale and implementation details.
