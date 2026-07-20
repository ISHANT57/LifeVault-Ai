# LifeVault AI — Product Requirements Document

**Version:** reflects codebase as of 2026-07-17 (Phases 0–5 shipped)
**Status:** Living document, reverse-engineered from the implementation.

---

## 1. Summary

LifeVault AI lets a pharmacy or grocery store photograph a product, have AI read the
expiry date (plus name, batch, mfg date) off the packaging, and track that stock so it
gets sold or pulled before it expires. The store is alerted as items approach expiry
through in-app notifications and daily email digests.

**One-liner (from landing page):** *"Scan any product, let AI read the expiry date, and
never lose money to expired stock again. Built for pharmacies and grocery stores."*

## 2. Problem

Small Indian pharmacies and kirana/grocery stores lose money and risk compliance
violations from stock that expires unsold. Expiry dates are printed in small, inconsistent
formats (DD/MM/YYYY, month/year only, "Best Before 6 months from packaging") and manual
tracking on paper or spreadsheets doesn't scale or reliably warn ahead of time.

## 3. Goals / Non-goals

**Goals**
- Turn a phone photo into a structured inventory item in seconds, expiry date correct.
- Warn the store before items expire, on tiered lead times the store controls.
- Support both pharmacy and grocery verticals (packaging conventions differ).
- Multi-store, multi-user with owner/staff roles.

**Non-goals (not in codebase)**
- Point-of-sale / billing, barcode-catalog lookup, supplier ordering.
- Native mobile app (it's a responsive Next.js web app).
- Payment/subscription billing.

## 4. Users & roles

- **Owner** — creates the org + store during onboarding, invites staff, sets roles,
  configures notification thresholds, receives digest emails. Last owner cannot be removed
  or demoted (enforced in `lib/actions/team.ts`).
- **Staff** — scans items, manages inventory, views notifications.

Tenancy model: `organization → store → store_members`. All data is scoped per store and
enforced with Postgres Row Level Security via `is_store_member()` / `is_store_owner()`.

## 5. Core features

### 5.1 AI expiry scan (headline feature)
- `POST /api/scan` accepts an image (max 8 MB, `image/*`).
- Per-store rate limit: **50 scans/day** (429 beyond).
- Vertical-specific prompt (`lib/ai/prompts.ts`): handles Indian DD/MM/YYYY dates,
  month-only dates (mfg → 1st, expiry → last day of month), and grocery relative dates
  ("Best Before 6 months from packaging" → computed from packing date).
- Extracts: `product_name`, `batch_number`, `mfg_date`, `expiry_date`, `confidence` (0–1).
- Expiry date is treated as the safety-critical field: null rather than guess.
- Image and AI raw response are persisted to an `item_scans` audit trail; photo goes to a
  private `scans` storage bucket keyed by `store_id`.
- Extraction and image upload run concurrently (`Promise.allSettled`) to cut latency.

### 5.2 Multi-provider AI fallback
- `extractWithFallback` tries providers in priority order, retrying transient failures
  (rate limit / overload) once before moving on.
- Providers implemented: Gemini, Groq, OpenRouter, OpenAI, Claude, Ollama,
  OpenAI-compatible (`lib/ai/providers/`).
- Priority differs dev vs prod; overridable with `AI_PROVIDER_PRIORITY` env var.
- Each scan logs provider used, latency, fallback reason, confidence
  (`item_scans` + `0008_ai_provider_logging`).

### 5.3 Inventory management
- `inventory_items` per store: name, batch, mfg/expiry dates, quantity, unit,
  status (`active` / `sold` / `disposed`), source (`ai_scan` / `manual`).
- Add via confirmed scan or manual entry; edit; change status.
- Expiry bucketing (`lib/expiry.ts`): `expired` (<0d), `critical` (≤1d),
  `soon` (≤7d), `ok`.

### 5.4 Notifications & daily digest
- Per-store thresholds (`notification_settings`): critical=1, normal=3, advance=7,
  long_term=30 days; `email_enabled` toggle. Owner-editable.
- Cron `POST /api/cron/daily-digest` (bearer `CRON_SECRET`): for each store, finds active
  items whose days-to-expiry **exactly** match a configured threshold (or already expired),
  skips items already notified today, writes in-app notifications, and emails owners via
  Resend.
- Exact-match (not `≤`) fires one alert per threshold crossing instead of daily spam.

### 5.5 Auth, onboarding, team
- Supabase Auth (email/password). Profile auto-created on signup via trigger.
- Onboarding creates org + store + owner membership + default notification settings
  atomically (`create_organization_and_store` RPC).
- Invites: owner generates a tokenized invite (7-day expiry), invitee accepts at
  `/accept-invite/[token]`; email must match. Role management and member removal for owners.

## 6. Data model (Supabase / Postgres)

`organizations`, `stores` (has `vertical`), `profiles`, `store_members` (role enum),
`invites`, `inventory_items`, `item_scans`, `notification_settings`, `notifications`.
All mutations that bootstrap tenancy go through `SECURITY DEFINER` RPCs; everything else is
guarded by RLS policies. Migrations `0001`–`0008` are phase-ordered.

## 7. Tech stack

- **Frontend/Backend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind.
- **DB/Auth/Storage:** Supabase (`@supabase/ssr`, RLS, private storage bucket).
- **AI:** `@google/genai` + HTTP clients for other providers.
- **Email:** Resend.
- **Validation:** Zod.
- **Tests:** Vitest (orchestrator, validation, expiry, digest).

## 8. Key constraints & rules (from code)

| Rule | Value | Source |
|------|-------|--------|
| Daily scans per store | 50 | `app/api/scan/route.ts` |
| Max image size | 8 MB | `app/api/scan/route.ts` |
| Invite expiry | 7 days | migration `0002` |
| Default thresholds (days) | 1 / 3 / 7 / 30 | migration `0005` |
| Last-owner protection | enforced | `lib/actions/team.ts` |
| Provider retry | 1 transient retry each | `lib/ai/orchestrator.ts` |

## 9. Open items / gaps

- No barcode/catalog lookup — AI is the only extraction path.
- Digest runs only via external cron hitting the route; scheduling is out-of-app.
- No subscription/billing, no usage analytics dashboard beyond scan logs.
- Grocery vertical prompt exists; broader vertical config is a single `stores.vertical` field.
