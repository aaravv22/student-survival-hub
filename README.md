# Student Survival Hub

Student Survival Hub is a full-stack campus operating system for college students. It combines a premium SaaS frontend with a typed Express API, PostgreSQL data model, JWT authentication, Cloudinary-ready media storage, and Socket.io real-time chat.

## Features

- Marketplace for books, electronics, hostel items, cycles, furniture, seller profiles, wishlists, filters, search, and pagination.
- Notes sharing with uploads, downloads, subject and semester filtering.
- Lost and found reports with owner contact workflows.
- Events for college programs, clubs, workshops, and competitions.
- Internship corner with application links, stipends, locations, and deadlines.
- Hostel complaints with status tracking and admin resolution panel.
- Student and admin roles, protected routes, JWT access and refresh tokens, email verification, and password reset endpoints.
- Real-time one-to-one chat with online status, notifications, typing events, and read receipts.
- Dark mode, light mode, responsive dashboard UI, charts, skeleton loading, toast notifications, and SEO metadata.

## Tech Stack

Frontend: Next.js, TypeScript, Tailwind CSS, Recharts, Lucide icons, Sonner, next-themes.

Backend: Node.js, Express.js, TypeScript, Prisma, PostgreSQL, JWT, Socket.io, Cloudinary, Zod, Helmet, CORS, compression, rate limiting.

## Folder Structure

```text
client/
  src/app/                 Next.js app routes
  src/context/             Auth and theme providers
  src/lib/                 API client, utilities, demo fallback data
  src/types/               Shared frontend TypeScript types
server/
  prisma/schema.prisma     Database schema
  src/controllers/         Route controllers
  src/routes/              Express route modules
  src/middleware/          Auth and error middleware
  src/socket/              Socket.io chat server
docs/
  API.md                   API reference
  DEPLOYMENT.md            Deployment guide
```

## Local Setup

1. Copy environment files:

```bash
cp client/.env.example client/.env.local
cp server/.env.example server/.env
```

2. Configure `server/.env` with a PostgreSQL `DATABASE_URL`, strong JWT secrets, and Cloudinary credentials.

3. Install dependencies if needed:

```bash
cd server && npm install
cd ../client && npm install
```

4. Prepare the database:

```bash
cd server
npm run db:generate
npm run db:push
```

5. Start both apps:

```bash
cd server && npm run dev
cd client && npm run dev
```

Frontend runs at `http://localhost:3000`. Backend runs at `http://localhost:5000`.

## Production Checklist

- Use managed PostgreSQL and run Prisma migrations.
- Set strong `JWT_SECRET` and `JWT_REFRESH_SECRET` values.
- Set `CLIENT_URL` to the deployed frontend origin.
- Set `NEXT_PUBLIC_API_URL` to the deployed backend `/api` URL.
- Configure Cloudinary credentials for image and file uploads.
- Configure SMTP credentials for verification and reset emails.
- Put the Express API behind HTTPS and a production reverse proxy.
- Enable platform-level logging, uptime monitoring, and database backups.

See [docs/API.md](docs/API.md) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
