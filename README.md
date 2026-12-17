# CareerTrack

CareerTrack helps users organize and track job applications. Users can record application details, follow progress by status, and review their job search from a dashboard.

## Features

- Register and sign in with email and password.
- Create, view, edit, and delete job application records.
- Track company, role, location, application date, deadline, status, and notes.
- View dashboard totals and recent applications.
- Search by company or role and filter by application status.
- Keep application data scoped to the authenticated user.

Supported statuses: `Applied`, `Interview`, `Selected`, `Rejected`, and `Offer`.

## Technology Stack

- **Frontend:** React 19, Vite 6, JavaScript, CSS
- **Backend:** Node.js, Express 5, Mongoose 9
- **Database:** MongoDB
- **Authentication:** bcryptjs password hashing and JSON Web Tokens (JWT)
- **Middleware:** Helmet, CORS, express-rate-limit
- **Frontend tests:** Node.js built-in test runner (`node:test`)

## Project Structure

```text
CareerTrack/
├── .gitignore
├── README.md
├── screenshots/
│   ├── dashboard.png
│   ├── application.png
│   ├── add-application.png
│   └── sign-in page.png
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── auth/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── authService.js
│   │   │   ├── authService.test.js
│   │   │   ├── context.js
│   │   │   └── useAuth.js
│   │   ├── components/
│   │   │   ├── ApplicationList.jsx
│   │   │   └── AuthForm.jsx
│   │   ├── lib/
│   │   │   ├── api.js
│   │   │   ├── api.test.js
│   │   │   ├── dashboardStats.js
│   │   │   └── dashboardStats.test.js
│   │   ├── pages/
│   │   │   ├── ApplicationDetailPage.jsx
│   │   │   ├── ApplicationFormPage.jsx
│   │   │   ├── ApplicationsPage.jsx
│   │   │   └── DashboardPage.jsx
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
└── server/
    ├── config/
    │   └── db.js
    ├── middleware/
    │   └── authMiddleware.js
    ├── models/
    │   ├── Application.js
    │   └── User.js
    ├── routes/
    │   ├── applicationRoutes.js
    │   └── authRoutes.js
    ├── package.json
    ├── package-lock.json
    └── server.js
```

## Architecture and Frontend-Backend Integration

The React/Vite client runs at `http://localhost:5173` and sends JSON requests to the Express API. The client defaults to `http://localhost:5000/api`; `VITE_API_BASE_URL` can override that value.

Registration creates the user, after which the client signs in to obtain a JWT. The client stores the token in browser `sessionStorage` and sends it as `Authorization: Bearer <token>` with protected requests.

On refresh, the client validates the saved session with a protected application-list request. Sign-out clears the local session; there is no separate backend logout endpoint.

Express connects to MongoDB before listening. The `User` model stores account details and a password hash. The `Application` model associates each application with its owner. Protected application queries are scoped to the authenticated user.

The dashboard combines the statistics and application-list endpoints. The API statistics response does not include Offer totals, so the client derives that count from the application list.

There is no single-application GET endpoint; detail and edit views locate the record in the authenticated user's list.

## Requirements

- Node.js **20.19+ or 22+**
- npm
- A MongoDB database reachable from the machine running the backend

## Windows Setup

Create `server\.env` with the variable names below and your own private values. Do not commit this file. `JWT_SECRET` must be at least 32 characters.

```dotenv
MONGODB_URI=<your MongoDB connection string>
JWT_SECRET=<your private secret of at least 32 characters>
PORT=5000
```

The backend loads `.env` from its current working directory. Allow the development machine's IP in MongoDB Atlas Network Access if using Atlas.

### Start the Backend

Open PowerShell in the CareerTrack project root—the directory containing `client` and `server`—then run:

```powershell
Set-Location -LiteralPath .\server
npm install
node .\server.js
```

The server package currently has no start script; `node .\server.js` runs the existing entry point.

### Start the Frontend

Open a second PowerShell window in the CareerTrack project root and run:

```powershell
Set-Location -LiteralPath .\client
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

### Optional Frontend Environment Variable

The client defaults to `http://localhost:5000/api`. To set another API base URL, define:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

The backend CORS allowlist currently permits `http://localhost:5173`; other frontend origins require a backend configuration change.

