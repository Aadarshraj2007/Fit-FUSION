# Fit-Fusion

Fit-Fusion is a full-stack fitness and wellness application combining workout plans, diet guidance, community threads, AI-powered suggestions, and video integration. It includes a TypeScript React client and a Node/Express server with Prisma for database access.

## Table of Contents
- **Overview**: Project goals and components
- **Features**: What the app provides
- **Tech Stack**: Libraries and tools used
- **Architecture**: Client / Server / Database layout
- **Quick Start**: Run locally (client + server)
- **Environment**: Required env vars and DB setup
- **Development**: Useful commands and dev notes
- **Testing & Deployment**: Migrations and production tips
- **Contributing**: How to help
- **License & Contact**

## Overview

Fit-Fusion helps users discover workouts, track plans, share in community threads, view video guidance, follow diet tips, and receive AI-driven suggestions. The repo contains two main folders:

- [client](client) — React + Vite frontend (TypeScript, Tailwind)
- [server](server) — Node/Express backend (TypeScript, Prisma)

## Features

- User authentication (signup, login)
- Personalized workout plans and progress tracking
- Diet suggestions and tips
- Community threads and challenge system
- Leaderboards and badges
- AI suggestions (via an AI service)
- YouTube video integration for guided exercises

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, TypeScript, Express
- ORM: Prisma (Postgres recommended)
- Authentication: JWT (server-side)
- APIs/Services: OpenAI-style AI service, YouTube API

## Architecture

High level:

- Client communicates with server REST endpoints located under [server/src/routes](server/src/routes).
- Server uses Prisma client at [server/src/prisma.ts](server/src/prisma.ts) and central config at [server/src/config.ts](server/src/config.ts).
- Middleware (auth, validation, rate limiting) lives under [server/src/middleware](server/src/middleware).

## Quick Start (Local)

Prerequisites:

- Node.js 18+ and npm (or pnpm/yarn)
- PostgreSQL (or another DB supported by Prisma)

1. Clone the repo

```bash
git clone <repo-url>
cd Fit-Fusion
```

2. Server setup

```bash
cd server
npm install
# create .env with required variables (see Environment below)
npx prisma generate
npx prisma migrate dev
npm run dev
```

3. Client setup (in a separate terminal)

```bash
cd client
npm install
npm run dev
```

Open the client URL printed by Vite (typically http://localhost:5173).

## Environment Variables

Create a `.env` in `server/` with at least the following keys (example names):

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DBNAME"
PORT=4000
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=your_openai_key
YOUTUBE_API_KEY=your_youtube_key
NODE_ENV=development
```

Adjust keys as your code expects. The server reads config from [server/src/config.ts](server/src/config.ts).

## Database (Prisma)

Run migrations and seed data (seed script present at `server/prisma/seed.ts`):

```bash
cd server
npx prisma migrate dev
npx prisma db seed
```

If you change the Prisma schema, regenerate the client with `npx prisma generate`.

## Development Notes

- API endpoints are under [server/src/routes](server/src/routes). Add new routes there and wire services from [server/src/services](server/src/services).
- Middleware helpers are in [server/src/middleware](server/src/middleware).
- Frontend pages are in [client/src/pages](client/src/pages) and components in [client/src/components](client/src/components).
- To format code and run linters, follow existing workspace tooling (install and run project scripts).

## Testing & Deployment

- For production builds:

```bash
# client
cd client
npm run build
# server
cd server
npm run build
```

- Containerization: create a Dockerfile for each service and use environment variables for secrets.
- Ensure database and migration steps run before starting the server in production.

## Contributing

1. Fork the repo
2. Create a feature branch
3. Implement and test your changes
4. Open a PR with a clear description

Please follow the existing code style and add tests where appropriate.

## License

This project is provided under the MIT License.

## Contact

If you need help or want to contribute, open an issue or PR on the repository.

---
Updated README for developer onboarding and local setup.
