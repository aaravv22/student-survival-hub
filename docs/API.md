# API Documentation

Base URL: `http://localhost:5000/api`

Authentication: protected endpoints require `Authorization: Bearer <accessToken>`.

## Auth

- `POST /auth/register` creates a student account.
- `POST /auth/login` returns `user`, `accessToken`, and `refreshToken`.
- `POST /auth/refresh` rotates access and refresh tokens.
- `POST /auth/forgot-password` creates a reset token and sends email in production.
- `POST /auth/reset-password` resets a password with a valid token.
- `GET /auth/verify-email/:token` verifies email ownership.
- `GET /auth/me` returns the current authenticated user.
- `POST /auth/logout` clears stored refresh token and online state.

## Marketplace

- `GET /products?page=&limit=&category=&condition=&minPrice=&maxPrice=&search=&sort=` lists active products.
- `GET /products/:id` returns a product and increments views.
- `POST /products` creates a product. Protected.
- `PATCH /products/:id` updates a seller-owned product. Protected.
- `DELETE /products/:id` deletes seller-owned product or admin-moderated product. Protected.
- `POST /products/:id/wishlist` toggles wishlist. Protected.
- `GET /products/me/listings` returns current user listings. Protected.

## Notes

- `GET /notes` lists notes with subject/search filters.
- `POST /notes` uploads note metadata. Protected.
- `GET /notes/:id` returns note details.
- `POST /notes/:id/download` increments download count.
- `DELETE /notes/:id` removes uploader-owned or admin-moderated note. Protected.

## Lost & Found

- `GET /lost-found` lists lost and found items.
- `POST /lost-found` reports a lost or found item. Protected.
- `PATCH /lost-found/:id` updates item status or details. Protected.
- `DELETE /lost-found/:id` removes owner/admin item. Protected.

## Events

- `GET /events` lists college, club, workshop, and competition events.
- `POST /events` creates an event. Protected.
- `POST /events/:id/attend` toggles attendance. Protected.
- `GET /events/:id` returns event details and attendees.
- `DELETE /events/:id` removes an organizer-owned or admin-moderated event. Protected.

## Internships

- `GET /internships` lists opportunities.
- `POST /internships` shares an opportunity. Protected.
- `PATCH /internships/:id` updates poster-owned opportunity. Protected.
- `DELETE /internships/:id` removes poster/admin opportunity. Protected.

## Complaints

- `GET /complaints` lists current user complaints. Protected.
- `POST /complaints` submits a hostel complaint. Protected.
- `PATCH /complaints/:id` updates complaint details. Protected.
- `GET /admin/complaints` lists all complaints for admins.
- `PATCH /admin/complaints/:id` updates status and admin response.

## Dashboard And Admin

- `GET /dashboard` returns user stats, recent products, recent notes, category breakdown, and monthly activity.
- `GET /admin/stats` returns admin analytics.
- `POST /admin/seed-demo` seeds realistic demo content for recruiter walkthroughs.
- `GET /admin/users` lists users for moderation.
- `PUT /admin/users/:id/role` updates a user role.
- `DELETE /admin/users/:id` removes a user.

## Chat

- `GET /chat/conversations` lists conversations. Protected.
- `POST /chat/conversations` gets or creates a conversation. Protected.
- `GET /chat/conversations/:conversationId/messages` lists messages. Protected.
- `POST /chat/conversations/:conversationId/messages` sends a message. Protected.
- `GET /chat/unread-count` returns unread message count. Protected.

Socket.io events: `message:send`, `message:new`, `message:notification`, `typing:start`, `typing:stop`, `message:read`, `conversation:join`, `user:online`.
