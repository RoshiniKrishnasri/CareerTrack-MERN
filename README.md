# CareerTrack – Job Application Management System

CareerTrack is a full-stack MERN (**MongoDB (local or Atlas), Express.js, React.js, Node.js**) web application built to help job seekers and students organize applications, track hiring stages, manage upcoming interviews, and monitor real-time job search analytics in one unified workspace.

## Problem Statement

Managing dozens of job and internship applications across spreadsheets and browser bookmarks makes it easy to miss interview dates, forget job links, or lose visibility into pipeline conversion rates. CareerTrack solves this by providing a structured, database-backed tracking platform with full CRUD operations, live search/filtering, chronological interview scheduling, and aggregated status metrics.

## Objectives

- Provide a centralized workspace for tracking job applications and interview schedules.
- Separate applicant and recruiter workflows with role-based authentication.
- Store users, job postings, and applicant submissions in MongoDB.
- Provide secure password recovery with expiring, one-time reset tokens.
- Present responsive dashboards with loading, error, success, and empty states.
- Keep backend APIs and frontend UI behavior aligned with the same MongoDB-backed models.

---

## Features and Functionality

- **Dashboard (`/`)**
  - Summary cards backed by MongoDB aggregations: **Total Applications**, **Applied**, **Interviews**, **Offers**, and **Rejected**.
  - **Recent Applications** table with company, role, application date, status badge, and quick actions (view, edit, external job link, delete).
  - **Upcoming Interviews** preview ordered chronologically.
  - **Application Status Overview** progress breakdown and **Recent Activity** timeline.
- **My Applications (`/applications`)**
  - Create and edit applications via an accessible modal form or dedicated pages (`/applications/new`, `/applications/:id/edit`) with frontend and Mongoose validation.
  - View detailed records (`/applications/:id`) including job description, notes, salary, dates, and posting link.
  - Delete applications with confirmation modal and automatic list refresh from MongoDB.
  - Debounced search by company name and job role, filtering by status and employment type, and sorting by application date or company name.
  - Inline status updates (`Applied`, `Shortlisted`, `Interview`, `Assessment`, `Offered`, `Rejected`).
- **Interview Management (`/interviews`)**
  - Separates **Upcoming** and **Past** interviews using calendar-date comparisons.
  - Displays upcoming interviews in chronological order with countdown badges (`Today`, `Tomorrow`, `In X days`).
  - Allows scheduling new interview dates on existing applications or updating interview date, status, location, link, and prep notes.
  - Renders clear empty states when no interviews are scheduled.
- **Analytics (`/analytics`)**
  - Displays progression rate, offer conversion percentage, average/maximum numeric salary insights, status distribution, and employment type mix.
- **Settings & Diagnostics (`/settings`)**
  - Live `GET /api/health` connection diagnostics and active Mongoose schema reference.
- **Recruiter and Applicant Portal**
  - Role-based registration and login (applicant or recruiter) with JWT.
  - Forgot/reset password by email with hashed one-time tokens that expire after 15 minutes.
- **Applicant Functionality**
  - Browse open jobs and view complete job descriptions.
  - Apply for a job and prevent duplicate applications.
  - View submitted applications and track status history.
- **Recruiter Functionality**
  - Create, edit, and delete recruiter-owned job postings.
  - View applicants for posted jobs.
  - Update applicant status and schedule assessment or interview timing.

---

## Technologies Used

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Lucide React
- **Backend:** Node.js, Express.js v5, Mongoose v9, bcryptjs, JSON Web Tokens, Nodemailer, dotenv, cors
- **Database:** MongoDB (local or Atlas)
- **Developer Tooling & Testing:** Node.js built-in test runner (`node --test`), `oxlint`, `nodemon`, `concurrently`
- **AI tooling:** Code0 VS Code extension (required), GitHub Copilot

---

## Application Architecture

