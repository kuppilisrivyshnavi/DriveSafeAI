# DriveSafeAI

DriveSafeAI is a browser-based road-hazard detection and route-aware warning prototype. It gives drivers a single place to spot road hazards (potholes, waterlogging, broken signals, debris, and more), report them from the road, and preview the risk along a planned route — while giving administrators tools to verify reports, monitor activity, and analyze hazard patterns.

The app is a fully client-side React demo. It runs entirely in the browser, ships with seeded sample data, and persists changes in `localStorage`, so there is no backend or database to install.

---

## Table of Contents

- [What Is DriveSafeAI?](#what-is-drivesafeai)
- [How It Is Useful](#how-it-is-useful)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [How to Clone](#how-to-clone)
- [How to Set Up and Run](#how-to-set-up-and-run)
- [Available Scripts](#available-scripts)
- [Demo Accounts](#demo-accounts)
- [Application Routes](#application-routes)
- [How Data Works](#how-data-works)
- [Troubleshooting](#troubleshooting)
- [Notes and Limitations](#notes-and-limitations)

---

## What Is DriveSafeAI?

DriveSafeAI is a front-end prototype that demonstrates how a road-safety platform could work end to end:

- **Drivers** can view a live hazard map, submit hazard observations, plan a route, and receive advance warnings about hazards on that route.
- **Administrators** can review and verify reported hazards, track repairs, manage users, monitor activity, and explore geographic analytics and exportable reports.

Everything is driven by realistic mock data centered on an illustrative Hyderabad sample area (Hitech City – Gachibowli). Detection results, GPS coordinates, and backend integrations are simulated for demo purposes.

---

## How It Is Useful

- **See hazards before you reach them** — a map and route planner highlight reported hazards and warn about hazards lying on your route corridor.
- **Report from the road** — the live detection page simulates a dashcam/camera flow and lets a driver submit a hazard in a few clicks.
- **Keep reports trustworthy** — admins can verify, mark under repair, mark repaired, or deactivate hazards with a full status timeline.
- **Understand patterns** — dashboards, charts, and geographic analytics turn raw reports into useful insight.
- **Zero-infrastructure demo** — no server, database, or API keys are needed, which makes it easy to showcase, learn from, and build on.

---

## Features

**Public**
- Landing page and product overview
- About page with the project story
- Login, sign up, and forgot-password flows
- Light/dark theme switching

**Driver**
- Overview dashboard with personal stats and recent alerts
- Live detection with an optional webcam flow and simulated AI results
- Interactive hazard map (Leaflet)
- Route planner with corridor-based hazard warnings
- Alert history with read/unread management
- My reports and report tracking
- Settings, including demo data reset

**Admin**
- Operations overview dashboard
- Hazard management with verification and repair workflow
- Live monitoring feed
- Geographic analytics and charts
- User management
- Reports and exports
- System settings and integration status

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | React 19 |
| Build tool | Vite 8 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 + custom CSS design tokens |
| Maps | Leaflet + React Leaflet |
| Charts | Recharts |
| Icons | Lucide React |
| Animation | Motion |
| Notifications | React Hot Toast |
| State | React Context + `localStorage` |

---

## Project Structure

```text
DriveSafeAI/
├── public/                     # Static assets served as-is (favicon, logos)
├── src/
│   ├── app/                    # App shell, router, and global providers
│   │   ├── providers/          # Auth, preferences, demo data, demo mode
│   │   ├── App.jsx
│   │   └── router.jsx
│   ├── components/             # Reusable UI grouped by role/purpose
│   │   ├── auth/
│   │   ├── layout/
│   │   ├── map/
│   │   ├── navigation/
│   │   ├── public/
│   │   └── shared/
│   ├── config/                 # Runtime and integration configuration
│   ├── data/                   # Mock/seed data (hazards, users, demo config)
│   ├── pages/                  # Route-level pages
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── driver/
│   │   └── public/
│   ├── services/               # Data access, auth, detection, routing services
│   ├── styles/                 # Global CSS, theme tokens, Tailwind entry
│   ├── utils/                  # Formatting and geo helpers
│   └── main.jsx                # Application entry point
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── .gitignore
```

---

## Prerequisites

- **Node.js** 20.19+ or 22.12+ (required by Vite 8)
- **npm** 10+ (bundled with Node.js) — or use `pnpm`/`yarn` if you prefer
- A modern browser (Chrome, Edge, Firefox, or Safari)
- Git

Optional: a webcam if you want to try the browser camera flow on the Live Detection page.

---

## How to Clone

```bash
git clone https://github.com/<your-username>/DriveSafeAI.git
cd DriveSafeAI
```

> Replace `<your-username>` with the GitHub account that hosts the repository.

---

## How to Set Up and Run

1. **Clone the repository** (see above) and move into the project folder.

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Open the app** at the URL printed in the terminal, by default:

   ```text
   http://localhost:5173
   ```

5. **Sign in** with one of the [demo accounts](#demo-accounts), or create a new account from the Sign Up page.

6. **Build for production** (optional):

   ```bash
   npm run build
   ```

7. **Preview the production build** (optional):

   ```bash
   npm run preview
   ```

No environment variables are required. The app runs in browser-demo mode out of the box.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot reload |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm start` | Alias for the development server |

---

## Demo Accounts

The prototype ships with seeded accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `admin123` |
| Driver | `driver@example.com` | `password123` |
| Driver | `jane@example.com` | `password123` |
| Driver | `bob@example.com` | `password123` |

You can also sign up as a new driver. New accounts are stored in your browser only.

---

## Application Routes

| Route | Description |
| --- | --- |
| `/` | Landing page |
| `/about` | About DriveSafeAI |
| `/login` | Sign in |
| `/signup` | Create an account |
| `/forgot-password` | Password reset demo |
| `/driver` | Driver overview |
| `/driver/detection` | Live hazard detection |
| `/driver/hazards` | Hazard map |
| `/driver/route-planner` | Route planner |
| `/driver/alerts` | Alert history |
| `/driver/reports` | My reports |
| `/driver/settings` | Driver settings |
| `/admin` | Admin overview |
| `/admin/hazards` | Hazard management |
| `/admin/monitoring` | Live monitoring |
| `/admin/analytics` | Geographic analytics |
| `/admin/users` | User management |
| `/admin/reports` | Reports and exports |
| `/admin/settings` | System settings |

---

## How Data Works

- **Persistence:** hazards, observations, alerts, users, and preferences are stored in the browser via `localStorage`. Clearing site data resets the app.
- **Seeded demo data:** the app starts with sample hazards, users, and alerts. Use **Settings → Reset demo data** to restore the seed at any time.
- **No backend calls:** all services are local. The integration status panel is informational only.
- **Simulated detection:** the YOLO/detection results and bounding boxes are fixtures; no model runs in the browser. Webcam frames never leave the device.
- **Simulated location and routing:** coordinates and the analyzed route are illustrative, not real reports or live routing.

---

## Troubleshooting

- **Blank page or module errors** — make sure you ran `npm install` before `npm run dev`.
- **Dependency warnings** — confirm you are on a supported Node.js version (20.19+ / 22.12+); run `node -v` to check.
- **Port already in use** — Vite is configured for port `5173` with `strictPort`. Stop the other process or change `server.port` in `vite.config.js`.
- **Stale demo data** — open **Settings** and use **Reset demo data**, or clear the site's `localStorage`.
- **Camera not working** — the camera flow is optional and requires browser permission; the rest of the demo works without it.

---

## Notes and Limitations

This is a **demonstration prototype**, not a production road-safety system:

- All hazard data, detection output, and locations are illustrative.
- There is no authentication backend; accounts and sessions live in the browser.
- There are no real integrations with MySQL, Flask, OSRM, or the YOLO model — the integration panel labels these accurately.
- Do not use this app for real driving decisions.

---

Built with React, Vite, Tailwind CSS, Leaflet, and Recharts.
