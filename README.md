# Sweety – Blood Glucose Tracker

A small web app where a diabetes patient records up to 4 blood glucose readings a day and views daily, month-to-date and previous month reports.

**Stack:** React (Vite), Node.js, Express, PostgreSQL

## Run with Docker

The quickest way to try the app. Only Docker is needed.

```bash
docker compose up --build -d --wait
docker compose exec server node src/db/seed.js
```

Open http://localhost:8080 and log in with `demo@sweety.test` / `demo1234`.

Stop it with `docker compose down`. Add `-v` to also delete the data.

Two optional variables can be set before starting: `JWT_SECRET`, and `TZ` (default `Asia/Kolkata`).

## Requirements

For running without Docker:

- Node.js 22.13 or later
- PostgreSQL 15 or later, running locally

## Setup

### 1. Install

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Create the databases

```bash
createdb sweety
createdb sweety_test
```

`sweety_test` is only for tests, which clear its tables.

### 3. Add environment variables

```bash
cd ../server
cp .env.example .env
```

In `.env`, replace `YOUR_USERNAME` with your PostgreSQL user and set `JWT_SECRET` to a long random string.

### 4. Create the tables and demo data

```bash
npm run db:setup
npm run db:seed
```

Demo login: `demo@sweety.test` / `demo1234`

## Run

Use two terminals.

```bash
cd server && npm run dev
```

```bash
cd client && npm run dev
```

Open http://localhost:5173.

## Test

Server:

```bash
cd server && npm test
```

Client (needs no database):

```bash
cd client && npm test
```

## API

All routes except signup and login need an `Authorization: Bearer <token>` header.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/readings` | List readings, newest first (`?page=1&limit=20`, limit up to 100) |
| POST | `/api/readings` | Add a reading |
| PUT | `/api/readings/:id` | Edit a reading |
| DELETE | `/api/readings/:id` | Delete a reading |
| GET | `/api/reports?date=YYYY-MM-DD` | All three reports |

## Project structure

```
server/src
  features/     auth, readings and reports
  db/           connection, schema and seed
  middleware/   login check and error handling
client/src
  features/     auth, dashboard, readings and reports
  api/          requests to the server
```

## Screenshots

![Log in](docs/screenshots/login.png)

![Dashboard with reports](docs/screenshots/dashboard.png)

![Validation message](docs/screenshots/validation.png)

## Notes

### Assumptions

- The assignment title says MERN but asks for PostgreSQL, so PostgreSQL is used and MongoDB is not.
- Passwords need at least 8 characters.
- "Future date" is checked against the server's time zone.
- A unique rule on user, date and slot also keeps each day to 4 readings.

### With more time

- Keep the login token in an HTTP-only cookie instead of local storage, so injected scripts cannot read it.
- Limit repeated login attempts to slow down password guessing.
- Use each user's time zone, so "today" is correct for people outside the server's zone.
- Show the full reading history in the app, using the paginated list.
- Extend the frontend tests to login and reports, as only the reading form is covered now.
