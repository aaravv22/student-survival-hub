# Architecture Overview

Student Survival Hub is organized as a clean two-application monorepo:

- `client` serves the Next.js application and owns UI, state, routing, and API consumption.
- `server` exposes the REST API, authentication flows, admin logic, and Socket.IO events.

## System Diagram

```mermaid
flowchart TD
  Browser[Browser / Recruiter Demo] --> Client[Next.js Client]
  Client -->|Axios REST calls| API[Express API]
  Client -->|Socket.IO| Realtime[Realtime Messaging]
  API --> Prisma[Prisma ORM]
  Prisma --> Postgres[(PostgreSQL)]
  API --> Auth[JWT Access + Refresh Tokens]
  API --> Media[Cloudinary-ready File Layer]
  API --> Seed[Realistic Demo Seed Data]
```

## Frontend Responsibilities

- App Router page composition
- Authentication state and protected navigation
- Dashboard visualization with live backend data
- Responsive modules for marketplace, notes, events, complaints, and chat
- Recruiter-friendly demo login entry point

## Backend Responsibilities

- Authentication, token refresh, and role-aware authorization
- Domain CRUD for products, notes, internships, complaints, events, and lost-found
- Admin analytics and user moderation
- Conversation creation, message persistence, and unread tracking
- Seed generation for a realistic campus demo environment

## Data Model Highlights

- `User` is the central entity for ownership, identity, roles, and messaging
- `Product`, `Note`, `Internship`, `Complaint`, and `LostFoundItem` provide core platform activity
- `Conversation`, `ConversationParticipant`, and `Message` power direct messaging
- `Event` and `EventAttendee` support campus engagement workflows

## Design Goals

- Make the product feel believable in under three minutes
- Keep frontend and backend typed and modular
- Favor realistic data and stable UX over flashy feature sprawl
- Support easy recruiter review with concise docs and predictable setup
