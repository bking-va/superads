# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Superads is a fullstack ad analytics and creative intelligence platform. It integrates with Meta, TikTok, LinkedIn, and Google Ads via OAuth, uses BigQuery for analytics, Firestore for configuration, and Spanner for transactional operations.

## Repository Structure

- **`client/`** — React 19 SPA (Vite, Tailwind CSS v4, TypeScript)
- **`server/`** — Express API backend (TypeScript, GCP services)

Each directory has its own `package.json` — there are no npm workspaces at the root level.

## Common Commands

### Client (`cd client`)

```bash
npm install              # Install dependencies
npm run dev              # Start Vite dev server (localhost:5173, proxies /api → localhost:3001)
npm run build            # TypeScript check + Vite production bundle
npm run lint             # ESLint (flat config, ESLint 9)
```

### Server (`cd server`)

```bash
npm install              # Install dependencies
npm run dev              # Start with tsx watch (hot reload, localhost:3001)
BYPASS_AUTH=true npm run dev  # Skip Firebase auth for local development
npm run build            # Compile TypeScript to dist/
npm run typecheck        # tsc --noEmit
npm start                # Run compiled dist/index.js
```

### Docker (Server)

```bash
docker build -t superads-api:latest ./server
docker run -e PORT=8080 superads-api:latest
```

## Architecture

### Frontend

- **Routing:** React Router v7 with pages: Home, Reports, Boards, AI Research, Settings
- **Data flow:** Pages manage UI state (filters, groupBy, dateRange); `useReportData` hook aggregates data. In dev mode, data comes from `client/src/data/mockData.ts`; in production, from `/api/reports/:id/data`
- **Styling:** Tailwind CSS v4 integrated via Vite plugin. Dark green theme (`#1a3a2a`, accent greens)
- **Charts:** Recharts library for bar, line, area, and stacked bar charts

### Backend

- **Middleware stack:** Helmet → CORS → Morgan → Compression → JSON parser (1MB limit) → Rate limiter (200 req/15min per IP) → Firebase auth → Role-based access
- **Route modules:** `/api/auth/oauth`, `/api/settings/datasources`, `/api/reports`, `/api/home`, `/api/ads`, `/api/boards`, `/health`
- **Data layer:**
  - **Firestore** — Users, workspaces, organizations, report configs, boards, ad account metadata
  - **BigQuery** — Time-series ad metrics (`ad_metrics` table), creative breakdowns, performance scores
  - **Spanner** — Transactional OAuth state tokens (CSRF, 10-min TTL)
  - **Pub/Sub** — Async sync job dispatch
- **GCP clients** are lazy-initialized singletons in `server/src/lib/gcp.ts`

### Query Builder (`server/src/services/queryBuilder.ts`)

Translates `ReportConfig` into parameterized BigQuery SQL using three patterns:
- **Pattern A:** Group by ad dimension (adName, platform, adType) — single table scan + Firestore join
- **Pattern B:** Group by creative breakdown dimension — JOINs `creative_breakdowns` table
- **Pattern C:** Group by date — time-series aggregation

### Authentication

- **Production:** Firebase ID tokens with custom claims (`workspaceId`, `organizationId`, `role`)
- **Development:** `BYPASS_AUTH=true` env var injects mock auth context matching `mockData.currentUser`

### Domain Types

Types are defined separately in both `client/src/types/index.ts` and `server/src/types.ts` — keep them in sync when modifying the API contract.

Key types: `Platform` (meta/tiktok/linkedin/google), `AdType`, `ReportType` (gallery/bar/line/area/stacked_bar/table), `ReportConfig`, `AggregatedAdData`, `CreativeBreakdown`.

## Key Environment Variables (Server)

- `BYPASS_AUTH` — Set `true` for local dev without Firebase
- `GOOGLE_CLOUD_PROJECT` / `GCP_PROJECT_ID` — GCP project
- `BQ_DATASET` — BigQuery dataset name
- `SPANNER_INSTANCE`, `SPANNER_DATABASE` — Spanner connection
- `ALLOWED_ORIGIN` — CORS allowed origin (production)
- Platform OAuth: `META_CLIENT_ID`, `META_CLIENT_SECRET`, `TIKTOK_CLIENT_ID`, etc.

## Testing

No test framework is currently configured. There are no test files in the project.

## TypeScript Configuration

- **Client:** `target: ES2022`, `module: ESNext`, `moduleResolution: bundler`, `jsx: react-jsx`, strict mode
- **Server:** `target: ES2022`, `module: CommonJS`, strict mode, emits declarations to `dist/`
