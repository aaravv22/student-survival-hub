# Deployment Guide

## Frontend

Deploy `client` to Vercel or any Node-compatible host.

Build command:

```bash
npm run build
```

Start command:

```bash
npm run start
```

Environment:

```bash
NEXT_PUBLIC_API_URL=https://api.example.com/api
NEXT_PUBLIC_SOCKET_URL=https://api.example.com
```

## Backend

Deploy `server` to Render, Railway, Fly.io, AWS ECS, or any Node host with PostgreSQL connectivity.

Build command:

```bash
npm run build
```

Start command:

```bash
npm run start
```

Run migrations before release:

```bash
npx prisma migrate deploy
npx prisma generate
```

Required environment:

```bash
DATABASE_URL=postgresql://...
JWT_SECRET=strong-random-secret
JWT_REFRESH_SECRET=another-strong-random-secret
CLIENT_URL=https://student-survival-hub.example.com
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
PORT=5000
NODE_ENV=production
```

## Security Notes

- Serve both apps over HTTPS.
- Keep JWT secrets outside source control.
- Restrict CORS to the production frontend origin.
- Use a managed PostgreSQL instance with automated backups.
- Add object upload limits and Cloudinary transformation rules for images and notes.
- Put the API behind a reverse proxy or platform gateway with request logging.
- Monitor authentication failures, complaint moderation actions, and Socket.io connection errors.
