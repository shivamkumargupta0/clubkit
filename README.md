# ClubKit — Campus Equipment Sharing Platform
> **Tagline:** Share More. Spend Less. Create Better Events.

ClubKit is a campus-focused equipment-sharing and asset-management platform connecting student societies, college clubs, and event organizers. Instead of each society wasting thousands purchasing or renting redundant equipment (PA systems, DSLR cameras, stage spotlights, projectors), ClubKit enables verified student organizations to discover, reserve, borrow, and return campus resources through an auditable, transparent workflow.

---

## 🎯 Startup Overview & Core Objectives

- **The Problem:** College societies manage equipment informally across WhatsApp groups, leading to untracked gear, duplicate university spending, scheduling conflicts, damage disputes, and missing items.
- **The Solution:** A centralized university resource-sharing ecosystem with automated reservation approval, real-time availability checking, digital checkout/return receipts, condition logging, and institutional asset oversight.
- **Target Audience:** College club leaders, cultural coordinators, tech fest organizers, student council, and university student affairs administrations.

---

## 🛠️ Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM v6, Lucide React icons, Axios
- **Backend:** Node.js, Express.js, REST API architecture, Cookie-Parser, Multer, Express-Rate-Limit
- **Database:** MongoDB, Mongoose ORM
- **Authentication:** JWT (JSON Web Tokens), bcryptjs password hashing, Role-Based Access Control (RBAC)

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** running locally on port `27017`

### 2. Backend & Seed Setup
```bash
npm run install:all
npm run seed
```

### 3. Production Build & Start (Single Server on Port 5000)
```bash
npm run build
npm start
```

Visit **`http://localhost:5000`** in your browser. Express serves both the `/api` backend and the compiled React application from `client/dist`.

### 4. Cloud Deployment Ready
- **Render:** Connect the repository and deploy directly via [render.yaml](render.yaml) (set `MONGO_URI` to your MongoDB Atlas connection string).
- **Vercel (Frontend) + Express API:** Configured via [vercel.json](vercel.json).

---

## 🔐 Demo Credentials (Seeded Data)

The database includes 9 pre-configured accounts across 3 distinct roles:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Super Administrator** | `admin@clubkit.edu` | `Admin@123` | Institutional Control Center, user management, club approval |
| **Club Manager (Dance)** | `dance.manager@clubkit.edu` | `Manager@123` | Head of **Rhythm Dance Society** |
| **Club Manager (Photo)** | `photo.manager@clubkit.edu` | `Manager@123` | Head of **Aperture Photography Club** |
| **Club Manager (Tech)** | `tech.manager@clubkit.edu` | `Manager@123` | Head of **TechFest Committee** |
| **Student 1** | `student1@clubkit.edu` | `Student@123` | Amit Kumar |
| **Student 2** | `student2@clubkit.edu` | `Student@123` | Sneha Reddy |
| **Student 3** | `student3@clubkit.edu` | `Student@123` | Rahul Verma |
| **Student 4** | `student4@clubkit.edu` | `Student@123` | Pooja Nair |
| **Student 5** | `student5@clubkit.edu` | `Student@123` | Karan Singh |

---

## 📦 Project Structure

```
clubkit/
├── client/
│   ├── src/
│   │   ├── components/       # Reusable UI (Navbar, Footer, EquipmentCard, Toast, Modal, StatusBadge)
│   │   ├── context/          # AuthContext (JWT auth state, persistent login)
│   │   ├── dashboards/       # StudentDashboard, ClubDashboard, AdminDashboard
│   │   ├── layouts/          # PublicLayout
│   │   ├── pages/            # Home, EquipmentPage, EquipmentDetail, Login, Register, NotFound
│   │   ├── services/         # Axios API client configured with proxy
│   │   ├── App.jsx           # Full React Router configuration
│   │   ├── main.jsx          # React DOM entry point
│   │   └── index.css         # Tailwind directives & Inter typography
│   ├── package.json
│   ├── tailwind.config.js    # Bespoke forest & cream design token palette
│   └── vite.config.js        # Proxy to backend on port 5000
│
├── server/
│   ├── config/               # db.js (MongoDB connection)
│   ├── controllers/          # auth, bookings, clubs, equipment, users, analytics, maintenance
│   ├── middleware/           # auth.js (JWT protect), roleCheck.js (RBAC), errorHandler.js
│   ├── models/               # User, Club, Equipment, Booking, Notification, Maintenance, ActivityLog
│   ├── routes/               # Modular Express REST endpoints
│   ├── seed/                 # seed.js (comprehensive demo dataset)
│   ├── utils/                # Token generator, activity logger, notification helper
│   ├── uploads/              # Static file storage for logos & equipment photos
│   ├── server.js             # Express application entry point
│   ├── .env                  # Environment variables
│   └── package.json
└── README.md
```