```text
CareerTrack/
├── client/                          # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/              # ConfirmModal, EmptyState, ErrorBanner, LoadingSpinner, StatusBadge
│   │   │   ├── dashboard/           # StatCard, RecentApplicationsTable, StatusBreakdown, UpcomingInterviewsCard, RecentActivityCard
│   │   │   ├── interviews/          # InterviewCard, InterviewModal
│   │   │   ├── jobs/                # ApplicationFormModal, JobCard, JobFilters, JobForm
│   │   │   └── layout/              # AppLayout, Sidebar, Topbar
│   │   ├── constants/               # Status & employment type enums and styles
│   │   ├── pages/
│   │   │   ├── PortalAuthPage.jsx
│   │   │   ├── ForgotPasswordPage.jsx
│   │   │   ├── ResetPasswordPage.jsx
│   │   │   ├── ApplicantDashboard.jsx
│   │   │   └── RecruiterDashboard.jsx
│   │   ├── services/                # Axios instance (api.js) & jobService.js
│   │   └── utils/                   # Date/currency formatters & form validation
│   ├── tests/
│   │   └── frontend.test.js         # Validation, API error formatting & date logic unit tests
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js               # Vite + Tailwind v4 + /api proxy to localhost:5000
├── server/                          # Node.js + Express + Mongoose backend
│   ├── config/
│   │   └── db.js                    # MONGO_URI validation, Mongoose connection & ping check
│   ├── controllers/
│   │   ├── healthController.js      # GET /api/health status handler
│   │   ├── authController.js        # Registration, login, forgot/reset password
│   │   ├── jobController.js         # CRUD handlers, search/filter/sort & aggregation stats
│   │   └── portalController.js      # Recruiter and applicant portal handlers
│   ├── middleware/
│   │   ├── errorHandler.js          # 404 & centralized Mongoose/JSON/CORS error handler
│   │   ├── requireDb.js             # 503 readiness guard when MongoDB is disconnected
│   │   └── validateObjectId.js      # Strict 24-hex ObjectId parameter validation
│   ├── models/
│   │   ├── Application.js           # Existing application tracker schema
│   │   ├── User.js                  # Role-aware accounts, bcrypt hooks, reset token fields
│   │   ├── Job.js                   # Recruiter job openings
│   │   └── PortalApplication.js     # Applicant-to-job applications
│   ├── routes/
│   │   ├── healthRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── authRoutes.js
│   │   └── portalRoutes.js
│   ├── tests/
│   │   └── applications.test.js     # Automated Express API, CORS, ObjectId & error-handling tests
│   ├── .env.example
│   ├── app.js                       # Express app configuration & middleware pipeline
│   ├── package.json
│   └── server.js                    # Entry point, MongoDB startup verification & graceful shutdown
├── .gitignore
├── package.json                     # Root workspace scripts
└── README.md
```

### Database Design

- **User:** Stores account name, normalized email, bcrypt password hash, role (`applicant` or `recruiter`), recruiter company name, account status, and password reset fields.
- **Application:** Stores personal job-search tracker records for the existing tracker UI.
- **Job:** Stores recruiter-owned postings with company, title, description, location, employment type, salary, experience, deadline, and open/closed status.
- **PortalApplication:** Stores applicant-to-job relationships, cover letter/resume URL, current status, assessment/interview timing, and status history.
- **Relationships:** `Job.recruiterId` references `User`; `PortalApplication.applicantId` references `User`; `PortalApplication.jobId` references `Job`. A unique `{ applicantId, jobId }` index prevents duplicate applications.

---

### API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check Express server and live MongoDB connection state |
| `GET` | `/api/applications` | List applications (supports `search`, `status`, `employmentType`, `sort`) |
| `GET` | `/api/applications/stats` | Aggregated pipeline metrics and recent activity from MongoDB |
| `GET` | `/api/applications/:id` | Retrieve a single application (validates ObjectId) |
| `POST` | `/api/applications` | Create a new application with Mongoose validation |
| `PUT` / `PATCH` | `/api/applications/:id` | Update application fields or status |
| `DELETE` | `/api/applications/:id` | Delete an application record |
| `POST` | `/api/auth/register` | Register an applicant or recruiter |
| `POST` | `/api/auth/login` | Role-aware login and JWT issuance |
| `GET` | `/api/auth/me` | Validate the current JWT and return the user |
| `POST` | `/api/auth/forgot-password` | Generic password recovery response and reset email |
| `POST` | `/api/auth/reset-password/:token` | One-time password reset |
| `GET` | `/api/portal/jobs` | List open jobs |
| `POST` | `/api/portal/jobs` | Recruiter-only job creation |
| `POST` | `/api/portal/jobs/:jobId/apply` | Applicant-only job application |
| `GET` | `/api/portal/applications/mine` | Applicant applications |
| `GET` | `/api/portal/applications/recruiter` | Recruiter applicant list |
| `PATCH` | `/api/portal/applications/:id/status` | Recruiter-only status update |

