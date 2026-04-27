# Content Broadcasting System

## Tech Stack
- Node.js
- Express
- PostgreSQL (Docker)
- JWT Auth

## Features
- Authentication & RBAC
- Content upload
- Approval workflow
- Scheduling & rotation engine
- Public broadcasting API

## Setup

### 1. Clone repo
git clone ...

### 2. Start DB
docker compose up -d

### 3. Install deps
npm install

### 4. Run server
npm run dev

## API Endpoints

### Auth
POST /auth/register
POST /auth/login

### Teacher
POST /content
GET /content/my

### Principal
GET /content/pending
POST /content/:id/approve
POST /content/:id/reject

### Public
GET /content/live/:teacherId

## Assumptions
- Rotation is per subject
- Single active content returned
- Local file storage used

## Skipped Features
- S3 upload
- Redis caching