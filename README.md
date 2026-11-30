# Trường Thọ Restaurant — Frontend

React single-page app for a Vietnamese restaurant: a public website with online table booking and an **AI dish advisor**, plus a staff and admin workspace for the floor map, orders, QR payments, menu management, and reports.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)

> **Live demo:** <https://www.truongtho.online/> ·
 **Backend repo:** <https://github.com/buihuutam05062002/truongtho-be>


## Screenshots

| Menu | AI advisor |
|---|---|
| ![Menu](docs/screenshots/menu.png) | ![AI advisor](docs/screenshots/ai-advisor.png) |
| **Floor map** | **QR payment** |
| ![Floor map](docs/screenshots/floor-map.png) | ![QR payment](docs/screenshots/payment-qr.png) |
| **Dashboard** | **Reports** |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Reports](docs/screenshots/reports.png) |

## Features

**Public site (customers)**
- Home, story, contact, and menu with category filter and search
- AI dish advisor chat with streaming answers
- Table reservation form and "My reservations" page
- Email/password and Google sign-in, loyalty points display

**Staff workspace** (`/admin`)
- Interactive floor map by area, with live table status
- Order screen: add dishes, apply vouchers and loyalty points, transfer table
- Bank-transfer **QR payment** that confirms in real time (Server-Sent Events)
- Reservation desk and quick "new reservation"
- "My tables" view for each waiter
- Printable invoice

**Admin**
- Dashboard with revenue, top dishes, staff performance
- Reports with date filters and CSV export
- Menu and category management with image upload
- Employee and user management with roles

**Quality**
- Role-protected routes and lazy-loaded pages
- Form validation with React Hook Form + Zod
- Server state, caching, and retries with TanStack Query

## Tech stack

| Area | Technology |
|---|---|
| Framework | React 19, React Router 7, Vite 8 |
| Styling / UI | Tailwind CSS 4, shadcn/ui on Base UI, Lucide icons |
| Data | TanStack Query, Axios |
| Forms | React Hook Form, Zod |
| Charts | Recharts |
| Auth | JWT with refresh cookie, `@react-oauth/google` |
| Deploy | Vercel (SPA rewrites in `vercel.json`) |

## Architecture

```mermaid
flowchart LR
    subgraph Browser
      R[React Router] --> F[Feature modules<br/>menu · floor · ordering · invoice · report ...]
      F --> Q[TanStack Query cache]
      Q --> AX[Axios client<br/>token refresh interceptor]
    end
    AX -->|REST /api/v1| BE[Spring Boot API]
    F -. SSE payment events .-> BE
    F -->|Google sign-in| G[Google OAuth]
```

Code is organised by feature (`src/features/<name>`), each with its own API calls, hooks, and components, so pages stay thin.

```
src/
├── app/         router (route definitions, lazy loading, role guards)
├── components/  shared UI components (shadcn)
├── features/    admin, auth, chat, floor, invoice, menu, ordering,
│                product, report, reservation, table, user ...
├── layouts/     public and admin layouts
└── lib/         axios client with token refresh, helpers
```

## Getting started

### Prerequisites
- Node.js 20+
- The [backend](https://github.com/YOUR-USERNAME/be) running locally or deployed

### Setup

```bash
git clone https://github.com/YOUR-USERNAME/truongtho-fe.git
cd truongtho-fe
npm install
cp .env.example .env
```

Edit `.env`:

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL **including** `/api/v1`, e.g. `http://localhost:8080/api/v1` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID (same project as the backend) |

```bash
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build locally
npm run lint
```

Make sure the backend's `CORS_ALLOWED_ORIGINS` includes your frontend origin.

### Deploy to Vercel

Import the repo, set `VITE_API_URL` (e.g. `https://your-api.onrender.com/api/v1`) and `VITE_GOOGLE_CLIENT_ID`, and deploy. `vercel.json` already rewrites all routes to `index.html`.

## Demo logins

| Role | Email | Password |
|---|---|---|
| Admin | `admin@demo.truongtho.vn` | *shown on the live demo login page* |
| Staff | `staff1@demo.truongtho.vn` | `Demo@123` |
| Customer | `khach1@demo.truongtho.vn` | `Demo@123` |

The demo database is reset regularly, so changes you make may disappear.

## Suggested demo flow

1. **Customer:** open the menu, ask the AI advisor for a dish, book a table.
2. **Staff:** confirm the reservation, open the floor map, take an order, transfer a table.
3. **Payment:** show the QR code and watch the invoice become *PAID* without refreshing.
4. **Admin:** open the dashboard and reports, export a CSV.

## Author

**Bùi Hữu Tâm** — [LinkedIn](https://linkedin.com/in/#) · [Email](mailto:buihuutam05062002@gmail.com)