# Lena

I built Lena because most course platforms are either bloated or
lock educators behind steep revenue cuts. I wanted a clean,
full-stack learning platform where tutors can publish video courses
and students can pay, watch and track their progress.

Live demo: https://lena-one.vercel.app

## What it does
- browse, search and preview video courses before enrolling
- sign in with Google or email/password via Firebase Auth
- pay per course with Paystack (with webhook verification and instant free enrollment)
- watch YouTube-hosted lessons and track completed lectures
- rate enrolled courses and manage everything under My Learning
- switch into the educator portal to create, edit, publish and delete courses
- track total earnings, course stats and enrolled students in one dashboard
- explore the educator dashboard safely with the 1-click "Try Demo Admin (Read-Only)" button on `/educator`

## Stack
React, Vite, Tailwind CSS, Node, Express, Firebase Auth, Cloud Firestore, Paystack

## Running it locally
```bash
# Backend
cd server
npm install
cp .env.example .env
npm run dev

# Frontend (in a second terminal)
cd client
npm install
npm run dev
```

You will need your own Firebase, Paystack and educator access keys
in `server/.env` and `client/.env`. Check `server/.env.example` for
the full list (set `ENABLE_DEMO_ADMIN=true` to enable the read-only
demo admin flow).

Built by Rex
