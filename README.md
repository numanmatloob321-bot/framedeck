# FrameDeck

Client media sharing and approval for photographers, videographers, and creative agencies.

Upload → gallery → branded share link → client approve/comment/download.

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui
- PostgreSQL + Prisma
- Auth.js (credentials)
- Cloudflare R2, BullMQ/Redis, Sharp workers
- Stripe + Resend
- Admin console at `/admin`

## Local setup

```bash
pnpm install
cp .env.example .env
# Fill DATABASE_URL, AUTH_SECRET, and optionally R2/Redis/Stripe/Resend
pnpm db:push
pnpm dev
```

Optional workers (Redis required):

```bash
# Terminal A
docker compose -f docker/docker-compose.yml up redis imgproxy

# Terminal B
pnpm worker

# Terminal C
pnpm dev
```

## Core flows

1. Sign up → `/dashboard`
2. Create gallery → upload via Uppy (needs R2)
3. Share link → `/s/[slug]` (guest approve/comment)
4. Billing → Stripe Checkout (needs Stripe keys)
5. Admin → `/admin` (promote with `pnpm admin:promote you@email.com`)

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Next.js app |
| `pnpm worker` | BullMQ consumers |
| `pnpm db:push` | Push Prisma schema |
| `pnpm admin:promote <email>` | Grant ADMIN role |
| `pnpm lint` | ESLint |

## Env

See `.env.example` for all variables. Minimum for auth/UI:

- `DATABASE_URL`
- `AUTH_SECRET`
- `NEXT_PUBLIC_APP_URL`

For uploads/shares/billing:

- R2_* for storage
- `REDIS_URL` for background jobs (inline fallback without it)
- Stripe keys + price IDs
- `RESEND_API_KEY` + `FROM_EMAIL`

## Deploy

- **Web:** Vercel (set env vars, run `prisma db push` or migrate)
- **Workers / Redis / imgproxy:** VPS via `docker/docker-compose.yml`
- **CI:** `.github/workflows/ci.yml` runs lint, typecheck, prisma validate

## SEO pages

- `/for/wedding-photographers`
- `/for/real-estate-photographers`
- `/for/videographers`
- `/for/marketing-agencies`
- `/vs/pixieset`, `/vs/framebird`, `/vs/picflow`
- `/sitemap.xml`, `/robots.txt`
