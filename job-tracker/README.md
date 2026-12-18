# JobTrack — Job Application Tracker with Analytics

A full-stack web app to log job applications, move them through a pipeline
(Wishlist → Applied → Online Assessment → Interview → Offer / Rejected), get follow-up
reminders, and see analytics: response rate, interview rate, offer rate, funnel,
weekly application pace, and which job source performs best.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · PostgreSQL (`pg`) · JWT auth (httpOnly cookie) · Recharts

## Features
- Register / login with bcrypt-hashed passwords and JWT session cookie
- Route protection with Next.js middleware
- Applications CRUD with search, status filter, and one-click status change
- Status history table, so the funnel stays accurate even for rejected applications
- Dashboard: stat cards, funnel chart, status split, weekly trend, source effectiveness
- Follow-up reminders (due within 3 days or overdue)
- "Load sample data" button to demo the analytics instantly
- Input validation on every API route, and every query is scoped to the logged-in user

## Run locally

1. **Install**
   ```bash
   npm install
   ```
2. **Get a free Postgres database** (2 minutes): create a project at https://neon.tech
   (or https://supabase.com) and copy the connection string.
3. **Environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and set `DATABASE_URL` and `JWT_SECRET`
   (generate a secret with `openssl rand -base64 32`).
4. **Start**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000. Tables are created automatically on first request.

## Deploy live (free) on Vercel

1. Push this folder to a new GitHub repository.
2. Go to https://vercel.com → **Add New → Project** → import the repo.
3. Under **Environment Variables** add:
   - `DATABASE_URL` — your Neon/Supabase connection string
   - `JWT_SECRET` — a long random string
4. Click **Deploy**. Your live URL is ready in about a minute.

## Project structure
```
src/
  middleware.ts            # protects /dashboard and /applications
  lib/                     # db pool + schema, auth/JWT, validation, types
  app/
    api/auth/*             # register, login, logout
    api/applications/*     # CRUD
    api/stats              # analytics queries
    api/seed               # sample data
    (app)/dashboard        # charts
    (app)/applications     # table, filters, modal form
  components/
```

## How the analytics work
- **Response rate** = applications that got any reply (OA, interview, offer or rejection) ÷ applications sent
- **Interview rate** = applications that ever reached interview ÷ applications sent
- **Funnel** is computed from `status_history`, so moving an application to "Rejected" does not erase the stages it reached

## Resume bullets (adapt as you like)
- Built and deployed a full-stack job application tracker (Next.js, TypeScript, PostgreSQL) with JWT authentication, role-scoped REST APIs and an analytics dashboard (funnel, response rate, source effectiveness) using SQL aggregations and Recharts.
- Designed a status-history schema so funnel metrics remain accurate after rejections; added follow-up reminders and server-side input validation.

## Ideas to extend
Email reminders (Resend + Vercel Cron), drag-and-drop Kanban board, CSV export, resume/version tracking per application, Google OAuth.
