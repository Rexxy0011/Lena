# Lena — Full-Stack Learning Management System (LMS)

Lena is a full-stack online learning platform built with **React 19 + Vite + Tailwind CSS v4** on the frontend and **Node.js + Express + Firebase (Auth & Cloud Firestore) + Paystack** on the backend.

## Features

- **Student Portal:** Browse and search published courses, preview free lectures, purchase courses via Paystack (or instant enrollment for free courses), watch YouTube-hosted lessons, track lecture progress, and rate enrolled courses.
- **Admin / Educator Portal (`/educator`):** Create, edit, publish/unpublish, and delete courses with rich-text descriptions (Quill), chapter/lecture builders, student enrollment tables, and revenue analytics.
- **Role-Based Access Control:** Firebase Auth ID token verification on every protected route, Firestore-backed educator authorization, and server-side stripping of unpaid lecture URLs.
- **Sandboxed Read-Only Demo Admin Mode:** Server-enforced read-only demo session for recruiters and reviewers to inspect the Admin/Educator portal safely without risking live data or payment endpoints.

## Live Demo Access

Recruiters and reviewers can explore the Admin / Educator portal safely with **1 click** — no credentials required:

1. Navigate to **`/educator`** (or **`/admin`**, or click **Admin Portal** in the top navigation bar).
2. Click **"Try Demo Admin (Read-Only)"** below the normal sign-in form.
3. Explore the Educator Dashboard, My Courses, Course Editor, and Students Enrolled views freely.

> **Security note:** Demo Admin mode uses a dedicated, sandboxed demo account (`isDemo: true`) with a short-lived (2-hour) token and a strict backend middleware (`blockDemoMutations`) that rejects all mutating or side-effecting API requests (`POST`, `PUT`, `PATCH`, `DELETE`, and payment endpoints) with HTTP `403 DEMO_READ_ONLY`.

## Local Development Setup

### Prerequisites
- Node.js 18+
- A Firebase project with Authentication (Email/Password & Google) and Cloud Firestore enabled
- A Paystack test secret key

### 1. Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Fill in your Firebase Admin, Paystack, and EDUCATOR_ACCESS_CODE values in server/.env
# Set ENABLE_DEMO_ADMIN=true to enable the 1-click Read-Only Demo Admin button
npm run dev
```
Optional — pre-seed the sandboxed demo admin dataset manually (also runs lazily on first demo login without touching existing data):
```bash
npm run seed:demo
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
# Create client/.env with VITE_FIREBASE_*, VITE_BACKEND_URL=http://localhost:4000, and VITE_CURRENCY=₦
npm run dev
```

Open `http://localhost:5173` in your browser.
