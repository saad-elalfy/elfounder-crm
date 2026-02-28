# ElFounder CRM — Project Memory

## Stack (actual installed versions)
- Next.js 15.5.12 (downgraded from 16 due to 32-bit Node.js / SWC crash on Windows)
- Prisma 7.4.2 — uses adapter pattern, NO url in schema.prisma, uses prisma.config.ts
- Zod 4.3.6 — uses `.issues` not `.errors` on ZodError
- @prisma/adapter-pg + pg — for the DB connection
- Node.js v22.14.0 **ia32 (32-bit)** — cannot run next build locally due to SWC WASM crash

## Critical Prisma v7 Notes
- datasource in schema.prisma has NO url/directUrl
- Connection URL goes in `prisma.config.ts` under `datasource.url`
- Client uses `PrismaPg` adapter from `@prisma/adapter-pg`
- lib/prisma.ts creates a `pg.Pool` and wraps it with `PrismaPg`

## Key Architecture Decisions
- `probability` stored in DB (auto-set from stage mapping on save)
- `weighted_value` NOT stored — computed at runtime: deal_value × probability
- `payment_status` NOT stored — computed: remaining<=0→PAID, past due→OVERDUE, else PARTIAL
- `remaining` IS stored (total_amount - paid_amount)
- Overdue logic for tasks/invoices is UI/query-time only

## Server Actions Pattern
- All accept `data: unknown` (Zod validates internally)
- Use `.issues[0].message` for Zod v4 error messages
- All revalidate relevant paths after mutations

## Local Dev Limitation
- `npm run build` crashes (SWC WASM + 32-bit Node.js segfault)
- `npx tsc --noEmit` works fine
- Vercel deployment (64-bit) will build successfully
- Dev server launch: `node node_modules/next/dist/bin/next dev`

## File Structure
- `app/(dashboard)/` — all protected pages with sidebar layout
- `app/actions/` — all Server Actions
- `components/` — modal.tsx, badge.tsx, nav.tsx
- `lib/` — prisma.ts, utils.ts, supabase/server.ts, supabase/client.ts
- `prisma/` — schema.prisma, seed.ts
- `prisma.config.ts` — Prisma v7 config (datasource URL)
- `middleware.ts` — Supabase auth route protection