## API Endpoints

All `/api/applications` endpoints require a valid Bearer JWT.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Backend health response. |
| `POST` | `/api/auth/register` | Register with `name`, `email`, and `password`. Returns a user profile, not a token. |
| `POST` | `/api/auth/login` | Sign in with `email` and `password`; returns a JWT and user profile. |
| `GET` | `/api/applications` | List the authenticated user's applications. Optional `search` searches company/role; optional `status` filters by status. |
| `GET` | `/api/applications/stats` | Return totals for total applications, Applied, Interview, Selected, and Rejected. |
| `POST` | `/api/applications` | Create an application. Requires `company` and `role`; accepts location, dates, status, and notes. |
| `PUT` | `/api/applications/:id` | Update an application belonging to the authenticated user. |
| `DELETE` | `/api/applications/:id` | Delete an application belonging to the authenticated user. |

The JWT expires after one day. The API does not currently provide `/me`, server-side logout, or a single-application GET endpoint.

## Testing and Verification

- **Frontend tests:** `npm test` — 7 passed, 0 failed.
- **Frontend lint:** `npm run lint` — passed with no warnings.
- **Production build:** `npm run build` — passed.
- **Backend health check:** `GET /` returned `CareerTrack Backend is running!`.
- **Frontend availability:** Vite frontend returned HTTP 200.
- Manual integration testing included registration, login, application creation, editing, deletion, searching, status filtering, dashboard checks, and user-specific data isolation.

The server package's current `test` script is a placeholder and does not run a backend test suite.

## Screenshots

### Sign-in Page

![CareerTrack Sign-in Page](<screenshots/sign-in page.png>)

### Dashboard

![CareerTrack Dashboard](screenshots/dashboard.png)

### Applications

![CareerTrack Application List](screenshots/application.png)

### Add Application

![CareerTrack Add Application](screenshots/add-application.png)

## CodeZero / AI Assistance

AI assistance was used during development through CodeZero. The following examples describe the tasks, implementation assistance, and independent verification performed by the project owner.

### 1. Project Inspection and Planning

- **Task:** Inspect the existing CareerTrack frontend and backend, identify incomplete functionality, and prepare an implementation plan.
- **AI assistance:** CodeZero inspected the project structure, reviewed backend API contracts, and proposed a frontend completion and integration plan.
- **Independent verification:** The project owner reviewed the plan, checked the existing backend requirements, and approved the implementation scope.
- **Outcome:** A structured implementation plan that preserved the existing backend.

### 2. Authentication and API Integration

- **Task:** Complete the React authentication flow and connect the frontend to the existing backend API.
- **AI assistance:** CodeZero helped implement authentication context, registration and login flow, API request handling, and session management.
- **Independent verification:** The project owner manually tested registration, login, session persistence, and sign-out.
- **Outcome:** The React frontend successfully integrated with the existing authentication endpoints.

### 3. Dashboard and Application Management

- **Task:** Implement the dashboard and job application management workflows.
- **AI assistance:** CodeZero helped build dashboard summaries, application listing, application forms, detail views, editing, deletion, searching, and status filtering.
- **Independent verification:** The project owner manually tested creating, viewing, editing, deleting, searching, and filtering application records.
- **Outcome:** The frontend supports the main job application tracking workflows.

### 4. Frontend Testing

- **Task:** Add automated tests for important frontend functionality.
- **AI assistance:** CodeZero helped create tests for API requests, authentication services, and dashboard statistics.
- **Independent verification:** The project owner ran the test suite, lint checks, and production build.
- **Outcome:** All 7 frontend tests passed, lint completed without warnings, and the production build succeeded.

### 5. Project Documentation

- **Task:** Prepare technical documentation for the project.
- **AI assistance:** CodeZero helped draft the README, including project structure, architecture, setup instructions, API endpoints, testing information, and AI assistance disclosure.
- **Independent verification:** The project owner reviewed the documentation and checked the environment variable names, commands, project structure, and screenshot files.
- **Outcome:** A README documenting the project setup, architecture, features, verification, and AI-assisted development.

**Backend clarification:** The existing backend was inspected during development but was not developed or modified by CodeZero.