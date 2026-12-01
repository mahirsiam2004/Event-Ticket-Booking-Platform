# EventHive – Event & Ticket Booking Platform API

A scalable, modular backend REST API for managing community events, ticket reservations with transactional seat-count inventory, and role-based event organization built with Node.js, TypeScript, Express 5, and PostgreSQL (`pg`).

## Links

- **Live Deployment:** _Add your deployed Render / Railway / Vercel URL here_
- **Interview Video:** _Add your public Google Drive or Unlisted YouTube link here_

## Tech Stack & Architecture

- **Runtime:** Node.js (LTS)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5.x
- **Database:** PostgreSQL using native `pg` (`Pool`) with parameterized SQL queries (`$1`, `$2`, ...) and row-level transactional locking (`FOR UPDATE`) — no ORMs
- **Authentication & Security:** `bcrypt` password hashing, `jsonwebtoken` (JWT) stateless authentication, role-based access control (`attendee`, `organizer`)
- **Validation & Error Handling:** Zod schema validation middleware and centralized error-handling middleware with a custom `AppError` class

### Folder Structure

```text
├── README.md
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   └── index.ts
    ├── db/
    │   └── index.ts
    ├── types/
    │   └── express.d.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate.middleware.ts
    ├── utils/
    │   └── AppError.ts
    └── modules/
        ├── auth/
        │   ├── auth.controller.ts
        │   ├── auth.repository.ts
        │   ├── auth.route.ts
        │   ├── auth.service.ts
        │   └── auth.validation.ts
        ├── event/
        │   ├── event.controller.ts
        │   ├── event.repository.ts
        │   ├── event.route.ts
        │   ├── event.service.ts
        │   └── event.validation.ts
        └── booking/
            ├── booking.controller.ts
            ├── booking.repository.ts
            ├── booking.route.ts
            ├── booking.service.ts
            └── booking.validation.ts
```

## Setup Instructions

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your PostgreSQL connection string and JWT secret:
   ```bash
   cp .env.example .env
   ```
   Variables:
   - `PORT` — Server port (default: `5000`)
   - `DATABASE_URL` — PostgreSQL connection string
   - `JWT_SECRET` — Secret key for signing/verifying JWT tokens
   - `JWT_EXPIRES_IN` — Token expiration (e.g., `7d`)

3. **Run in development mode:**
   ```bash
   npm run dev
   ```

4. **Build and run in production:**
   ```bash
   npm run build
   npm start
   ```

The server automatically initializes the `users`, `events`, and `bookings` tables with all relational and `CHECK` constraints on startup.

## API Documentation

Base URL prefix: `/api/v1`

Protected endpoints accept both `Authorization: Bearer <JWT_TOKEN>` and `Authorization: <JWT_TOKEN>`.

### Authentication Module

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new `attendee` (default) or `organizer` |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT + user summary |

### Events Module

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/events` | Organizer | Create a new event (`available_seats` initialized to `total_seats`) |
| `GET` | `/api/v1/events` | Public | List all events (newest first) or filter via `?search=` (`ILIKE` on title/description) |
| `GET` | `/api/v1/events/:id` | Public | Get a single event with nested `organizer` details |
| `PATCH` | `/api/v1/events/:id` | Event Owner | Partially update event fields and recalculate `available_seats` if `total_seats` changes |
| `DELETE` | `/api/v1/events/:id` | Event Owner | Delete event if no `confirmed` bookings exist (cascade-deletes `cancelled` bookings) |

### Bookings Module

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets for an event (organizers cannot book their own events) |
| `GET` | `/api/v1/bookings` | Authenticated | List the authenticated user's bookings with nested `event` details (newest first) |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking Owner | Cancel a confirmed booking before the event starts and restore `available_seats` |

### Standard Response Format

Success:
```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Error:
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "tickets_booked", "message": "Must be at least 1" }
  ]
}
```
