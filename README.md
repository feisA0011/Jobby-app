# Jobby — Personalized Job Application Sender (Denmark)

A quirky, premium glass UI for sending personalized applications, built with Expo + Clerk + Fastify. It supports org-scoped job matching for Denmark and includes a UI Playground for the design system.

## Monorepo Layout

```
apps/
  api/               # Fastify API + Clerk auth
  mobile/            # Expo Router app
packages/
  shared/            # Zod schemas + shared types
  ui/                # Glassy design system

db/migrations/       # Postgres migrations
```

## Getting Started

### Install dependencies

```bash
npm install
```

### Run mobile (Expo)

```bash
npm run dev:mobile
```

### Run API (Fastify)

```bash
npm run dev:api
```

## Clerk Configuration

### Mobile

Set the publishable key for Expo:

```bash
export EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

Add redirect URLs in your Clerk dashboard for Expo:

- `jobby://` (native)
- `http://localhost:19006` (web dev)

### API

Set the Clerk secret key:

```bash
export CLERK_SECRET_KEY=sk_test_...
```

All API requests require a Bearer token from Clerk. The server extracts `userId` and `orgId` from the JWT and verifies org membership.

## Org Scoping

Tenant-owned tables contain `org_id`:

- profiles, cvs, matches, apply_list, application_packs, send_logs, audit_events, user_settings

Indexes are defined in `db/migrations/001_org_scoping.sql`.

## Motion + Accessibility

- Primary button shine uses Reanimated and pauses for reduced motion.
- Keep animations subtle and avoid heavy blur on large lists.

Disable motion by enabling the OS reduced motion setting.

## UI Playground

Open `/playground` in the Expo app to see:

- Primary button water-drop shine
- Glass cards and squircle surfaces
- Superellipse demo
- Score badges + tags

## n8n

n8n is expected to run job ingestion and matching via a service token. It is not org-scoped and should dispatch matches per org users.
