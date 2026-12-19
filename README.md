# CareerTrack – Job Application Management System

CareerTrack is a full-stack MERN (**MongoDB Atlas, Express.js, React.js, Node.js**) web application built to help job seekers and students organize applications, track hiring stages, manage upcoming interviews, and monitor real-time job search analytics in one unified workspace.

## Problem Statement

Managing dozens of job and internship applications across spreadsheets and browser bookmarks makes it easy to miss interview dates, forget job links, or lose visibility into pipeline conversion rates. CareerTrack solves this by providing a structured, database-backed tracking platform with full CRUD operations, live search/filtering, chronological interview scheduling, and aggregated status metrics.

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

---

## Technologies Used

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Lucide React
- **Backend:** Node.js, Express.js v5, Mongoose v9, bcryptjs, JSON Web Tokens, Nodemailer, dotenv, cors
- **Database:** MongoDB Atlas
- **Developer Tooling & Testing:** Node.js built-in test runner (`node --test`), `oxlint`, `nodemon`, `concurrently`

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
│   │   ├── pages/                   # Existing tracker pages plus portal auth, password recovery, applicant, and recruiter dashboards
│   │   ├── services/                # Axios instance (api.js) & jobService.js
│   │   └── utils/                   # Date/currency formatters & form validation
│   ├── tests/
│   │   └── frontend.test.js         # Validation, API error formatting & date logic unit tests
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js               # Vite + Tailwind v4 + /api proxy to localhost:5000
├── server/                          # Node.js + Express + Mongoose backend
│   ├── config/
│   │   └── db.js                    # MONGO_URI validation, Mongoose Atlas connection & ping check
│   ├── controllers/
│   │   ├── healthController.js      # GET /api/health status handler
│   │   ├── authController.js        # Registration, login, forgot/reset password
│   │   └── jobController.js         # CRUD handlers, search/filter/sort & aggregation stats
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
│   │   └── jobRoutes.js
│   ├── tests/
│   │   └── applications.test.js     # Automated Express API, CORS, ObjectId & error-handling tests
│   ├── .env.example
│   ├── app.js                       # Express app configuration & middleware pipeline
│   ├── package.json
│   └── server.js                    # Entry point, Atlas startup verification & graceful shutdown
├── .gitignore
├── package.json                     # Root workspace scripts
└── README.md
```

### API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check Express server and live MongoDB Atlas connection state |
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
- A MongoDB Atlas cluster connection string (`MONGO_URI`)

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

2. Update `server/.env` with your real MongoDB Atlas credentials (never commit `.env` files to Git):

   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>.mongodb.net/careertrack?retryWrites=true&w=majority
   CLIENT_ORIGIN=http://localhost:5173
   ```

3. Ensure your current IP address is whitelisted in **MongoDB Atlas → Network Access**.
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
```

For Gmail or another provider, use an app-specific SMTP password and enable the provider's SMTP access. `SMTP_SECURE=true` is normally used with port 465; port 587 usually uses `SMTP_SECURE=false`. Password reset links expire after `PASSWORD_RESET_TTL_MINUTES` and can only be used once.

The server intentionally does not log reset tokens or passwords. Password recovery responses are generic so registered and unregistered email addresses cannot be distinguished.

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
2. **External MongoDB Atlas Configuration Required:** The backend validates `MONGO_URI` on startup and intentionally aborts with an actionable error if `server/.env` contains placeholder tokens or cannot reach MongoDB Atlas.
3. **Automated Test Harness Persistence:** The automated backend suite (`server/tests/applications.test.js`) exercises the real Express app, CORS/JSON middleware, ObjectId checks, and Mongoose `Application` schema validation against an in-memory test map so it can run deterministically offline without modifying production Atlas data. End-to-end live Atlas persistence requires running `npm run dev:server` with a configured `server/.env`.
4. **Browser E2E Not Automated:** Frontend form validation, Axios error extraction, and chronological interview date utilities are covered by automated unit tests and `oxlint`/`vite build`; live browser click-through verification should be performed locally with Chrome and a connected MongoDB Atlas database.

---

## Screenshots & Demonstration

- **Portal Authentication:** [portal-auth.png](docs/screenshots/portal-auth.png)
- **Applicant Dashboard:** [applicant-dashboard.png](docs/screenshots/applicant-dashboard.png)
- **Recruiter Dashboard (Dark Mode):** [recruiter-dashboard-dark.png](docs/screenshots/recruiter-dashboard-dark.png)
- **Local Demo:** http://localhost:5173/portal
- **Public Repository:** https://github.com/RoshiniKrishnasri/CareerTrack-MERN

---

## AI Development Experience (Code0 VS Code Extension)

The required `frigga.code0` extension is installed. Code0 activity is documented
honestly in [CODE0_LOG.md](CODE0_LOG.md); that file is a draft until the actual
Code0 sessions are completed.

GitHub Copilot was also used to help implement and verify the application.
The initial project code and the later portal/authentication work were AI-assisted,
so the repository should not be described as entirely handwritten.

1. **Authentication and Role Architecture**
   - **Task:** Review the existing JWT authentication flow, applicant/recruiter roles, password hashing, and authorization middleware.
   - **Independent verification:** Ran role-specific registration/login API checks, cross-role route checks, disabled/unverified account checks, and the automated authentication suite.
   - **Outcome:** Applicant and recruiter access is enforced by both frontend routes and backend role middleware.

2. **Password Recovery Security**
   - **Task:** Inspect forgot-password and reset-password behavior for token expiry, one-time use, generic responses, and session invalidation.
   - **Independent verification:** Ran automated expired-token, reused-token, wrong-password, unregistered-email, and old-session tests.
   - **Outcome:** Reset tokens are hashed, expire after the configured TTL, become unusable after reset, and password changes invalidate prior JWT sessions.

3. **Recruiter and Applicant Portal Workflows**
   - **Task:** Review job create/edit/delete, deadline handling, applicant apply, status updates, and assessment/interview timing.
   - **Independent verification:** Added the dedicated `server/tests/portal.test.js` workflow suite and validated live MongoDB-backed browser flows.
   - **Outcome:** Recruiters can manage owned jobs and applicants; applicants can apply, track status, and see scheduled timings.

4. **React Sidebar, Analytics, and Theme**
   - **Task:** Review recruiter sidebar routing, analytics calculations, dark/light theme persistence, and responsive behavior.
   - **Independent verification:** Ran frontend tests, `oxlint`, production build, and browser navigation/theme checks.
   - **Outcome:** Recruiter pages use dedicated routes, analytics reflect live portal data, and theme preference persists across refreshes.

5. **Documentation and Submission Preparation**
   - **Task:** Review README setup, environment variables, test commands, screenshots, and repository publication requirements.
   - **Independent verification:** Confirmed the live health endpoint, test/build results, screenshot files, and public repository URL.
   - **Outcome:** The README now contains setup instructions, real screenshots, test coverage, and repository/demo links.
