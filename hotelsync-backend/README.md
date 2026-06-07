# HotelSync — Lightweight Channel Manager (Backend)

Production-ready backend for **HotelSync**, a SaaS channel manager that syncs
**Airbnb** and **Booking.com** bookings from **iCal (.ics)** feeds, detects
double-bookings, and serves the dashboard API. No OTA APIs are used — sync is
purely iCal-based.

Built with **Node.js · Express · TypeScript · PostgreSQL · Prisma · Redis ·
BullMQ · node-ical · Zod · express-rate-limit**.

---

## Quick start

```bash
# 1. Start PostgreSQL + Redis (or point .env at your own)
docker compose up -d

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env        # defaults already match docker-compose

# 4. Generate the Prisma client + create the database schema
npm run setup               # = prisma generate && prisma migrate dev --name init

# 5. (optional) Seed demo data — a hotel, rooms, and a deliberate conflict
npm run prisma:seed

# 6. Run the API + background worker together
npm run dev:all
```

- API: **http://localhost:5000** (base path `/api`, matching the frontend)
- Health check: **http://localhost:5000/health**

Run them separately if you prefer:

```bash
npm run dev       # API only (tsx watch)
npm run worker    # sync worker only
```

Demo login after seeding: **demo@hotelsync.app** / **demo12345**

---

## Scripts

| Command                  | Description                                            |
|--------------------------|--------------------------------------------------------|
| `npm run dev`            | Start the API in watch mode (tsx)                      |
| `npm run worker`         | Start the BullMQ sync worker in watch mode             |
| `npm run dev:all`        | Run API + worker together (concurrently)               |
| `npm run build`          | Compile TypeScript to `dist/`                          |
| `npm start`              | Run the compiled API (`dist/server.js`)                |
| `npm run start:worker`   | Run the compiled worker                                |
| `npm run setup`          | `prisma generate` + initial migration                  |
| `npm run prisma:migrate` | Create/apply a dev migration                           |
| `npm run prisma:seed`    | Seed demo data                                         |
| `npm run prisma:studio`  | Open Prisma Studio                                     |
| `npm run typecheck`      | Type-check without emitting                            |

---

## Architecture

Clean, layered separation of concerns:

```
src/
├── config/         env (Zod-validated), prisma client, redis factory, logger
├── middleware/     authMiddleware, rateLimitMiddleware, validate, errorHandler
├── utils/          AppError, asyncHandler, jwt, password (bcrypt)
├── services/       icalService, syncService, conflictService   (core engine)
├── jobs/           syncQueue (BullMQ), syncJob (processor)
├── workers/        syncWorker (standalone process)
├── modules/        feature modules — each: schema · service · controller · routes
│   ├── auth/       register, login, me
│   ├── hotel/      create, list
│   ├── room/       create, list by hotel
│   ├── calendar/   add iCal source, list by room
│   ├── booking/    list by room (with conflict flags)
│   ├── conflict/   list by room
│   └── dashboard/  overview aggregates + manual sync trigger
├── app.ts          Express assembly (security, CORS, rate limit, routes)
└── server.ts       HTTP bootstrap + graceful shutdown
```

Each module owns a **Zod schema** (validation), a **service** (business logic +
Prisma access), a **controller** (HTTP glue), and **routes** (wiring +
middleware). Services enforce **ownership** — a user can only ever read or
mutate hotels/rooms/sources that belong to them.

---

## API reference

All `/api` routes are rate-limited (100 req / 15 min / IP). Auth routes are
additionally limited to 10 req / 15 min / IP. Protected routes require
`Authorization: Bearer <token>`.

### Auth
| Method | Path                 | Body                          | Notes            |
|--------|----------------------|-------------------------------|------------------|
| POST   | `/api/auth/register` | `{ name?, email, password }`  | returns `{token, user}` |
| POST   | `/api/auth/login`    | `{ email, password }`         | returns `{token, user}` |
| GET    | `/api/auth/me`       | —                             | current user (protected) |

### Hotels (protected)
| Method | Path           | Body                  |
|--------|----------------|-----------------------|
| POST   | `/api/hotels`  | `{ name, location }`  |
| GET    | `/api/hotels`  | — (with `roomCount`)  |

