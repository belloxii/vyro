# VYRO

**Create. Remix. Discover.**

VYRO is a planned AI-powered social creativity platform for creating, discovering, remixing, sharing and monetizing AI-generated images and videos. It is designed around creator-owned content, remix attribution and a social discovery experience.

This repository contains the TypeScript monorepo foundation for the product. The presence of an integration or architectural component in the codebase should not be interpreted as proof that the complete end-user workflow is already available.

## Product direction

The platform is being designed around these experiences:

- **Create:** generate or upload visual content through supported AI providers and media workflows.
- **Remix:** build on existing creations while retaining source attribution and creator permissions.
- **Discover:** explore creators, posts and visual collections.
- **Share:** publish content and manage its visibility.
- **Monetize:** support future creator and platform monetization workflows.

## Technology

- **Language:** TypeScript, with a Node.js media worker
- **Web:** Next.js App Router and React
- **Mobile:** React Native and Expo
- **Database:** PostgreSQL
- **Database migrations:** Flyway SQL migrations
- **Media storage:** Cloudflare R2 private object storage
- **Media processing:** FFmpeg/FFprobe and Sharp
- **Validation:** shared domain types and validation contracts

## Monorepo structure

```text
apps/
  web/          Next.js web application and API
  mobile/       Expo mobile application
  worker/       Asynchronous media-processing worker
packages/
  shared/       Shared domain types and validation contracts
infra/
  db/
    migrations/ Ordered SQL migrations
```

The web application and worker are separate workspaces. Shared contracts belong in `packages/shared` so web, mobile and background processing can use consistent types and validation.

## Requirements

- Node.js 20.11 or newer
- npm 10 or newer
- PostgreSQL 16 or newer for database-backed functionality

## Getting started

Clone the repository and install all workspace dependencies from the root:

```bash
git clone https://github.com/belloxii/vyro.git
cd vyro
npm install
```

Create a local environment file from the example:

```bash
cp .env.example .env.local
```

Configure the values required for the features you intend to run. At minimum, database-backed web development requires a valid `DATABASE_URL` and a unique `AUTH_SECRET`. Media storage and worker processing require the corresponding Cloudflare R2 and worker settings.

Start the web application:

```bash
npm run dev
```

The web application is available at [http://localhost:3000](http://localhost:3000). The initial health endpoint is `GET /api/health`.

To run the media worker in a separate terminal:

```bash
npm run dev:worker
```

Do not commit `.env.local`, API keys, database credentials, storage secrets or production configuration.

## Root commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies for all npm workspaces |
| `npm run dev` | Start the web application |
| `npm run dev:web` | Start the web workspace |
| `npm run dev:worker` | Start the media worker in watch mode |
| `npm run build` | Build the web application |
| `npm run typecheck` | Run available workspace type checks |
| `npm run lint` | Run available workspace lint commands |
| `npm test` | Run available workspace tests |

## Environment reference

The root `.env.example` documents the current local configuration:

| Variable group | Purpose |
| --- | --- |
| App | Runtime mode and public application URL |
| PostgreSQL | Database connection |
| Authentication | Server-side authentication secret |
| Cloudflare R2 | Private media bucket and storage credentials |
| Media worker | Polling interval and processing concurrency |

Use unique local secrets. Keep production secrets in a secrets manager or deployment environment, not in source control.

## Security principles

- Store private media in non-public object storage and use short-lived upload/download authorization.
- Authorize resource access on the server for the authenticated user.
- Do not expose posts publicly until required media validation and moderation checks have completed.
- Represent payment and creator-balance changes through auditable ledger records rather than editable balance values.
- Keep provider credentials and signing secrets out of browser bundles and Git history.

## Current development status

The repository is an evolving product foundation. The web, mobile, shared-package and worker structure is established, alongside the initial database, authentication, storage and media-processing architecture.

The complete social product, production AI provider workflows, end-to-end creator journeys, monetization and production deployment must be validated through implementation and integration testing before being described as launch-ready.

## Contributing

- Keep changes focused and use TypeScript for application code where applicable.
- Reuse shared types and validation contracts instead of duplicating domain rules.
- Add tests for success, failure and authorization paths.
- Update this README and relevant technical documentation when setup, configuration or behavior changes.
- Never commit real credentials, private user media or production data.

## Links

- **Repository:** [github.com/belloxii/vyro](https://github.com/belloxii/vyro)
- **Maintainer:** [Ridwan Bello](https://github.com/belloxii)
- **Portfolio:** [dev-ridwan.vercel.app](https://dev-ridwan.vercel.app/)