---

## Setup and Installation

### Prerequisites

- Node.js (v18+ recommended, tested on v22.19.0) and npm
- A local MongoDB instance or MongoDB Atlas connection string (`MONGO_URI`)

### 1. Install Dependencies

From the project root:

```bash
npm run install:all
```

Or install manually:

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables

1. Copy `server/.env.example` to `server/.env`:

   ```bash
   cp server/.env.example server/.env
   ```

2. Update `server/.env` with your MongoDB connection string (never commit `.env` files to Git):

   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=<your_local_or_atlas_mongodb_uri>
   CLIENT_ORIGIN=http://localhost:5173
   ```

3. For MongoDB Atlas, ensure your current IP address is whitelisted in **Network Access**. For local MongoDB, ensure the MongoDB service is running.
4. *(Optional)* Copy `client/.env.example` to `client/.env` if overriding the default `/api` Vite proxy.

### Authentication and Email Configuration

The portal uses MongoDB-backed users, bcrypt password hashing, JWT sessions, and SMTP password reset emails. Configure `server/.env` with:

```env
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
PASSWORD_RESET_TTL_MINUTES=15
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
MAIL_FROM=CareerTrack <no-reply@example.com>
SMTP_TLS_REJECT_UNAUTHORIZED=true
```

For Gmail or another provider, use an app-specific SMTP password and enable the provider's SMTP access. `SMTP_SECURE=true` is normally used with port 465; port 587 usually uses `SMTP_SECURE=false`. Password reset links expire after `PASSWORD_RESET_TTL_MINUTES` and can only be used once.

The server intentionally does not log reset tokens or passwords. Password recovery responses are generic so registered and unregistered email addresses cannot be distinguished.

### Authentication and Security

- Passwords are hashed by bcrypt before being stored.
- JWTs are signed with `JWT_SECRET` and include the user ID and role.
- Protected portal routes require a valid JWT and role-specific authorization.
- Password reset tokens are randomly generated, stored only as SHA-256 hashes, expire after 15 minutes, and are cleared after use.
- Password changes update `passwordChangedAt`, so previously issued JWTs are rejected.
- Login and forgot-password routes use in-memory fixed-window rate limiting.
- Actual SMTP credentials and MongoDB credentials remain in local `.env` files, which are excluded from Git.

---

## Running the Application

Run both the Express backend (`http://localhost:5000`) and React frontend (`http://localhost:5173`) concurrently from the root directory:

```bash
npm run dev
```

Or run them separately:

```bash
# Terminal 1 – Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 – Frontend Client (http://localhost:5173)
npm run dev:client
```

---

## Testing & Verification

Run automated tests, linting, and production build checks from the root directory:

```bash
# Run backend API & frontend unit test suites
npm test

# Lint frontend React code
npm run lint

# Build production frontend bundle
npm run build
```

### Known Limitations

