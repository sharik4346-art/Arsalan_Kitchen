# Arsalan Kitchen — Host Stand, Reservation & Floor Management System

> A full-stack hospitality operations suite crafted for **Arsalan Kitchen** (Royal Mughlai, Kolkata Dum Biryani & Kebab Dining) — uniting an architectural 12-table dining floor blueprint, intelligent capacity-matched reservations, signature dish pre-orders, a live walk-in waitlist queue, and a zero-config **Node.js 24 + SQLite** REST API.

**Live Demo:** **[https://arsalankitchen.vercel.app/](https://arsalankitchen.vercel.app/)**

---

## Table of Contents

1. [Why This App?](#why-this-app)
2. [Key Benefits](#key-benefits)
3. [Visual Showcase](#visual-showcase)
4. [Core Features](#core-features)
5. [How to Use Arsalan Kitchen](#how-to-use-arsalan-kitchen)
6. [System Architecture & Tech Stack](#system-architecture--tech-stack)
7. [Design System & Theme](#design-system--theme)
8. [Build & Setup Guide](#build--setup-guide)
9. [REST API Reference](#rest-api-reference)
10. [Project Structure](#project-structure)

---

## Why This App?

High-volume heritage dining rooms — especially busy biryani and kebab houses during peak lunch and evening dinner shifts — face four recurring operational bottlenecks:

1. **Seat Wastage & Mismatched Seating:** Placing a party of 2 at a 6-seat banquet table blocks large families during peak dinner hours.
2. **Walk-in Chaos:** Paper waitlists lead to forgotten guests, inaccurate wait quotes, and missed table turnovers.
3. **Kitchen-to-Floor Disconnect:** Signature dishes like slow-sealed *Mutton Dum Biryani* and *Galouti Kebabs* require prep timing; without pre-order visibility at the host stand, guests wait longer after seating.
4. **Fragile Tools Under Shift Pressure:** Traditional admin dashboards rely on heavy databases, clunky dropdowns, and blinding white screens in dimly lit evening dining rooms.

**Arsalan Kitchen** solves all four with a purpose-built, ambient-aware host-stand application that runs cleanly with a single command and stays operational even if the backend temporarily disconnects.

---

## Key Benefits

| Stakeholder | Operational Benefit |
|---|---|
| **Host-Stand & Maître d'** | Instant visual clarity across 12 tables and 3 zones; one-click `Seat Now`, `Free Table`, and `Seat at Best Table` workflows cut guest check-in time to seconds. |
| **Restaurant Management** | Best-fit capacity matching (`capacity >= party_size`, smallest fit first) maximizes cover utilization and eliminates double-bookings; one-click **CSV Export** streamlines end-of-shift reporting. |
| **Kitchen & Chefs** | Guests' **Signature Dum & Kebab Pre-Orders** appear directly on both the Floor Plan and Reservations Ledger so the kitchen can time handi seals and tandoor grills to arrival times. |
| **Dining Guests** | Accurate walk-in wait quotes, smooth celebration/dietary accommodations (*Halal Certified*, *Anniversary Setup*, *Birthday Dessert*, *High Chair*), and zero arrival confusion. |
| **Developers & Operators** | Zero external DB server required (uses Node.js 24's built-in `node:sqlite`), automatic database seeding, and `localStorage` offline cache resilience. |

---

## Visual Showcase

### 1. Host Stand Dashboard — Evening Dark Atelier
Executive overview featuring 4 real-time KPI cards (*Available Tables*, *Active Dining*, *Upcoming Reserved*, *Expected Covers*), an active walk-in queue strip with one-click seating, a compact booking studio, and the live architectural floor blueprint.

![Arsalan Kitchen Host Dashboard - Evening Dark](./docs/screenshots/dashboard-dark.png)

---

### 2. Architectural Floor Plan — 12 Tables Across 3 Dining Zones
Spatial blueprint canvas showing **Diwan Hall** (`A-1`–`A-4`), **Zaffran Veranda** (`A-5`–`A-8`), and **Shahi Dastarkhwan** (`A-9`–`A-12`) with distinct table shapes (round 2-tops, square 4-tops, banquet 6-tops, royal majlis 8-tops), status-tinted chair indicators, guest names, pre-order badges, and instant status controls.

![Arsalan Kitchen Architectural Floor Plan](./docs/screenshots/floor-plan.png)

---

### 3. Reservations Ledger — Search, Filters, Pre-Orders & CSV Export
Scannable operational ledger with instant multi-field search (guest name, phone, email, or table number), date filtering, segmented status tabs with live counts, brass signature pre-order tags, slide-over edit drawer, and one-click CSV export.

![Arsalan Kitchen Reservations Ledger](./docs/screenshots/reservations-ledger.png)

---

### 4. Live Walk-in Waitlist Queue
Dedicated walk-in management view displaying queued parties in priority order, live table-readiness detection (*"Ready now: Table A-6"*), and a single-click **Seat at Table** action that converts a walk-in into a seated reservation and updates the floor plan atomically.

![Arsalan Kitchen Walk-in Waitlist Queue](./docs/screenshots/waitlist-queue.png)

---

### 5. Table Reservation Studio
Full-page booking experience with interactive party-size pills, Lunch/Dinner time-slot pill grid, live best-fit table preview, toggleable **Signature Dum & Kebab Pre-Order** dishes, hospitality request chips, and dining policy cards.

![Arsalan Kitchen Table Reservation Studio](./docs/screenshots/booking-studio.png)

---

### 6. Day Service Theme — Warm Parchment Light Mode
One-click **Evening Dark / Day Service Light** switcher in the sidebar adapts the entire application for sunlit lunch shifts while preserving high-contrast readability and brand warmth.

![Arsalan Kitchen Day Service Light Theme](./docs/screenshots/dashboard-light.png)

---

## Core Features

- **Smart Best-Fit Table Assignment:** Automatically selects the smallest available table that accommodates the requested party size (`capacity >= party_size ORDER BY capacity ASC, id ASC`), preventing empty-seat wastage and overbooking.
- **Automated Status Lifecycle Sync:**
  - New confirmed booking → Assigned table turns **Reserved** (Amber).
  - Guest marked **Seated** → Table turns **Occupied** (Crimson).
  - Booking **Completed** or **Cancelled** / Deleted → Table automatically releases to **Available** (Jade).
- **Signature Dum & Kebab Pre-Orders:** Attach signature dishes (*Royal Mutton Dum Biryani*, *Awadhi Galouti Platter*, *Murgh Reshmi Kebab*, *Nihari Khas*, *Shahi Zafrani Firni*) to any reservation.
- **Live Walk-in Waitlist Conversion:** Queue walk-ins with preferred dining zone and quoted wait time, then seat them onto the best matching open table in one click.
- **Shift Reporting (CSV Export):** Export the currently filtered reservations ledger to a clean `.csv` file for daily reconciliations.
- **Offline-Resilient State Architecture:** React Context + `useReducer` syncs with the SQLite REST API and maintains a seamless `localStorage` fallback cache so the host stand never freezes.

---

## How to Use Arsalan Kitchen

### 1. Monitor Live Service on the Host Dashboard (`/`)
- Review the 4 top KPIs for free tables, active dining, confirmed arrivals, and expected covers.
- Use the **Walk-in Queue Strip** right below the KPIs to seat waiting guests without leaving the dashboard.
- Book a new guest on the left while watching the live floor map update immediately on the right.

### 2. Book a Table (`/new-reservation` or Dashboard Quick Booking)
1. Enter the guest's **Name**, **10-digit Phone**, and **Email**.
2. Pick the **Date**, click a **Party Size** pill (`1`–`8`), and select a **Lunch** or **Dinner** time slot.
3. Check the **Best-fit auto-assign preview** banner (or choose a specific table override from the dropdown).
4. Optionally select **Signature Dum & Kebab Pre-Order** dishes and hospitality chips (*Anniversary Setup*, *Halal Certified*, *High Chair*, etc.).
5. Click **Confirm Reservation** — the table is immediately held and synced across all views.

### 3. Manage Tables on the Floor Plan (`/tables`)
- Filter by zone (**All Zones**, **Diwan Hall**, **Zaffran Veranda**, **Shahi Dastarkhwan**).
- Click **Seat Now** on a reserved table when the guest arrives, or **Free Table** once they depart.
- Click **Status** on any table card to open the status override dialog (supports keyboard `Esc` to dismiss).

### 4. Manage Bookings on the Reservations Ledger (`/reservations`)
- Search instantly by guest name, phone number, email, or table number (e.g., `A-2`).
- Filter by date or click status tabs (`All`, `Confirmed`, `Seated`, `Completed`, `Cancelled`).
- Click **Seat**, **Complete**, or **Cancel** directly on a row, click the **Pencil** icon to open the slide-over **Edit Reservation Drawer**, or click **Export CSV** to download the shift log.

### 5. Manage Walk-ins on the Waitlist Queue (`/waitlist`)
- Add arriving walk-ins using the left form with their preferred zone and quoted wait time.
- When a matching table is free, the green readiness indicator highlights the exact table — click **Seat at A-X** to seat the party and remove them from the queue automatically.

### 6. Switch Between Evening & Day Themes
- Click **Switch to Day Service** / **Switch to Evening Dark** in the bottom-left sidebar at any time. Your preference persists across reloads.

---

## System Architecture & Tech Stack

```mermaid
flowchart LR
    subgraph Frontend ["Frontend — React 18 + Vite 6 + Lucide Icons"]
        Shell["Host-Stand Sidebar Shell + Theme Switcher"]
        Pages["Dashboard | Floor Plan | Reservations | Waitlist | Booking Studio"]
        Ctx["KitchenContext (useReducer + localStorage Fallback)"]
        Shell --> Pages --> Ctx
    end

    subgraph Backend ["Backend — Node.js 24 + Express + Native node:sqlite"]
        TablesAPI["/api/tables (GET, PUT)"]
        ResAPI["/api/reservations (GET, POST, PUT, DELETE)"]
        WaitAPI["/api/waitlist (GET, POST, DELETE, POST /:id/seat)"]
        SQLite[("arsalan_kitchen.sqlite")]
        TablesAPI --> SQLite
        ResAPI --> SQLite
        WaitAPI --> SQLite
    end

    Ctx -- "Vite Dev Proxy (/api/*)" --> TablesAPI
    Ctx -- "Vite Dev Proxy (/api/*)" --> ResAPI
    Ctx -- "Vite Dev Proxy (/api/*)" --> WaitAPI
```

### Technology Breakdown
- **Frontend:** React 18, React Router 6, Vite 6, CSS Modules + CSS Custom Properties, `lucide-react` vector iconography.
- **Backend:** Node.js 24 (`node:sqlite` built-in `DatabaseSync`), Express 4, CORS middleware, atomic SQL transactions (`BEGIN` / `COMMIT` / `ROLLBACK`).
- **Database Tables:**
  - `tables` — `id`, `table_number`, `capacity`, `zone`, `shape`, `status`, `created_at`
  - `reservations` — `id`, `customer_name`, `phone`, `email`, `reservation_date`, `reservation_time`, `party_size`, `special_requests`, `preorder_items` (JSON), `table_id` (FK), `status`, `created_at`
  - `waitlist` — `id`, `guest_name`, `phone`, `party_size`, `preferred_zone`, `quoted_wait`, `notes`, `status`, `created_at`

---

## Design System & Theme

- **Nocturnal Brass & Velvet (Default Evening Theme):**
  - Canvas: Deep Charcoal-Obsidian (`#0E0D0C`)
  - Elevated Surfaces: Smoked Walnut (`#171513` / `#201D1A`)
  - Primary Accent: Burnished Brass Gold (`#D4A853` / `#E3BC6E`)
  - Typography: Warm Ivory (`#F5EFE6`) & Sandstone (`#B6ADA1`)
- **Warm Parchment (Day Service Light Theme):**
  - Canvas: Warm Alabaster (`#F7F3EC`) with Crisp White cards (`#FFFFFF`) and Deep Antique Brass (`#9A6B20`) accents.
- **Typography:** *Cormorant Garamond* (editorial headings, brand wordmark, table numbers) paired with *DM Sans* (operational UI, controls, and `tabular-nums` alignment for times, phone numbers, and cover counts).
- **Semantic Status Tokens:** Botanical Jade (Available), Tandoor Crimson (Occupied), Saffron Amber (Reserved), Royal Sapphire (Seated).

---

## Build & Setup Guide

### Prerequisites
- **Node.js v24.0+** (required for built-in `node:sqlite`)
- **npm 10+**

### 1. Clone & Install All Dependencies
```bash
git clone https://github.com/sharik4346-art/Arsalan_Kitchen.git
cd Arsalan_Kitchen
npm run install:all
```

### 2. Run Full-Stack Development Environment
```bash
npm run dev
```
This launches both servers concurrently via `concurrently`:
- **Frontend (Vite):** `http://localhost:3000` (proxies `/api/*` → `http://localhost:8000`)
- **Backend (Express + SQLite):** `http://localhost:8000` (auto-creates & seeds `backend/database/arsalan_kitchen.sqlite` on first boot)

### 3. Run Servers Individually (Optional)
```bash
# Backend only (port 8000, or override with PORT=...)
npm run server

# Frontend only (port 3000)
npm run client
```

### 4. Production Build
```bash
npm run build
```
- Compiles the React application into `frontend/dist/` via Vite 6 (~44 kB CSS / ~255 kB JS uncompressed; ~8 kB CSS / ~77 kB JS gzipped).
- Preview the production build locally with:
```bash
npm --prefix frontend run preview
```

---

## REST API Reference

| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/api/health` | — | Health check returning service name & SQLite driver status |
| `GET` | `/api/tables` | — | Fetch all 12 dining tables joined with active guest & pre-order details |
| `PUT` | `/api/tables/:id` | `{ "status": "available \| occupied \| reserved" }` | Update a table's status and sync active booking state |
| `GET` | `/api/reservations` | `?date=YYYY-MM-DD`, `?status=...`, `?search=...` | Fetch filtered reservations with assigned table metadata |
| `POST` | `/api/reservations` | `{ customer_name, phone, email, reservation_date, reservation_time, party_size, special_requests, preorder_items, table_id? }` | Validate input, auto-assign closest-capacity table (or validate manual `table_id`), mark table `reserved` |
| `PUT` | `/api/reservations/:id` | Partial or full reservation fields | Update booking details, reassign table, or transition lifecycle status (`seated` → `occupied`, `completed`/`cancelled` → `available`) |
| `DELETE` | `/api/reservations/:id` | — | Delete booking and release its table if no other active booking holds it |
| `GET` | `/api/waitlist` | — | List active walk-in parties waiting in queue |
| `POST` | `/api/waitlist` | `{ guest_name, phone, party_size, preferred_zone, quoted_wait, notes }` | Add a walk-in party to the waitlist queue |
| `POST` | `/api/waitlist/:id/seat` | — | Auto-match best available table (honoring preferred zone when possible), create a `seated` reservation, mark table `occupied`, and clear from queue |
| `DELETE` | `/api/waitlist/:id` | — | Remove a party from the waitlist |

---

## Project Structure

```text
Arsalan_Kitchen/
├── backend/
│   ├── database/
│   │   └── arsalan_kitchen.sqlite    # Auto-initialized SQLite database
│   ├── db.js                         # Schema setup & Arsalan Kitchen seed data
│   ├── server.js                     # Express REST API (tables, reservations, waitlist)
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── favicon.svg               # Custom arched brass AK crest
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppShell.jsx          # Host-stand sidebar, live floor pulse, theme toggle
│   │   │   ├── Footer.jsx            # Dining hours & Park Street concierge footer
│   │   │   ├── MetricsCards.jsx      # 4 real-time KPI cards with progress bars
│   │   │   ├── ReservationForm.jsx   # Party pills, time-slot grid, pre-order selector
│   │   │   ├── TableFloorPlan.jsx    # 12-table architectural blueprint & status modal
│   │   │   └── Toast.jsx             # Theme-aware feedback notifications
│   │   ├── context/
│   │   │   └── KitchenContext.jsx    # useReducer state + API sync + localStorage fallback
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx         # Split-screen host overview + walk-in strip
│   │   │   ├── FloorPlanPage.jsx     # Full-width floor architecture page
│   │   │   ├── ReservationsPage.jsx  # Searchable ledger, CSV export & edit drawer
│   │   │   ├── WaitlistPage.jsx      # Walk-in queue & one-click best-fit seating
│   │   │   └── NewReservationPage.jsx# Full reservation studio & dining policies
│   │   ├── styles/
│   │   │   └── index.css             # Nocturnal Brass & Velvet + Day Service tokens
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── docs/
│   └── screenshots/                  # 6 high-resolution PNG previews
├── .gitignore
├── package.json                      # Root scripts (install:all, dev, server, client, build)
└── README.md
```
