# TaskBoard – Trello Clone

A full-stack student project management board built with Express, MongoDB/Mongoose and React (Vite).

## Features
- Register/login with bcrypt password hashing, short-lived JWT access tokens and rotating refresh tokens (stored hashed in MongoDB).
- Roles: board owner, member and admin. Board membership is checked on protected routes; only owners/admins can manage board settings and members.
- Create, update and delete boards, lists and cards.
- Move cards between lists, assign board members, add labels and due dates.
- Card comments and board activity feed.
- Invite members by email address (creates an invitation record; invited user accepts after registering/logging in).
- **My Work**: assigned cards that are overdue or due within the next seven days.

## Requirements
- Node.js 18+
- MongoDB local instance or MongoDB Atlas connection string

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env and set MONGO_URI and JWT secrets
npm install
npm run dev
```
Backend runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### 2. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL, normally `http://localhost:5173`.

## Environment
Backend `.env`:
- `MONGO_URI`: MongoDB connection string
- `JWT_ACCESS_SECRET`: long random secret for access tokens
- `JWT_REFRESH_SECRET`: different long random secret for refresh tokens
- `CLIENT_URL`: frontend origin
- `PORT`: backend port

## Demo workflow
1. Register an account.
2. Create a board.
3. Add lists such as To Do, In Progress and Done.
4. Open a list and create cards.
5. Assign cards to yourself or another board member.
6. Add due dates, labels and comments.
7. Invite another registered user by their email address. The invitation appears in that user's Invitations section; they can accept it.
8. Use My Work to see overdue and upcoming assigned cards.

## API overview
All routes are prefixed by `/api`.
- `/auth`: register, login, refresh, logout, current user
- `/boards`: board CRUD, members, invites, activity
- `/lists`: list CRUD and reorder
- `/cards`: card CRUD, move, comments
- `/work`: current user's overdue and due-this-week cards

The frontend stores the access token in memory (React context) and the refresh token in an HttpOnly cookie. On page refresh, it silently requests a new access token. For production, use HTTPS, secure cookies, rate limiting, validation, CSRF protections appropriate to your deployment, and a managed secret store.
