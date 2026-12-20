# library-api-testing

Backend REST API for managing a library catalog with JWT authentication, built with Node.js, Express.js, SQLite, Prisma ORM, and tested with Jest & Supertest.

## Project Structure

```
library-api-testing/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── lib/
│   │   └── prisma.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── bookRoutes.js
│   ├── app.js
│   └── server.js
├── tests/
│   └── api.test.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (already pre-populated in `.env`, or copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

3. Generate Prisma Client and push the SQLite schema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

## Running the Server

```bash
npm start
```

The server listens on `PORT` from `.env` (default `3000`).

## Running Automated Tests

```bash
npm test
```

Runs Jest with `--runInBand --verbose` against `tests/api.test.js` (17 test cases covering authentication and Book CRUD).

## API Endpoints

- `POST /api/auth/register` — Register a new user (`{ name, email, password }`)
- `POST /api/auth/login` — Authenticate and receive a JWT (`{ email, password }`)
- `GET /api/books` — List all books (public)
- `GET /api/books/:id` — Get a book by ID (public)
- `POST /api/books` — Create a book (Bearer token required)
- `PUT /api/books/:id` — Update a book by ID (Bearer token required)
- `DELETE /api/books/:id` — Delete a book by ID (Bearer token required)
