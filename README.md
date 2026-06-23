# SalonSphere Pro

Enterprise SaaS marketplace foundation for salons and spas. The repo is organized as a cloud-ready monorepo with a Next.js customer/business/admin frontend, an Express API, shared contracts, Prisma/PostgreSQL persistence, Docker Compose, and CI.

## Apps

- `apps/web` - Next.js 15 App Router UI with luxury landing, customer booking, owner BI, and admin command center surfaces.
- `apps/api` - Node.js/Express TypeScript API with RBAC auth, booking conflict protection, payment logic, admin operations, and AI recommendation stubs.
- `packages/db` - Prisma schema for users, roles, businesses, bookings, payments, commissions, wallets, audits, and multi-tenant data.
- `packages/shared` - shared enums, DTOs, and constants.

## Quick Start

```bash
npm install
cp .env.example .env
docker compose up -d postgres redis
npm run db:generate
npm run db:migrate
npm run dev:api
npm run dev
```

## Production Targets

The Dockerfile and compose setup support AWS, Railway, DigitalOcean, and Vercel-compatible builds. GitHub Actions runs install, Prisma generation, lint, and build checks.
