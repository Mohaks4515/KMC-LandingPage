# KMC Edutech — Full-Stack MBBS Abroad Website & Admissions CRM

A production-ready full-stack web application for **KMC Edutech Pvt. Ltd.** featuring a conversion-focused **single-page landing website** (`/`) and an integrated, role-based **Admissions CRM** (`/CRM`) backed by Node.js, Express, and MongoDB Atlas.

---

## 1. Architecture & Monorepo Structure

```
KMC-LandingPage/
├── client/                     # React + Vite + Tailwind CSS frontend (deployable to Vercel)
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── robots.txt          # Blocks /CRM and /api from search crawlers
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── api/                # Axios client + publicApi + crmApi
│   │   ├── components/
│   │   │   ├── common/         # SEOHead, Skeleton, EmptyState, ConfirmDialog, StatusBadge
│   │   │   ├── public/         # Navbar (smooth-scroll), Footer, EnquiryForm, CounsellingModal, PrivacyModal
│   │   │   └── crm/            # ProtectedRoute, CrmLayout, LeadKanban
│   │   ├── context/            # AuthContext, SiteContentContext, ToastContext
│   │   └── pages/
│   │       ├── public/         # HomePage (12-section single-page landing website)
│   │       └── crm/            # Login, Dashboard, Leads, LeadDetail, FollowUps, Applications, Students, Team, Reports, Settings
│   ├── .env.example
│   └── vercel.json             # SPA rewrites + X-Robots-Tag noindex headers for /CRM
│
├── server/                     # Node.js + Express + Mongoose API (deployable to Render)
│   ├── src/
│   │   ├── config/             # Environment loader + MongoDB connection
│   │   ├── controllers/        # Auth, Leads, FollowUps, Students, Applications, Dashboard, Users, Catalog, Content
│   │   ├── middleware/         # JWT auth, role authorization, Zod validation, rate limiters, error handler
│   │   ├── models/             # 11 Mongoose models (User, Lead, FollowUp, Student, Application, University, Country, LeadActivity, WebsiteContent, Testimonial, AuditLog)
│   │   ├── routes/             # Modular /api routes
│   │   ├── seed/               # Verified KMC Edutech countries, 35 universities, services, testimonials, admin bootstrap
│   │   ├── utils/              # Phone normalizer, ID generator, audit logger, API response helpers
│   │   ├── app.js
│   │   └── index.js
│   ├── tests/
│   │   └── api.test.js         # Automated API + RBAC + DB persistence integration suite
│   ├── .env.example
│   └── render.yaml
│
└── README.md
```

---

## 2. Technology Stack

- **Frontend (`/client`)**: React 18, Vite, JavaScript (ES6+), React Router DOM, Tailwind CSS, Framer Motion, Axios, React Hook Form + Zod, Recharts, Lucide React.
- **Backend (`/server`)**: Node.js, Express.js (ES Modules), MongoDB Atlas + Mongoose, JWT authentication (`httpOnly` cookie + Bearer header), bcrypt, Zod, helmet, cors, express-rate-limit.

---

## 3. Website-to-CRM Centralized Lead Workflow

Every enquiry form across the single-page landing website (Hero Compact Enquiry Form, Book Free Counselling Modal, Destinations CTA, and Contact Section Enquiry Form) submits to the single centralized API:

`POST /api/leads`

- **Validation & Spam Protection**: Client-side Zod validation + server-side Zod validation + normalized phone check + honeypot field + rate limiting.
- **Duplicate Lead Detection**: Normalizes mobile numbers (e.g. `+91 98765-43210` and `9876543210`) and checks for active leads within a 30-day window. Repeat enquiries update the existing lead, increment `duplicateCount`, and record a `DUPLICATE_ENQUIRY` activity entry rather than silently discarding data.
- **Source & Campaign Attribution**: Captures `source`, `sourcePage`, `sourceForm`, and UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`).
- **Role-Based CRM Access**:
  - `ADMIN`: Full CRM access, team management, CSV export, lead archiving, website CMS settings, audit logs.
  - `MANAGER`: Team lead visibility, lead assignment, bulk assignment, analytics & counsellor performance, CSV export.
  - `COUNSELLOR`: Scoped strictly to assigned leads, follow-ups, notes, status updates, and student conversions.

---

## 4. Local Development Setup

### Prerequisites
- Node.js 18+ (tested with Node 26)
- MongoDB Atlas connection URI (or set `USE_MEMORY_DB=true` in `server/.env` for local offline testing)

### Quick Start (From Monorepo Root)
After installing dependencies in `server/` and `client/`:
```bash
npm run install:all
npm run dev
```
This launches both the Express API (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) concurrently. If `server/.env` has not been created yet, `npm run dev` falls back to an ephemeral local MongoDB preview instance and prints local dev admin credentials in the terminal.

### Step 1: Configure & Start Backend (Separately)
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env`:
- Set `MONGODB_URI` to your MongoDB Atlas connection string (or `USE_MEMORY_DB=true` for an ephemeral local instance).
- Set `JWT_SECRET` (minimum 24 random characters).
- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the initial CRM admin user.

Seed database & run server:
```bash
npm run seed
npm run dev
```
The API runs at `http://localhost:5000` (`GET /api/health`).

### Step 2: Configure & Start Frontend
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
The app runs at `http://localhost:5173`.
- Public website: `http://localhost:5173/`
- CRM portal: `http://localhost:5173/CRM` -> redirects to `/CRM/login` when unauthenticated.

### Step 3: Run Automated Backend Integration Tests
```bash
cd server
npm test
```

---

## 5. Production Deployment Guide

### A. Database (MongoDB Atlas)
1. Create a free/shared or dedicated cluster in MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for Render or specific egress IPs).
3. Copy the SRV connection string into `MONGODB_URI`.

### B. Backend on Render (`/server`)
1. Create a **New Web Service** on Render connected to this repository (or use `server/render.yaml` Blueprint).
2. Set **Root Directory**: `server`
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. **Health Check Path**: `/api/health`
6. Set Environment Variables in Render:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=<your MongoDB Atlas URI>`
   - `JWT_SECRET=<strong random 32+ char secret>`
   - `JWT_EXPIRES_IN=7d`
   - `FRONTEND_URL=https://your-vercel-domain.vercel.app` (comma-separate if adding custom domain e.g. `https://kmcedutech.com,https://www.kmcedutech.com`)
   - `COOKIE_SECURE=true`
   - `ADMIN_NAME=KMC Admin`
   - `ADMIN_EMAIL=<your admin email>`
   - `ADMIN_PASSWORD=<strong admin password>`
7. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `database: "connected"`.

### C. Frontend on Vercel (`/client`)
1. Import this repository into Vercel.
2. Set **Root Directory**: `client`
3. **Framework Preset**: `Vite`
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`
6. Set Environment Variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
7. `client/vercel.json` automatically handles SPA rewrites (`/CRM/login`, `/countries/russia`, etc.) and `X-Robots-Tag: noindex` headers on `/CRM/*`.
8. Deploy and verify end-to-end: submit a form on `/` and log into `/CRM/login` to confirm the lead appears immediately in MongoDB and the CRM dashboard.
