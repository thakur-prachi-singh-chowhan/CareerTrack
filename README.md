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

## Technology stack

- **Frontend:** React 19, Vite 6, JavaScript, CSS
- **Backend:** Node.js, Express 5, Mongoose 9
- **Database:** MongoDB
- **Authentication:** bcryptjs password hashing and JSON Web Tokens
- **Middleware:** Helmet, CORS, express-rate-limit
- **Frontend tests:** Node.js built-in test runner (`node:test`)

## Project structure

```text
CareerTrack/
├── .gitignore
├── README.md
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

## Architecture and frontend-backend integration

The React/Vite client runs at `http://localhost:5173` and sends JSON requests to the Express API. The client defaults to `http://localhost:5000/api`; `VITE_API_BASE_URL` can override that value.

Registration creates the user, after which the client signs in to obtain a JWT. The client stores the token in browser `sessionStorage` and sends it as `Authorization: Bearer <token>` with protected requests. On refresh, it validates the saved session with a protected application-list request. Sign-out clears the local session; there is no separate backend logout endpoint.

Express connects to MongoDB before listening. The `User` model stores account details and a password hash. The `Application` model associates each application with its owner. Protected application queries are scoped to the authenticated user.

The dashboard combines the statistics and application-list endpoints. The API statistics response does not include Offer totals, so the client derives that count from the application list. There is no single-application GET endpoint; detail and edit views locate the record in the authenticated user's list.

## Requirements

- Node.js **20.19+ or 22+**. Mongoose and the MongoDB driver require Node 20.19 or later; Vite 6 supports Node 18, 20, or 22 and later.
- npm
- A MongoDB database reachable from the machine running the backend

## Windows setup

Create `server\.env` with the variable names below and your own private values. Do not commit this file. `JWT_SECRET` must be at least 32 characters.

```dotenv
MONGODB_URI=<your MongoDB connection string>
JWT_SECRET=<your private secret of at least 32 characters>
PORT=5000
```

The backend loads `.env` from its current working directory. Allow the development machine's IP in MongoDB Atlas Network Access if using Atlas.

### Start the backend

Open PowerShell in the CareerTrack project root—the directory containing `client` and `server`—then run:

```powershell
Set-Location -LiteralPath .\server
npm install
node .\server.js
```

The server package currently has no start script; `node .\server.js` runs the existing entry point.

### Start the frontend

Open a second PowerShell window in the CareerTrack project root and run:

```powershell
Set-Location -LiteralPath .\client
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

### Optional frontend environment variable

The client defaults to `http://localhost:5000/api`. To set another API base URL, define this variable in the Vite environment:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

The backend CORS allowlist currently permits `http://localhost:5173`; other frontend origins require a backend configuration change.

## API endpoints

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

## Testing and verification

- Frontend tests: `npm test` — **7 passed, 0 failed**.
- Frontend lint: `npm run lint` — **passed with no warnings**.
- Production build: `npm run build` — **passed**.
- Live checks observed in this session: MongoDB connected, `GET /` returned `CareerTrack Backend is running!`, and the Vite frontend returned HTTP 200.
- The project owner reports that manual integration testing is complete. Detailed results for individual authentication, CRUD, and cross-user scenarios were not recorded in this session.
- The server package's current `test` script is a placeholder and does not run a backend test suite.

## Screenshots

- **Dashboard:** _Screenshot placeholder — add a dashboard capture here._
- **Applications and filters:** _Screenshot placeholder — add an application-list capture here._
- **Sign-in and registration:** _Screenshot placeholder — add an authentication capture here._

## CodeZero / AI assistance

CodeZero AI assisted with inspecting and documenting the project and implementing the React client, API integration, authentication flow, dashboard, application management UI, styling, and frontend tests. The existing backend was inspected but not modified. Review AI-assisted changes and verify behavior in the target environment before release.
