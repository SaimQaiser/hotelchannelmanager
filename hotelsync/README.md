# HotelSync — Lightweight Channel Manager

A production-grade SaaS frontend that lets hotel owners synchronise **Airbnb** and
**Booking.com** iCal calendars, view a unified booking calendar, and catch double
bookings before they happen.

Built with **React + Vite + TypeScript**, **Material UI**, **TanStack React Query**,
**React Router**, **Axios**, **FullCalendar**, and **Day.js**.

---

## ✨ Features

- **Auth** — login & register with a clean split-screen SaaS layout
- **Dashboard** — stat cards (hotels, rooms, bookings, conflicts), last sync time, and a live activity feed
- **Hotels** — full CRUD with modals
- **Rooms** — full CRUD, filterable by hotel
- **Calendar Sources** — add iCal URLs per room, choose Airbnb / Booking.com, see per-source sync status and last-synced time
- **Calendar** — FullCalendar view, colour-coded (Airbnb = orange, Booking.com = blue, conflict = red), click any booking for full details. Switches to a stacked list view on small screens.
- **Conflicts** — every overlapping reservation highlighted with room, hotel, dates and the channels in conflict
- **Settings** — profile, sync preferences, app info, logout
- **Fully responsive** — collapsible sidebar, adaptive grids, mobile-friendly calendar
- **React Query** everywhere — caching, loading & error states, optimistic invalidation

---

## 🚀 Getting started

```bash
npm install
npm run dev
```

The app runs at **http://localhost:5173**.

> By default the app runs in **mock mode** with realistic seeded data, so you can
> explore the entire product with **no backend required**. Just log in with any
> email and password (the login screen pre-fills demo credentials).

---

## 🔌 Connecting a real backend

The API layer expects a REST backend at `http://localhost:5000/api`.

Toggle between mock data and the live API via environment variables in `.env`:

```bash
# .env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_MOCK=true   # set to false to call the real backend
```

When `VITE_USE_MOCK=false`, every call in `src/services/api.ts` is routed through
the Axios instance (with JWT auth + 401 handling) to these endpoints:

| Resource  | Endpoints |
|-----------|-----------|
| Auth      | `POST /auth/login`, `POST /auth/register`, `GET /auth/me` |
| Hotels    | `GET/POST /hotels`, `PUT/DELETE /hotels/:id` |
| Rooms     | `GET/POST /rooms`, `PUT/DELETE /rooms/:id` |
| Sources   | `GET/POST /sources`, `DELETE /sources/:id`, `POST /sources/:id/sync`, `POST /sources/sync-all` |
| Bookings  | `GET /bookings`, `GET /conflicts` |
| Dashboard | `GET /dashboard/stats`, `GET /dashboard/activity` |

---

## 📜 Scripts

| Command           | Description                       |
|-------------------|-----------------------------------|
| `npm run dev`     | Start the Vite dev server         |
| `npm run build`   | Type-check and build for production |
| `npm run preview` | Preview the production build       |
| `npm run lint`    | Run ESLint                         |

---

## 🗂 Project structure

```
src/
├── components/
│   ├── common/        # StatCard, StatusChip, States, ConfirmDialog, PageHeader, Logo
│   ├── layout/        # Sidebar, Topbar, AppLayout
│   └── ProtectedRoute.tsx
├── context/           # AuthContext
├── hooks/             # useHotels, useRooms, useCalendarSources, useDashboard
├── pages/
│   ├── auth/          # AuthShell, LoginPage, RegisterPage
│   ├── DashboardPage.tsx
│   ├── HotelsPage.tsx
│   ├── RoomsPage.tsx
│   ├── CalendarSourcesPage.tsx
│   ├── CalendarPage.tsx
│   ├── ConflictsPage.tsx
│   └── SettingsPage.tsx
├── services/          # api.ts (Axios + mock branching), queryClient.ts
├── theme/             # MUI theme + brand tokens
├── types/             # shared domain types
├── utils/             # format helpers, mock data
├── App.tsx            # routes
└── main.tsx           # providers + entry
```

---

## 🎨 Design

A calm, modern SaaS aesthetic inspired by Stripe and Notion: a teal brand colour,
soft shadows, generous spacing, rounded cards, and the Plus Jakarta Sans / Inter
type pairing.

| Token         | Colour    |
|---------------|-----------|
| Primary (teal)| `#0f766e` |
| Airbnb        | `#f97316` |
| Booking.com   | `#2563eb` |
| Conflict      | `#dc2626` |
