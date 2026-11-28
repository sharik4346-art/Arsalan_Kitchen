# Arsalan Kitchen — Host Stand, Reservation & Floor Management System

A modern full-stack hospitality operations web application built for **Arsalan Kitchen** (Royal Mughlai, Dum Biryani & Kebab Dining). Designed with a **Nocturnal Brass & Velvet** dark luxury atelier theme (plus a **Day Service** warm parchment light theme toggle), an architectural 12-table floor blueprint, a live walk-in waitlist queue, signature dish pre-orders, and a zero-config **Node.js 24 + SQLite** REST API.

---

## Visual Preview

### Host Stand Dashboard (Evening Dark Atelier)
![Arsalan Kitchen Host Dashboard - Evening Dark](./docs/screenshots/dashboard-dark.png)

### Architectural Floor Plan (12 Tables · 3 Dining Zones)
![Arsalan Kitchen Architectural Floor Plan](./docs/screenshots/floor-plan.png)

### Reservations Ledger & Signature Pre-Orders
![Arsalan Kitchen Reservations Ledger](./docs/screenshots/reservations-ledger.png)

### Live Walk-in Waitlist Queue
![Arsalan Kitchen Walk-in Waitlist Queue](./docs/screenshots/waitlist-queue.png)

### Table Reservation Studio
![Arsalan Kitchen Table Reservation Studio](./docs/screenshots/booking-studio.png)

### Day Service Theme (Warm Parchment Light Mode)
![Arsalan Kitchen Day Service Light Theme](./docs/screenshots/dashboard-light.png)

---

## Key Features

- **Architectural Dining Floor Plan (`/tables`)**
  - 12 dining tables (`A-1` to `A-12`) across 3 curated Arsalan Kitchen zones:
    - **Diwan Hall** (`A-1`–`A-4`) — Grand main dining
    - **Zaffran Veranda** (`A-5`–`A-8`) — Open-air lantern courtyard
    - **Shahi Dastarkhwan** (`A-9`–`A-12`) — Private royal alcoves
  - Custom table geometry (`round` 2-tops, `square` 4-tops, `banquet` 6-tops, `majlis` 8-tops) with status-tinted seat indicators, guest & pre-order previews, one-click `Seat Now` / `Free Table` actions, and a keyboard-accessible status override modal.
- **Smart Auto-Assignment & Booking Studio (`/new-reservation`)**
  - Interactive party-size pills (`1`–`8`), Lunch/Dinner visual time-slot grid, and a **live best-fit table preview** before submitting.
  - Closest-capacity matching (`capacity >= party_size` ordered by `capacity ASC`) prevents seat wastage and overbooking.
  - **Signature Dum & Kebab Pre-Orders** (*Royal Mutton Dum Biryani*, *Awadhi Galouti Platter*, *Murgh Reshmi Kebab*, *Nihari Khas*, *Shahi Zafrani Firni*) attached directly to reservations.
- **Live Walk-in Waitlist Queue (`/waitlist`)**
  - Log arriving walk-in parties with preferred zone and quoted wait time.
  - Real-time table readiness matching and one-click **"Seat at Best Table"** that converts a walk-in into a seated reservation and updates the floor plan atomically.
- **Reservations Ledger (`/reservations`)**
  - Real-time search (guest name, phone, email, or table number), date filter, status filter tabs with live counts, slide-over **Edit Reservation Drawer**, and **Export CSV** for end-of-shift reporting.
- **Evening Dark & Day Light Theme Toggle**
  - Built-in theme switcher persisted to `localStorage`, backed by a complete CSS custom property design system.
- **Resilient State + Zero-Config SQLite Backend**
  - Node.js 24 native `node:sqlite` + Express REST API with atomic transactions, paired with `localStorage` caching fallback in React.

---

## Project Structure

```text
arsalan-kitchen/
├── backend/
│   ├── database/
│   │   └── arsalan_kitchen.sqlite   # Auto-created & seeded SQLite database
│   ├── db.js                        # Schema initialization & Arsalan Kitchen seed data
│   ├── server.js                    # Express REST API (/api/tables, /api/reservations, /api/waitlist)
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── favicon.svg              # Custom Arsalan Kitchen arched brass emblem
│   ├── src/
│   │   ├── components/              # AppShell, MetricsCards, TableFloorPlan, ReservationForm, Toast, Footer
│   │   ├── context/                 # KitchenContext (useReducer + localStorage fallback + theme)
│   │   ├── pages/                   # Dashboard, FloorPlanPage, ReservationsPage, WaitlistPage, NewReservationPage
│   │   ├── styles/                  # index.css (Nocturnal Brass & Velvet + Day Service tokens)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── docs/
│   └── screenshots/                 # High-resolution app previews for GitHub README
├── package.json                     # Root scripts (npm run dev, npm run build)
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js v24+** (uses built-in `node:sqlite` — no external database server required)
- **npm 10+**

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Run Full-Stack Development Server
```bash
npm run dev
```
- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:8000`

### 3. Build for Production
```bash
npm run build
```

---

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health and database driver status |
| `GET` | `/api/tables` | Fetch all 12 dining tables with active guest & pre-order details |
| `PUT` | `/api/tables/:id` | Update table status (`available`, `occupied`, `reserved`) |
| `GET` | `/api/reservations` | Fetch reservations (supports `?date=`, `?status=`, `?search=`) |
| `POST` | `/api/reservations` | Create booking with best-fit auto-assignment & signature pre-orders |
| `PUT` | `/api/reservations/:id` | Update guest details, table assignment, or lifecycle status |
| `DELETE` | `/api/reservations/:id` | Remove reservation and release its assigned table |
| `GET` | `/api/waitlist` | List active walk-in waitlist parties |
| `POST` | `/api/waitlist` | Add a walk-in party to the queue |
| `POST` | `/api/waitlist/:id/seat` | Auto-assign best available table & seat the walk-in party |
| `DELETE` | `/api/waitlist/:id` | Remove a party from the waitlist |
