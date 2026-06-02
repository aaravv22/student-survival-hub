# Environment Guide

## Client Variables

Defined in `client/.env.example`

- `NEXT_PUBLIC_API_URL`
  Frontend base URL for the Express API, usually `http://localhost:5000/api` in development.

- `NEXT_PUBLIC_SOCKET_URL`
  Socket.IO origin, usually `http://localhost:5000` in development.

## Server Variables

Defined in `server/.env.example`

- `DATABASE_URL`
  PostgreSQL connection string used by Prisma.

- `JWT_SECRET`
  Secret used to sign access tokens.

- `JWT_REFRESH_SECRET`
  Secret used to sign refresh tokens.

- `CLOUDINARY_CLOUD_NAME`
  Cloudinary cloud name for media uploads.

- `CLOUDINARY_API_KEY`
  Cloudinary API key.

- `CLOUDINARY_API_SECRET`
  Cloudinary API secret.

- `CLIENT_URL`
  Allowed frontend origin for CORS and auth flows.

- `PORT`
  Express server port. Defaults to `5000`.

- `NODE_ENV`
  Runtime mode. Use `development` locally and `production` in deployment.

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
  Optional mail delivery configuration for password reset and verification flows.

## Recommended Development Values

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
CLIENT_URL=http://localhost:3000
PORT=5000
NODE_ENV=development
```

## Recommended Production Checklist

- Use strong random JWT secrets
- Point `DATABASE_URL` to managed PostgreSQL
- Set `CLIENT_URL` to the deployed frontend origin
- Set `NEXT_PUBLIC_API_URL` to the deployed API URL
- Configure Cloudinary before enabling file uploads
- Add SMTP credentials if email flows are required
