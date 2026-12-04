# LifeVault AI

Expiry-date tracking for pharmacies and grocery stores. Photograph a product, let AI read the expiry date off the packaging, and get alerts before stock expires.

![Next.js](https://img.shields.io/badge/Next.js_14-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)

## Overview

LifeVault AI is a Next.js web app for small stores that lose money on stock that expires unsold. A staff member takes a phone photo of a product. A vision model extracts the product name, batch number, manufacturing date and expiry date, and the confirmed result becomes an inventory item. The app then sorts stock by how close it is to expiry and sends in-app and email alerts at thresholds each store sets. Data is multi-tenant (organisation → store → members) and isolated with Postgres row-level security in Supabase.

[PRD.md](PRD.md) has the full product write-up.

## Features

- **AI expiry scan:** upload or capture a photo (`capture="environment"` opens the rear camera on phones). The model returns name, batch, manufacturing and expiry dates with a confidence score, and you review the result before saving.
- **Indian date formats:** prompts are tailored to pharmacy or grocery packaging and handle DD/MM/YYYY, month-only dates and relative "best before N months" dates. When the expiry date is unclear, the model is told to return nothing rather than guess.
- **Multi-provider fallback:** Gemini, Groq and OpenRouter are wired up and tested. OpenAI, Anthropic Claude and Ollama adapters exist but have not been tested. Providers are tried in priority order, with one retry on transient errors, and the provider, latency and fallback reason are logged for each scan.
- **Inventory:** manual add and edit, quantity, unit, price, shelf location, and a reorder threshold with a low-stock filter. Items can be marked sold or disposed. Search covers product name and location.
- **Expiry buckets:** items are grouped as expired, critical (today or tomorrow), expiring soon (within 7 days) or OK.
- **Alerts:** each store sets its own thresholds (defaults: 1, 3, 7 and 30 days). A cron-triggered daily digest creates in-app notifications and emails store owners through Resend when an item reaches a threshold.
- **Teams:** Supabase email/password auth, an onboarding flow that creates the organisation and store, tokenised staff invites that expire after 7 days, and owner/staff roles. The last owner cannot be removed.
- **Guardrails:** 50 scans per store per day and an 8 MB image limit. Scan images go to a private storage bucket, along with an audit trail of AI responses.

## Tech stack

| Layer | Tools |
|---|---|
| App | Next.js 14 (App Router, server actions), React 18, TypeScript, Tailwind CSS |
| Data, auth, storage | Supabase (Postgres with RLS, Auth, Storage) via `@supabase/ssr` |
| AI | Google Gemini (`@google/genai`). Groq and OpenRouter through an OpenAI-compatible client. |
| Email | Resend |
| Validation and tests | Zod, Vitest |

## How it works

```mermaid
flowchart LR
    U[Phone / browser] -->|photo| S["/api/scan"]
    S --> O[AI orchestrator]
    O --> G[Gemini]
    O -.fallback.-> Q[Groq]
    O -.fallback.-> R[OpenRouter]
    S --> B[(Supabase Storage)]
    S --> D[(Supabase Postgres + RLS)]
    C[External cron] -->|"POST /api/cron/daily-digest"| N[Digest]
    N --> D
    N --> E[Resend email]
```

`/api/scan` checks the store's daily quota, uploads the image and runs extraction at the same time, validates the model output, and records the scan. The user confirms or edits the fields before the item is saved. Nothing in the app schedules the digest, so an external scheduler has to call the cron route with `Authorization: Bearer <CRON_SECRET>`.

## Getting started

### Prerequisites

- Node.js 20.19+ (Next.js 14 needs 18.17+; the Vitest test toolchain needs 20.19+)
- A Supabase project
- An API key for at least one live AI provider (Gemini, Groq or OpenRouter)

### Install and configure

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side admin client used by the daily-digest route |
| `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY` | AI providers. Configure at least one. |
| `OPENAI_API_KEY`, `CLAUDE_API_KEY`, `OLLAMA_BASE_URL` | Optional, untested providers |
| `AI_PROVIDER_PRIORITY` | Optional comma-separated override of provider order |
| `CRON_SECRET` | Bearer token for the daily-digest route |
| `RESEND_API_KEY`, `DIGEST_EMAIL_FROM` | Digest email (optional; email is skipped if no key is set) |

Apply the SQL files in `supabase/migrations/` to your Supabase project in order (`0001` to `0011`), with the Supabase CLI or the SQL editor. They create the tables, RLS policies, RPCs and the `scans` storage bucket.

### Run

```bash
npm run dev     # http://localhost:3000
npm test        # Vitest unit tests (orchestrator, validation, expiry, digest)
npm run build && npm start
```

## Project structure

```
app/
  (auth)/          login, signup, onboarding, accept-invite
  (dashboard)/     dashboard, inventory, scan, notifications, settings/team
  api/scan/        image upload + AI extraction endpoint
  api/cron/        daily-digest endpoint
lib/
  ai/              orchestrator, prompts, provider adapters
  actions/         server actions (items, scans, team, invites, notifications)
  notifications/   digest logic and email sending
  supabase/        browser, server, admin and middleware clients
  validations/     Zod schemas
supabase/migrations/  schema, RLS policies and RPCs
```
