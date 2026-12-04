# ClubKit — Campus Equipment & Society Gear Registry

ClubKit is a full-stack MERN (MongoDB, Express.js, React, Node.js) web application designed to streamline how college clubs, societies, and students manage, discover, and borrow shared campus equipment with JWT authentication and Role-Based Access Control (RBAC).

## Table of Contents
- [A. Problem Statement](#a-problem-statement)
- [B. Solution & Technology Stack](#b-solution--technology-stack)
- [C. How to Run the Application](#c-how-to-run-the-application)
- [D. Actors / User Roles](#d-actors--user-roles)
- [E. Actor-Wise API Documentation](#e-actor-wise-api-documentation)
- [Project Folder Structure](#project-folder-structure)

---

## A. Problem Statement

### The Problem
In most colleges and universities, student clubs and societies (e.g., Photography Club, Robotics Society, Music & Cultural Club, Sports Committee) own valuable shared equipment such as cameras, tripods, Arduino kits, microphones, speakers, and sports gear. Currently, this equipment is tracked using scattered spreadsheets, WhatsApp messages, or physical logbooks, leading to:
- **Lack of visibility**: Students do not know what equipment is available, which club owns it, or whether it is currently booked.
- **Double bookings & scheduling conflicts**: Manual tracking frequently causes overlapping reservations.
- **Poor accountability**: Lost, damaged, or overdue items are hard to trace back to specific borrowers.
- **No maintenance tracking**: Broken or under-repair gear is not systematically flagged, leading to last-minute surprises before events.

### Target Users & Real-World Use Case
- **Students**: Browse available campus gear, check real-time availability, and submit borrowing requests for events, hackathons, or projects.
- **Club Managers**: Maintain their club's equipment inventory, approve/reject booking requests, log checkouts/returns, and track maintenance issues.
- **Super Admins (Campus Administrators)**: Oversee all registered clubs, approve new club registrations, manage user roles/accounts, and monitor campus-wide utilization analytics.

### Why This Application Is Needed
ClubKit centralizes all campus club inventories into a single, role-based digital registry with automated booking workflows, real-time notifications, maintenance logging, and utilization analytics—eliminating manual paperwork and improving equipment accountability.

---

## B. Solution & Technology Stack

### Proposed Solution
ClubKit provides a unified web portal with:
- **Public & Authenticated Catalog**: Searchable, filterable equipment registry across all approved campus clubs.
- **Role-Based Dashboards**: Dedicated views and permissions for Students, Club Managers, and Super Admins.
- **End-to-End Booking Lifecycle**: `Pending` → `Approved` / `Rejected` → `Checked Out` → `Returned` (or `Cancelled`).
- **Maintenance & Condition Tracking**: Log equipment repairs, track maintenance status, and automatically reflect availability.
- **In-App Notifications & Activity Logs**: Real-time status updates for borrowers and managers, plus audit trails for admins.
- **Analytics**: Public, student, club-level, and campus-wide utilization metrics.

### Technology Stack

| Layer | Technologies Used | Purpose |
|---|---|---|
| **Frontend** | React 18, Vite, React Router DOM v6, Tailwind CSS, Axios, Lucide React | Responsive SPA UI, client-side routing, utility-first styling, API communication, and icons |
| **Backend** | Node.js, Express.js | RESTful API server, routing, middleware, and business logic |
| **Database** | MongoDB, Mongoose ODM | Document storage for users, clubs, equipment, bookings, maintenance, notifications, and logs |
| **Authentication & Security** | JSON Web Tokens (JWT), `bcryptjs`, `cookie-parser`, `express-rate-limit`, `express-validator`, CORS | Secure password hashing, stateless/cookie-based JWT auth, rate limiting, and input validation |
| **File Uploads** | `multer` | Handling club logos and equipment image uploads |

---

## C. How to Run the Application

### 1. Prerequisites & Software Requirements
- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **MongoDB** (Local MongoDB instance or a MongoDB Atlas connection URI)
- **Git**

### 2. Clone the Repository
```bash
git clone <your-github-repository-url>
cd clubkit
```

### 3. Install Dependencies
Install dependencies for both the root/server and the client:
```bash
npm run install:all
```
*(Or manually run `npm install` in the root, `server/`, and `client/` directories.)*

### 4. Environment Variable Configuration
Create a `.env` file inside the `server/` directory (`server/.env`) with the following variables:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/clubkit
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

### 5. Database Setup & Seeding
Ensure your MongoDB service is running, then seed the database with sample clubs, users, and equipment:
```bash
npm run seed
```

### 6. Run the Application Locally

**Run Backend (Development Mode):**
```bash
npm --prefix server run dev
```

**Run Frontend (Development Mode):**
```bash
npm --prefix client run dev
```

**Or Build & Run Production Bundle Locally:**
```bash
npm run deploy:local
```

### 7. Application Access URLs
- **Frontend (Vite Dev Server):** `http://localhost:5173`
- **Backend API Server:** `http://localhost:5000`
- **Health Check Endpoint:** `http://localhost:5000/api/health`

---

## D. Actors / User Roles

ClubKit implements Role-Based Access Control (RBAC) with three distinct actors:

1. **Student (`student`)**
   - **Responsibilities & Permissions:**
     - Register and log in to the platform.
     - View and update their own profile.
     - Browse approved clubs and available equipment.
     - Create booking requests for equipment and cancel their own pending bookings.
     - View their personal booking history, notifications, and student analytics.

2. **Club Manager (`club_manager`)**
   - **Responsibilities & Permissions:**
     - All Student permissions, plus:
     - Register/manage their own club profile and logo.
     - Add, update, and deactivate equipment belonging to their club.
     - View incoming booking requests for their club's gear.
     - Approve, reject, check out, and mark bookings as returned.
     - Create and update maintenance records for club equipment.
     - View club-specific utilization analytics.

3. **Super Admin (`super_admin`)**
   - **Responsibilities & Permissions:**
     - Full system oversight across all clubs, users, and bookings.
     - View, create, update, activate/deactivate users, and change user roles.
     - View all clubs (including pending), approve new clubs, and toggle club status.
     - View all bookings across the campus.
     - Access campus-wide analytics, system activity logs, and global platform settings.

---

## E. Actor-Wise API Documentation

Base URL: `http://localhost:5000/api`  
Authentication: Protected routes require a valid JWT token (via `Authorization: Bearer <token>` header or HTTP-only cookie).

---

### 1. Public / Shared Endpoints (No Auth or Any Authenticated User)

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `GET` | `/api/health` | Check API health status | No |
| `POST` | `/api/auth/register` | Register a new user account | No |
| `POST` | `/api/auth/login` | Authenticate user and receive JWT | No |
| `POST` | `/api/auth/logout` | Log out current user | No |
| `GET` | `/api/auth/me` | Get currently logged-in user details | Yes (Any) |
| `GET` | `/api/clubs` | List all approved/active clubs | No |
| `GET` | `/api/clubs/:id` | Get details of a specific club | No |
| `GET` | `/api/equipment` | Browse/search all available equipment | No |
| `GET` | `/api/equipment/:id` | Get details of a specific equipment item | No |
| `GET` | `/api/analytics/public` | Get public platform summary statistics | No |

#### Example Request: Register User
`POST /api/auth/register`
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@college.edu",
  "password": "Password123!",
  "college": "ABC Institute of Technology",
  "role": "student"
}
```

#### Example Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "6601a2b3c4d5e6f7a8b9c0d1",
    "name": "Aarav Sharma",
    "email": "aarav@college.edu",
    "role": "student"
  }
}
```

---

### 2. Actor: Student (`student`)

*(Note: Club Managers and Super Admins also have access to these personal endpoints.)*

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `GET` | `/api/users/profile` | View own user profile | Yes |
| `PUT` / `PATCH` | `/api/users/profile` | Update own user profile | Yes |
| `POST` | `/api/bookings` | Create a new equipment booking request | Yes |
| `GET` | `/api/bookings/my` | View personal booking requests | Yes |
| `GET` | `/api/bookings/:id` | View details of a specific booking | Yes |
| `PATCH` | `/api/bookings/:id/cancel` | Cancel own pending booking | Yes |
| `GET` | `/api/notifications` | View personal notifications | Yes |
| `PATCH` | `/api/notifications/:id/read` | Mark a notification as read | Yes |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications as read | Yes |
| `GET` | `/api/analytics/student` | View personal borrowing statistics | Yes |

#### Example Request: Create Booking
`POST /api/bookings`
```json
{
  "equipmentId": "6602b1c2d3e4f5a6b7c8d9e0",
  "quantity": 1,
  "startDate": "2026-04-10T09:00:00.000Z",
  "endDate": "2026-04-12T18:00:00.000Z",
  "purpose": "Annual Tech Fest Photography Coverage"
}
```

#### Example Response:
```json
{
  "success": true,
  "message": "Booking request submitted successfully",
  "data": {
    "_id": "6603c1d2e3f4a5b6c7d8e9f1",
    "status": "pending",
    "quantity": 1,
    "purpose": "Annual Tech Fest Photography Coverage"
  }
}
```

---

### 3. Actor: Club Manager (`club_manager`)

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `POST` | `/api/clubs` | Create/register a club (with optional `logo` file) | Yes |
| `GET` | `/api/clubs/my` | Get the manager's own club details | Yes (`club_manager`, `super_admin`) |
| `PUT` / `PATCH` | `/api/clubs/:id` | Update club details/logo | Yes |
| `POST` | `/api/equipment` | Add new equipment (up to 5 `images`) | Yes (`club_manager`, `super_admin`) |
| `GET` | `/api/equipment/my` | List equipment owned by manager's club | Yes (`club_manager`, `super_admin`) |
| `PUT` / `PATCH` | `/api/equipment/:id` | Update equipment details/images | Yes (`club_manager`, `super_admin`) |
| `PATCH` | `/api/equipment/:id/deactivate` | Deactivate an equipment item | Yes (`club_manager`, `super_admin`) |
| `DELETE` | `/api/equipment/:id` | Delete/deactivate an equipment item | Yes (`club_manager`, `super_admin`) |
| `GET` | `/api/bookings/received` | View booking requests for club's gear | Yes (`club_manager`, `super_admin`) |
| `PATCH` | `/api/bookings/:id/approve` | Approve a pending booking request | Yes (`club_manager`, `super_admin`) |
| `PATCH` | `/api/bookings/:id/reject` | Reject a pending booking request | Yes (`club_manager`, `super_admin`) |
| `PATCH` | `/api/bookings/:id/checkout` | Mark approved booking as checked out | Yes (`club_manager`, `super_admin`) |
| `PATCH` | `/api/bookings/:id/return` | Mark checked-out booking as returned | Yes (`club_manager`, `super_admin`) |
| `POST` | `/api/maintenance` | Log a new maintenance record | Yes (`club_manager`, `super_admin`) |
| `GET` | `/api/maintenance` | List maintenance records | Yes (`club_manager`, `super_admin`) |
| `PATCH` | `/api/maintenance/:id` | Update maintenance status/notes | Yes (`club_manager`, `super_admin`) |
| `GET` | `/api/analytics/club` | View club-level equipment analytics | Yes (`club_manager`, `super_admin`) |

#### Example Request: Approve Booking
`PATCH /api/bookings/6603c1d2e3f4a5b6c7d8e9f1/approve`
```json
{
  "notes": "Approved. Please collect from Room 204 before 5 PM."
}
```

#### Example Response:
```json
{
  "success": true,
  "message": "Booking approved",
  "data": {
    "_id": "6603c1d2e3f4a5b6c7d8e9f1",
    "status": "approved"
  }
}
```

---

### 4. Actor: Super Admin (`super_admin`)

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `GET` | `/api/users` | List all registered users | Yes (`super_admin`) |
| `POST` | `/api/users` | Create a new user | Yes (`super_admin`) |
| `PATCH` | `/api/users/:id` | Update user details | Yes (`super_admin`) |
| `PATCH` | `/api/users/:id/status` | Activate or deactivate a user | Yes (`super_admin`) |
| `PATCH` | `/api/users/:id/role` | Change a user's role | Yes (`super_admin`) |
| `GET` | `/api/clubs/admin` | List all clubs (including pending/inactive) | Yes (`super_admin`) |
| `PATCH` | `/api/clubs/:id/approve` | Approve a pending club registration | Yes (`super_admin`) |
| `PATCH` | `/api/clubs/:id/status` | Activate or deactivate a club | Yes (`super_admin`) |
| `GET` | `/api/bookings/all` | View all bookings across the platform | Yes (`super_admin`) |
| `GET` | `/api/analytics/admin` | View campus-wide admin analytics | Yes (`super_admin`) |
| `GET` | `/api/analytics/activity` | View system activity/audit logs | Yes (`super_admin`) |
| `GET` | `/api/analytics/settings` | Get global platform settings | Yes (`super_admin`) |
| `PUT` | `/api/analytics/settings` | Update global platform settings | Yes (`super_admin`) |

#### Example Request: Change User Role
`PATCH /api/users/6601a2b3c4d5e6f7a8b9c0d1/role`
```json
{
  "role": "club_manager"
}
```

#### Example Response:
```json
{
  "success": true,
  "message": "User role updated successfully",
  "data": {
    "_id": "6601a2b3c4d5e6f7a8b9c0d1",
    "role": "club_manager"
  }
}
```

---

## Project Folder Structure

```text
clubkit/
├── package.json                 # Root scripts (install:all, build, start, seed, deploy:local)
├── README.md                    # Complete project documentation (Sections A–E & structure)
├── vercel.json                  # Vercel deployment configuration
├── render.yaml                  # Render deployment configuration
├── api/                         # Serverless API entry point (for Vercel)
├── server/                      # Express.js Backend
│   ├── .env.example             # Environment variable template
│   ├── package.json
│   ├── server.js                # Entry point: DB connection, middleware, routes, static serving
│   ├── config/                  # Database connection setup
│   ├── controllers/             # Route handlers (auth, users, clubs, equipment, bookings, maintenance, analytics, notifications)
│   ├── data/                    # Static/initial data helpers
│   ├── middleware/              # JWT protect, RBAC allow(), and centralized errorHandler
│   ├── models/                  # Mongoose schemas (User, Club, Equipment, Booking, Maintenance, Notification, ActivityLog, Settings)
│   ├── routes/                  # Express API route definitions
│   ├── seed/                    # Database seeding script (seed.js)
│   ├── uploads/                 # Uploaded club logos & equipment images
│   └── utils/                   # Utility helpers
└── client/                      # React + Vite Frontend
    ├── index.html
    ├── package.json
    ├── vite.config.js           # Vite + Tailwind CSS configuration
    └── src/
        ├── App.jsx              # Router & role-protected routes
        ├── main.jsx
        ├── index.css
        ├── components/          # Reusable UI components
        ├── context/             # Global Auth/App context
        ├── dashboards/          # Role-specific dashboards (Student, Club Manager, Super Admin)
        ├── layouts/             # Page layout wrappers
        ├── pages/               # Application pages (Catalog, Bookings, Clubs, Login, Register, etc.)
        └── services/            # Axios API client & service functions
```
