# ChaiForms

ChaiForms is a Next.js + tRPC monorepo for building and publishing forms.

Start with a blank form or choose an event feedback, RSVP, chai order, or contact
template. The builder includes a step-by-step preview. Preview answers and the
homepage demo stay in the browser.

The Analytics dashboard shows lifetime response counts and daily submissions for
the last 7, 30, or 90 UTC calendar days, including today. Choose a form to narrow
the chart and its CSV download. Open a row to see individual submissions and
rating or yes/no breakdowns. Page views are not tracked.

Tech stack

- Next.js (app router)
- React 19
- tRPC, Zod, Drizzle (database layer)
- PNPM workspaces + Turborepo
- Tailwind, Radix UI

Documentation

- Live API docs: https://chai-forms-api.vercel.app/docs

Repository layout (top-level)

- `apps/web` — frontend (Next.js)
- `apps/api` — backend service
- `packages/services` — domain services (form, user, etc.)
- `packages/database` — DB config & migrations
- `packages/trpc` — shared trpc configuration

Getting started (local)

1. Prerequisites
   - Node >= 18
   - pnpm (recommended)

2. Install dependencies

```
pnpm install
```

3. Update environment variables

- If you update environment variables externally, run the repository helper to propagate them:

```
sh setup.sh
```

4. Start PostgreSQL and apply the migrations before running the API. The rating
   question and event feedback template require migration `0008_rating_field`.

```
docker compose up -d
pnpm db:migrate
```

5. Run development servers

- Full workspace (recommended):

```
pnpm dev
```

- Frontend only (apps/web):

```
pnpm --filter web dev
```

Build & production

- Workspace build (runs builds for packages):

```
pnpm build
```

- Build frontend only:

```
pnpm --filter web build
```

Useful scripts (root)

- `pnpm dev` — start development (turbo)
- `pnpm build` — production build (turbo)
- `pnpm db:migrate` — run DB migrations
- `pnpm lint` — run linters
- `pnpm format` — run Prettier
- `pnpm run check-types` — run TypeScript checks
- `pnpm --filter @repo/api exec tsx --test ../../packages/services/form/analytics.test.ts` — test response aggregation and UTC date boundaries

Environment / Deployment notes

- Vercel env vars (set in Vercel dashboard):
  - API project: `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `BASE_URL`
  - Web project: `NEXT_PUBLIC_API_URL`
  - `BASE_URL`: public URL of the API (e.g. `https://your-api.vercel.app`)
  - `CLIENT_URL`: public URL of the frontend (e.g. `https://your-web.vercel.app`)
  - `NEXT_PUBLIC_API_URL`: API URL used by the frontend (e.g. `https://your-api.vercel.app/trpc`)

- For Vercel: set the project Root Directory for the web deployment to `apps/web` (do not point at `apps/web/app`). The web build outputs to `apps/web/.next`.

Docs

- API docs (if deployed): https://chai-forms-api.vercel.app/docs

Contributing

- Fork the repo, create a feature branch, open a PR with a clear description.

Contact

- Open an issue in this repository or contact the maintainers listed in the project.