### Rooms (protected)
| Method | Path                    | Body                        |
|--------|-------------------------|-----------------------------|
| POST   | `/api/rooms`            | `{ hotelId, name, type? }`  |
| GET    | `/api/rooms/:hotelId`   | —                           |

### Calendar sources (protected)
| Method | Path                            | Body                                       |
|--------|---------------------------------|--------------------------------------------|
| POST   | `/api/calendar-source`          | `{ roomId, type: AIRBNB\|BOOKING, icalUrl }` |
| GET    | `/api/calendar-source/:roomId`  | —                                          |

Adding a source enqueues an immediate background sync of that feed.

### Bookings & conflicts (protected)
| Method | Path                      | Notes                                   |
|--------|---------------------------|-----------------------------------------|
| GET    | `/api/bookings/:roomId`   | bookings with `isConflict` flags        |
| GET    | `/api/conflicts/:roomId`  | detected overlaps with both bookings    |

### Dashboard (protected)
| Method | Path                       | Notes                                    |
|--------|----------------------------|------------------------------------------|
| GET    | `/api/dashboard/overview`  | stats + recent conflicts + upcoming      |
| POST   | `/api/dashboard/sync`      | trigger an immediate full sync (202)     |

---

## Sync engine

A **BullMQ** repeatable job runs every `SYNC_INTERVAL_MS` (default 10 minutes):

1. Load every `CalendarSource`.
2. Download the `.ics` feed (with timeout + size guards).
3. Parse VEVENTs via `node-ical`.
4. Upsert bookings, **deduplicating by `externalId` (UID)** per room + channel —
   existing bookings are updated when dates/title change; nothing is duplicated.
5. Prune bookings that disappeared from the feed (cancellations).
6. Re-run **conflict detection** for the room.

You can also trigger syncs on demand: adding a source syncs that feed, and
`POST /api/dashboard/sync` re-syncs everything.

## Conflict detection

For each room, every pair of bookings is checked for date-range overlap
(half-open intervals, so checkout == checkin is *not* a conflict). Overlaps are
written to the `Conflict` table with `severity = HIGH` and a human-readable
description. Detection is **idempotent** — stale conflicts are removed when the
underlying overlap is gone, and duplicates are prevented by a unique constraint.

---

## Environment variables

See `.env.example`. Key entries:

| Variable                | Default                          | Purpose                          |
|-------------------------|----------------------------------|----------------------------------|
| `PORT`                  | `5000`                           | API port                         |
| `CORS_ORIGIN`           | `http://localhost:5173`          | frontend origin(s), comma-sep    |
| `DATABASE_URL`          | postgres on `:5432`              | Prisma connection                |
| `REDIS_URL`             | `redis://localhost:6379`         | BullMQ connection                |
| `JWT_SECRET`            | —                                | **set a strong secret**          |
| `JWT_EXPIRES_IN`        | `7d`                             | token lifetime                   |
| `SYNC_INTERVAL_MS`      | `600000`                         | sync cadence (10 min)            |
| `ICAL_FETCH_TIMEOUT_MS` | `15000`                          | per-feed fetch timeout           |
| `ICAL_MAX_BYTES`        | `5242880`                        | per-feed size cap (5 MB)         |

---

## Notes on resilience

- The **API process does not require Redis to boot** — the queue connects lazily,
  so the server stays healthy and serves requests even if Redis or the worker is
  down. Background sync resumes automatically once Redis is reachable.
- Env is validated at startup (Zod); the process exits early with a clear message
  if configuration is missing.
- Centralized error handling maps `AppError`, Zod, JWT, and Prisma errors to
  appropriate HTTP status codes; rate-limit breaches return **429** with JSON.
- Graceful shutdown on `SIGINT`/`SIGTERM` for both the API and the worker.

## Tech stack

Node.js · Express · TypeScript · PostgreSQL · Prisma · Redis · BullMQ ·
node-ical · Zod · express-rate-limit · bcryptjs · jsonwebtoken · helmet · pino
