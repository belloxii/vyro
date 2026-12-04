# VYRO

**Create. Remix. Discover.**  
VYRO is a global AI-powered social creativity platform for creating, discovering, remixing, sharing and monetizing AI-generated images and videos.

## Technology
- TypeScript throughout
- Next.js App Router + React for the web application and API
- React Native + Expo for iOS and Android
- PostgreSQL as the system of record
- Flyway SQL migrations
- Cloudflare R2 for private media object storage
- Node.js worker with FFmpeg/FFprobe and Sharp for media processing

## Repository layout
- `apps/web`: Next.js web app and API
- `apps/mobile`: Expo mobile application
- `apps/worker`: asynchronous media-processing worker
- `packages/shared`: shared domain types and validation contracts
- `infra/db/migrations`: ordered SQL migrations

## Requirements
- Node.js 20.11+
- npm 10+
- PostgreSQL 16+ for database-backed features

## Getting started
```bash
npm install
cp .env.example .env.local
npm run dev
```

The web app runs at http://localhost:3000. The initial health endpoint is `GET /api/health`.

## Environment
See [.env.example](.env.example). Never commit real credentials.

## Development commands
```bash
npm run dev
npm run build
npm run typecheck
npm run lint
npm test
```

## Security principles
- Private-by-default media objects; clients upload directly using short-lived presigned URLs.
- Every resource access is authorized against the authenticated user.
- Posts are not publicly visible until media validation and moderation have completed.
- Payment and creator balances are represented by immutable ledger entries, not editable balance fields.
- Secrets are supplied through environment variables or a secrets manager.

## Current status
This is the initial TypeScript monorepo foundation. Authentication, database-backed social features, R2 integration, generation providers, media processing, payments and production deployment are subsequent milestones. No feature should be treated as production-ready until its integration tests pass.