---

## 🎓 College Evaluation Demonstration Script

Follow this step-by-step walkthrough in front of your evaluators to demonstrate full-stack execution:

### Step 1: Public Experience & Value Proposition (Home & Marketplace)
1. Open **`http://localhost:5173`**.
2. Show the **Hero Section**, Value Cards ("Spend Less", "Share Resources", "Stay Organised"), and How It Works flow.
3. Click **"Explore Equipment"** (`/equipment`).
4. Demonstrate filtering by category (e.g., Audio, Lighting, Projectors), searching by keyword (e.g., "Speaker", "DSLR"), and sorting.

### Step 2: Student Booking Request Flow
1. Click **"Login"** and sign in as **`student1@clubkit.edu`** (`Student@123`).
2. The user is redirected to the **Student Dashboard** showing active requests and overview stats.
3. Navigate to an equipment listing (e.g., *JBL Xtreme Bluetooth Speaker*).
4. Fill in the Booking Request form:
   - Select event dates (Tomorrow $\rightarrow$ Day after tomorrow)
   - Event Name: *"Freshers Welcome Night"*
   - Purpose: *"Stage background audio and rehearsals"*
5. Click **"Request Equipment"**. Show the instant confirmation modal and toast notification.
6. Check **"My Requests"** in the Student Dashboard to view the live `Pending` status.

### Step 3: Club Manager Approval & Checkout Flow
1. Log out and sign in as **`dance.manager@clubkit.edu`** (`Manager@123`).
2. The app routes directly to the **Club Manager Dashboard**.
3. Point out the live stats (Total Equipment, Available, Borrowed, Pending Requests).
4. Open **"Booking Requests"** $\rightarrow$ see Amit Kumar's pending request for the JBL Speaker.
5. Click **"Approve"**. Show how the booking state immediately transitions to `Approved`.
6. Open **"Return Management"** $\rightarrow$ simulate the day of the event by clicking **"Mark as Checked Out"**.

### Step 4: Physical Return & Condition Audit
1. In the Club Manager Dashboard under **"Return Management"**, find the checked-out speaker.
2. Click **"Confirm Return"**:
   - Condition: `Good`
   - Damage Notes: *"Returned in clean original carrying case."*
3. The booking status transitions to `Returned`, and the item's available quantity is restored to the campus catalog.

### Step 5: Institutional Administration (Super Admin)
1. Log out and sign in as **`admin@clubkit.edu`** (`Admin@123`).
2. View the **Super Admin Dashboard** (`/admin`):
   - **Overview:** System-wide counts of users, approved clubs, active bookings.
   - **Users:** Toggle active status, audit student vs. manager roles.
   - **Clubs:** Review and approve registered campus clubs.
   - **All Bookings:** Complete audit log across all college clubs.

---

## 💡 Course Evaluation Q&A Cheat Sheet

1. **What exact problem are you solving?**
   > *"Student clubs face huge budget drains renting event equipment from outside vendors when another campus society already owns the exact same equipment sitting unused. Informal WhatsApp sharing causes lost gear, damaged items with no accountability, and scheduling clashes."*

2. **Who is your primary customer?**
   > *"Primary users are student club heads and event coordinators. Primary economic buyers are College Student Affairs and University Administration who fund club budgets."*

3. **How does your startup make money?**
   > *"ClubKit uses a B2Institution annual SaaS license sold to universities to optimize club fest budgets and track institutional assets, with an optional ₹50–₹100 security/maintenance micro-fee on high-value gear."*

4. **What did you learn from user validation?**
   > *"Club leaders told us their biggest fear wasn't sharing, but damage disputes and late returns. Based on this feedback, we added mandatory Return Condition documentation and digital gatepass logging to our MVP."*

5. **What are your next three milestones?**
   > *"1. Run an on-campus beta pilot with 5 major cultural/tech clubs during the upcoming college fest. 2. Integrate university single-sign-on (SSO). 3. Implement QR-code physical scan at campus security gates for equipment checkout."*