1. **SMTP Credentials Required for Delivery:** Password reset emails require valid `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `MAIL_FROM` values. The API intentionally returns the same generic response whether or not the email is registered.
2. **MongoDB Configuration Required:** The backend validates `MONGO_URI` on startup and intentionally aborts with an actionable error if `server/.env` contains placeholder tokens or cannot reach the configured MongoDB instance.
3. **Automated Test Harness Persistence:** The automated backend suite (`server/tests/applications.test.js`) exercises the real Express app, CORS/JSON middleware, ObjectId checks, and Mongoose `Application` schema validation against an in-memory test map so it can run deterministically offline without modifying production database data. Live MongoDB registration/login persistence was independently verified against the deployed Railway database, while automated live-database integration tests remain unavailable.
4. **Browser E2E Not Automated:** Frontend form validation, Axios error extraction, and chronological interview date utilities are covered by automated unit tests and `oxlint`/`vite build`; live browser click-through verification should be performed locally with Chrome and a connected MongoDB database.
5. **In-Memory Rate Limiting:** Login and forgot-password requests are limited per IP in the current server process. A shared external store would be required for consistent limits across multiple server instances.
6. **Live SMTP Test Coverage:** Email delivery was tested manually with a Gmail App Password and has no automated test for live SMTP.

---

## Screenshots & Demonstration

- **Portal Authentication:** [portal-auth.png](docs/screenshots/portal-auth.png)
- **Applicant Dashboard:** [applicant-dashboard.png](docs/screenshots/applicant-dashboard.png)
- **Recruiter Dashboard (Dark Mode):** [recruiter-dashboard-dark.png](docs/screenshots/recruiter-dashboard-dark.png)
- **Public Repository:** https://github.com/RoshiniKrishnasri/CareerTrack-MERN
- **Deployment/Demo:** https://careertrack-production-e86e5a66.up.railway.app

---

## AI-Assisted Development Using Code0

### About Code0 in VS Code

Code0 (CodeZero, by Frigga Labs) is a VS Code extension that works on the repository
from a side panel. I signed in with a Frigga account and connected an OpenRouter
account for the model (Auto, free tier). For code changes, Code0 first writes a plan
listing the files it will touch and the only commands it may run, and nothing changes
until I approve. Approved plans become tasks, which I ran on a new branch so `main`
stayed untouched until I reviewed the diff.

### Code0 Activities

1. **Password-reset flow review.** Code0 reviewed `forgotPassword` and
   `resetPassword` and confirmed hashed tokens, a 15-minute expiry, generic responses,
   and bcrypt hashing through `save()`. I verified this by reading the code, searching
   git history for secrets, and
   **[PENDING]** live email, reset-link login, and stored-hash results have not been
   independently recorded here.

2. **Technical audit.** A 20-task audit plan completed 7 tasks before OpenRouter's
   free daily limit stopped it, and its command guard blocked one undeclared command.
   Its branch had written my real Gmail address and a secret into the public
   `.env.example`. I did not merge or push it, deleted the branch, and confirmed
   `main` and GitHub held only placeholders.

3. **Auth controller explanation.** A read-only explanation of `authController.js`.
   Code0 flagged missing rate limiting, which I confirmed. It also created an extra
   file despite the read-only instruction, which I deleted. I checked
   **[PENDING]** the exact verification list from the original session.

4. **Rate limiting (attempted).** Completed 3 of 5 tasks before the OpenRouter limit
   stopped it. I reverted the partial change rather than ship untested code. The
   functionality was later completed and verified in the current repository.

Full details are in [CODE0_LOG.md](CODE0_LOG.md).

### Other AI Tools

GitHub Copilot and a general-purpose AI assistant were also used. The initial code
and parts of the portal and authentication work were AI-assisted, so this repository
is not entirely handwritten. I reviewed the code and can explain it.

---

## Future Enhancements

- Add a shared Redis-backed rate-limiter store for multi-instance deployments.
- Add email verification for newly registered accounts.
- Add automated live SMTP and live MongoDB integration tests.
- Add a deployment-ready configuration and deployment URL when one is available.
- Add role-specific automated browser tests for applicant and recruiter workflows.

---

## Assessment Submission Checklist

- [x] MERN stack architecture is present.
- [x] Applicant and recruiter registration/login are implemented.
- [x] JWT authentication and role-based backend authorization are implemented.
- [x] Recruiter job creation/edit/delete and applicant status updates are implemented.
- [x] Applicant browsing, applying, duplicate prevention, and status tracking are implemented.
- [x] MongoDB models and relationships are implemented.
- [x] Password reset tokens are hashed and expire after 15 minutes.
- [x] Login and forgot-password rate limiting is implemented.
- [x] Automated server and frontend test suites are available.
- [ ] Live SMTP delivery requires manual Gmail App Password configuration.
- [x] Live MongoDB connection and deployed health check are verified.
- [x] Live MongoDB registration/login persistence was verified.
- [x] Deployment/demo URL is available.
- [x] Four genuine Code0 activities are documented with pending manual details clearly marked.
