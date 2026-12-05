# WedVibe — Full-Stack Matrimonial Platform

WedVibe is a production-quality matrimonial matchmaking platform built with **React, Vite, Tailwind CSS, Framer Motion, Node.js, Express, MongoDB Atlas (Mongoose), Socket.IO, JWT, Cloudinary, Nodemailer, and Razorpay**.

---

## Key Features

- **Long Editorial Homepage (16 Sections):** Hero banner, quick partner search, statistics, featured brides & grooms, recently joined members, how it works, browse by religion/community/Karnataka cities, premium benefits, success stories, FAQs, CTA, and footer.
- **Traditional Email & Password Authentication:** Registration & login with bcrypt password hashing, JWT authentication, duplicate email protection, email verification, and forgot/reset password via Nodemailer.
- **8-Step Profile Wizard:** Basic info (auto-calculated age), religion & community, education & career, family details, lifestyle, location (including Karnataka hubs: Bengaluru, Hubballi, Dharwad, Sirsi, Mysuru, Mangaluru, Belagavi, Udupi, etc.), partner preferences, and multi-photo upload via Cloudinary.
- **Discovery & Preference-Based Matchmaking:** MongoDB-backed multi-filter search, sorting by newest/relevance, pagination, compatibility percentage calculation, and shortlist management.
- **Interest & Mutual Match Workflow:** Send interest, prevent duplicates/self-interest/blocked targets, accept/reject incoming interests, and create mutual matches automatically.
- **Consent-Gated Real-Time Private Chat (Socket.IO):** WhatsApp-style messaging UI with online/offline presence, last seen, typing indicators, read receipts, emoji picker, image attachments, and strict backend authorization verifying mutual match membership on both REST APIs and Socket.IO events.
- **Notifications & Safety:** Real-time Socket.IO & DB notifications, block/unblock users, report profiles/messages, profile & photo privacy controls, rate limiting, Helmet, and CORS.
- **Admin Control Center:** Separate `/admin/login`, platform metrics dashboard, user/profile moderation (suspend, delete, verify, feature), safety report resolution, success stories management, and religion/community options management.
- **Premium Memberships:** Free, Gold, and Platinum plans with comparison table and Razorpay test mode order creation + server-side HMAC-SHA256 payment verification.

---

## Project Structure

```text
wedvibe/
  package.json                 # Root scripts (install:all, dev, build, seed, seed:admin, test)
  README.md
  frontend/
    src/
      assets/
      components/              # Navbar, Footer, ProfileCard, ProfileWizardForm, ReportModal, etc.
      context/                 # AuthContext, SocketContext
      hooks/                   # useAuth, useSocket
      layouts/                 # PublicLayout, DashboardLayout, AdminLayout
      pages/                   # All 27+ required pages including admin/
      routes/                  # AppRoutes, ProtectedRoute, AdminRoute
      services/                # Axios instance & error helper
      utils/                   # Constants (Karnataka cities, heights, religions, FAQs)
      App.jsx
      main.jsx
    .env.example
    package.json
  backend/
    config/                    # db.js (connects to `wedvibe` database), cloudinary.js, mailer.js, plans.js
    controllers/               # auth, profile, interest, match, chat, shortlist, notification, membership, safety, public, admin
    middleware/                # auth.js, upload.js, errorHandler.js
    models/                    # 16 Mongoose schemas (User, MatrimonyProfile, Interest, Match, Message, Conversation, Shortlist, Notification, Membership, Payment, Report, Block, ProfileView, SuccessStory, PlatformOption, ContactMessage)
    routes/                    # Organized REST routes
    seed/                      # seedProfiles.js (54 Karnataka demo profiles), seedAdmin.js
    services/                  # cloudinaryService.js, notificationService.js
    sockets/                   # index.js (Socket.IO real-time chat & presence)
    tests/                     # Vitest + Supertest + MongoDB Memory Server + Socket.IO tests
    utils/                     # helpers.js, constants.js
    app.js
    server.js
    .env.example
    package.json
```

---

## Installation & Environment Setup

### 1. Install All Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` in both `backend/` and `frontend/`:

#### `backend/.env`

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/wedvibe?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_64_char_random_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
EMAIL_USER=your_smtp_or_gmail_address
EMAIL_PASSWORD=your_smtp_or_gmail_app_password
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_secret
FRONTEND_URL=http://localhost:5173
PORT=5000
NODE_ENV=development
ADMIN_EMAIL=admin@wedvibe.com
ADMIN_PASSWORD=ChangeThisStrongAdminPassword!123
```

#### `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

