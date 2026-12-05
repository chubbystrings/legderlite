# LedgerLite

LedgerLite is a Nuxt 3 + Prisma + SQLite invoicing and monthly revenue reporting application for Nigerian SMEs using Nigerian Naira (`NGN` / `₦`) stored in integer kobo.

## Prerequisites

- **Node.js**: Node 20+ (Node 22 LTS recommended)
- **npm**: v10+

## Setup & Database Initialization

1. Install dependencies (runs `nuxt prepare && prisma generate`):

   ```bash
   npm install
   ```

2. Configure environment variables:

   ```bash
   echo 'DATABASE_URL="file:./dev.db"' > .env
   ```

3. Run Prisma migrations and seed the database (2 organizations, 100 Nigerian customers, 1,500 invoices over 18 months):

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

## NPM Scripts

- `npm run dev` — Start the Nuxt development server.
- `npm run build` — Build the production Nuxt application and generate `.output/` plus `stats.html`.
- `npm run preview` — Serve the built `.output/` production server locally.
- `npm run analyze` — Run `nuxi analyze` to inspect the bundle build.
- `npm run measure` — Measure initial gzipped JS for `/reports` from `.output/public/_nuxt` and exit non-zero if over `170 kB`.
- `npm run test` — Run the Vitest test suite.
- `npm run db:migrate` — Apply Prisma migrations.
- `npm run db:seed` — Seed deterministic data (`faker.seed(2026)`).
- `npm run db:reset` — Reset database and re-seed.


## Running Tests

```bash
npm test
```
