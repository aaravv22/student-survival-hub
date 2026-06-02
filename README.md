# Student Survival Hub

Student Survival Hub is a full-stack campus platform built to feel like a real student product, not a feature dump. It combines marketplace commerce, academic note sharing, lost-and-found, events, internships, hostel complaints, and real-time chat inside a single recruiter-ready experience.

## Why This Project Stands Out

- Full-stack architecture with a typed Next.js frontend and Express + Prisma backend
- Realistic seeded campus data across listings, notes, complaints, events, internships, and chat
- JWT auth with refresh tokens, protected routes, role-aware admin flows, and Socket.IO messaging
- Recruiter-friendly demo journey with pre-seeded student and admin accounts
- Production-oriented repo setup with CI, API docs, deployment notes, and environment guides

## Demo Accounts

- Student: `aarav.menon@survivalhub.demo`
- Admin: `warden.admin@survivalhub.demo`
- Password: `Demo@1234`

Recommended recruiter flow:

1. Sign in with the student demo account
2. Open the dashboard to see live seeded activity
3. Browse marketplace listings and save items
4. Open chat conversations
5. Explore notes, events, and internships
6. Sign in as admin to review moderation and platform analytics

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Recharts
- Sonner
- Socket.IO client

### Backend

- Express 5
- TypeScript
- Prisma
- PostgreSQL
- JWT auth
- Socket.IO
- Cloudinary-ready media support

## Architecture

```mermaid
flowchart LR
  A[Next.js Client] -->|REST API| B[Express API]
  A -->|WebSocket| C[Socket.IO Server]
  B --> D[Prisma ORM]
  D --> E[(PostgreSQL)]
  B --> F[JWT Access + Refresh Tokens]
  B --> G[Cloudinary-ready Upload Layer]
  B --> H[Admin + Student Role Logic]
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Core Features

- Marketplace with realistic campus listings, filters, sort, wishlisting, and seller identity
- Notes sharing with subjects, semesters, download tracking, and upload metadata
- Lost & Found board with report flows and contact details
- Events module with workshops, hackathons, and attendance actions
- Internship board with role, stipend, type, and deadline details
- Hostel complaints with statuses, admin response, and timeline-style progress
- Real-time one-to-one chat with seeded conversations
- Admin panel with user metrics and moderation controls

## Project Structure

```text
client/
  src/app/                 Next.js routes and layouts
  src/components/          Shared client components
  src/context/             Auth and theme providers
  src/lib/                 API client, utilities, and demo data
  src/types/               Frontend domain types
server/
  prisma/schema.prisma     Database schema
  prisma/seed.ts           Seed entrypoint
  src/controllers/         Route controllers
  src/routes/              Express route modules
  src/services/            Demo seed and business helpers
docs/
  API.md                   API reference
  DEPLOYMENT.md            Deployment guide
  ARCHITECTURE.md          System overview
  ENVIRONMENT.md           Environment variable guide
```

## Local Setup

1. Install dependencies:

```bash
cd server && npm install
cd ../client && npm install
```

2. Copy environment files:

```bash
cp client/.env.example client/.env.local
cp server/.env.example server/.env
```

3. Configure your environment variables:

- Client guide: [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md)
- API guide: [docs/API.md](docs/API.md)

4. Prepare the database:

```bash
cd server
npm run db:generate
npm run db:migrate
npm run db:seed
```

5. Start the apps:

```bash
cd server && npm run dev
cd ../client && npm run dev
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

## Quality Checks

```bash
cd client && npm run lint
cd client && npm run build
cd server && npm run build
```

## Documentation

- [docs/API.md](docs/API.md)
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md)

## Screenshots

The repo is prepared for recruiter walkthrough screenshots after local setup and seeding. Recommended captures:

- Landing page hero
- Demo login screen
- Student dashboard
- Marketplace grid
- Notes library
- Chat screen
- Admin panel

## Production Readiness Notes

- CI runs lint and build checks on every push and pull request
- Frontend production build uses webpack for stable builds in constrained environments
- Seeded data is intentionally realistic to make the product feel alive during demos
- Environment configuration, API behavior, and deployment assumptions are documented