---

## External Services Setup Guide

### MongoDB Atlas (`wedvibe` database)
1. Create a free M0 cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user with Read/Write permissions.
3. Under **Network Access**, allow your current IP (or `0.0.0.0/0` for local development).
4. Copy the connection string into `backend/.env` as `MONGO_URI`. The backend connects explicitly to the `wedvibe` database (`dbName: 'wedvibe'`) so other databases in your cluster remain untouched.

### Cloudinary (Profile & Chat Image Uploads)
1. Sign up at [Cloudinary](https://cloudinary.com/).
2. From the Dashboard, copy **Cloud Name**, **API Key**, and **API Secret** into `backend/.env`.
*(Note: When Cloudinary variables are left as placeholders in local dev, uploads safely fall back to inline data URIs unless `STRICT_CLOUDINARY=true` is set.)*

### Nodemailer (Email Verification & Password Reset)
1. Configure an SMTP account and set `EMAIL_USER` and `EMAIL_PASSWORD` in `backend/.env`.

### Razorpay (Test Mode Membership Checkout)
1. Create an account at [Razorpay](https://razorpay.com/) and switch to **Test Mode**.
2. Generate Test API Keys under **Account & Settings → API Keys** and place them in `backend/.env` (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`).
3. Payments are only marked `paid` after server-side HMAC-SHA256 signature verification.

---

## Seed Sample Data & Admin Account

### Seed 54 Fictional Karnataka Demo Profiles
*(Demo profiles are clearly flagged as `isDemoProfile: true` and are never marked as verified real users.)*

```bash
npm run seed
```

### Seed Secure Admin User
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (min 10 characters) in `backend/.env`, then run:

```bash
npm run seed:admin
```

Log in to the separate admin panel at `http://localhost:5173/admin/login`.

---

## Running Locally

Start both frontend (`http://localhost:5173`) and backend (`http://localhost:5000`) concurrently from the project root:

```bash
npm run dev
```

Build the frontend for production:

```bash
npm run build
```

---

## API Overview

| Group | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/verify-email`, `PUT /api/auth/change-password`, `DELETE /api/auth/account` |
| **Profiles** | `GET /api/profiles`, `GET /api/profiles/me`, `GET /api/profiles/recommended`, `GET /api/profiles/:id`, `POST /api/profiles`, `PUT /api/profiles/:id`, `POST /api/profiles/photos`, `PUT /api/profiles/photos/primary`, `DELETE /api/profiles/photos/:photoId`, `PUT /api/profiles/privacy` |
| **Interests** | `POST /api/interests/:userId`, `GET /api/interests/received`, `GET /api/interests/sent`, `PUT /api/interests/:id/accept`, `PUT /api/interests/:id/reject` |
| **Matches** | `GET /api/matches`, `GET /api/matches/:id`, `GET /api/matches/dashboard-summary` |
| **Chat** | `GET /api/messages/conversations`, `GET /api/messages/:conversationId`, `POST /api/messages`, `PUT /api/messages/:id/read`, `POST /api/messages/upload` |
| **Shortlist** | `POST /api/shortlist/:userId`, `GET /api/shortlist`, `DELETE /api/shortlist/:userId` |
| **Notifications** | `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all` |
| **Memberships** | `GET /api/memberships/plans`, `GET /api/memberships/my`, `POST /api/memberships/create-order`, `POST /api/memberships/verify-payment` |
| **Safety** | `POST /api/safety/block/:userId`, `DELETE /api/safety/block/:userId`, `GET /api/safety/blocked`, `POST /api/safety/report` |
| **Admin** | `POST /api/admin/login`, `GET /api/admin/dashboard`, `GET /api/admin/users`, `PUT /api/admin/users/:id`, `DELETE /api/admin/users/:id`, `PUT /api/admin/profiles/:id/verify`, `GET /api/admin/reports`, `PUT /api/admin/reports/:id`, `GET/POST/DELETE /api/admin/stories`, `GET/PUT /api/admin/options` |

---

## Automated Testing

Run the integration test suite (uses `mongodb-memory-server`, Supertest, and `socket.io-client` to verify registration, login, CORS, profile creation, filters, shortlist, photo upload, interest acceptance, mutual match creation, real-time Socket.IO chat, unauthorized User C chat rejection, admin authorization, Razorpay HMAC verification, and the 54 Karnataka demo profiles):

```bash
npm test
```
