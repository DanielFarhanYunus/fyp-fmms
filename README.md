# Facility Maintenance Management System (FMMS)
### Jabatan Fasiliti / Maintenance — AMKOR Technology Malaysia Sdn. Bhd.
**Telok Panglima Garang, Selangor**

> **Final Year Project (FYP)** — BITS, Universiti Malaysia Pahang Al-Sultan Abdullah (UMPSA)  
> **Author:** Muhammad Daniel Farhan bin Ahmad Yunus  
> **Tech Stack:** Next.js (TypeScript, App Router) + Tailwind CSS + Supabase (Postgres, Auth, Storage) + Vercel + jsPDF + jspdf-autotable  
> **Demo Data Notice:** All records are simulated **DEMO** data strictly for stakeholder presentation and academic evaluation.

---

## 1. Project Background & Problem Statement

AMKOR Technology Malaysia Sdn. Bhd. is a premier semiconductor packaging and test manufacturing facility located in Telok Panglima Garang, Selangor. Previously, equipment maintenance in the cleanroom and sub-assembly areas was tracked through manual processes:
- Paper maintenance logbooks
- Printed incident report forms
- Ad-hoc WhatsApp groups and phone calls

This manual workflow led to delayed incident response times, lack of real-time visibility into machine downtime, missed preventive routines, and absence of an immutable audit trail for equipment status transitions.

**FMMS** provides a centralized, web-based digital platform that automates:
1. Incident reporting with optional equipment inspection photo upload
2. Corrective Work Order dispatching and tracking with mandatory audit logging
3. Dedicated calendar-driven Preventive Maintenance Scheduling
4. Complete semiconductor equipment health records and historical maintenance logs
5. Dual-perspective dashboards for Supervisors and Engineers
6. Management reporting with instant PDF (jsPDF + autotable) and CSV exports

---

## 2. Actors & Strict Role-Based Access Control (RBAC)

The system strictly enforces **2 actors** across client and server:

| Role | System Name | Permitted Capabilities | Prohibited Operations |
|---|---|---|---|
| **Supervisor** (Admin) | `supervisor` | Create & assign Work Orders, manage Preventive Schedules, manage Equipment catalog, manage Users, full Dashboard, generate Reports, export PDF/CSV, update any Work Order status, receive completion alerts. | Cannot register publicly (accounts managed internally). |
| **Engineer** (Maintenance Staff + Engineer) | `engineer` | Submit incident requests (+ optional image), view own report status, view Work Orders assigned to them, update status of own Work Orders (including jump and revert), view assigned Preventive schedules, receive in-app alerts before & after work. | **CANNOT** create Work Orders, assign Work Orders, create Preventive Schedules, manage Equipment, manage Users, or access Supervisor dashboards & reports. |

> **Security Enforcement:** No public self-registration. All accounts are provisioned exclusively by the Supervisor in the User Management module.

---

## 3. Core Architectural Rules

### Rule A: Corrective vs. Preventive Maintenance (Never Mixed)
- **Corrective Maintenance:** Stored in `work_orders` (`type = 'corrective'`). Triggered by breakdown incident reports (`maintenance_requests`) or supervisor unscheduled order.
- **Preventive Maintenance:** Stored in a separate table `preventive_schedules`. Triggered strictly by recurring calendar schedules (`weekly | monthly | quarterly | yearly`).
- **Unified Supervisor Dashboard:** Displays both streams in distinct sections so leadership has total oversight.

### Rule B: Work Order Status Transitions & Mandatory Audit Trail
- **Allowed Statuses (3 only):** `pending`, `in_progress`, `completed`.
- **Flexible State Changes:** Statuses can jump directly (`pending` → `completed`) and revert backward (`completed` → `in_progress`, `in_progress` → `pending`).
- **Mandatory Audit Logging:** Every change automatically inserts a record into `work_order_status_log` (`work_order_id`, `changed_by`, `old_status`, `new_status`, `note`, `changed_at`).
- **Automatic History Generation:** Marking a Work Order or Preventive Schedule as `completed` automatically appends a record to `maintenance_history` for that machine.

### Rule C: Equipment Entity Only
- Only semiconductor factory machines are maintained:
  - Test Handler HT-01
  - Curing Oven CO-03
  - Wire Bonder WB-12
  - Die Attach Machine DA-04
  - Molding Machine MM-02
  - Plating Line PL-01
  - Automated Optical Inspection (AOI) AOI-05
  - Centrifugal Chiller Plant CH-01
- No separate facility, asset, or non-industrial entities.

---

## 4. Demo Accounts (Visible on Login Page)

For seamless stakeholder demonstration, credentials are displayed directly on `/login` with 1-click login buttons:

| Role | Account Name | Work Email | Password | Access Scope |
|---|---|---|---|---|
| **Supervisor** (Admin) | Ir. Farhan Ahmad | `supervisor@amkor-demo.my` | `Supervisor#2026` | Full system access, Reports, User Management, All Work Orders |
| **Engineer 1** | Tan Wei Lun (Lead Equipment Eng.) | `engineer1@amkor-demo.my` | `Engineer#2026` | Assigned to Test Handler, Wire Bonder, Curing Oven |
| **Engineer 2** | Siti Aminah (Cleanroom Eng.) | `engineer2@amkor-demo.my` | `Engineer#2026` | Assigned to Molding Machine, AOI Inspection Bay |
| **Engineer 3** | Suresh Kumar (Facilities & HVAC) | `engineer3@amkor-demo.my` | `Engineer#2026` | Assigned to Plating Line, Central Chiller Plant |

---

## 5. 5-Minute Stakeholder Walkthrough Script

Follow this script during an FYP presentation or lecturer evaluation:

### Step 1: Login as Supervisor (Minute 1)
1. Open `http://localhost:3000` (redirects to `/login`).
2. Point out that **public registration is blocked** and demo accounts are clearly listed.
3. Click the **"Login Now"** button on the **Supervisor (Admin)** card.
4. You land on the **Supervisor Operations Dashboard**. Show:
   - **Corrective Maintenance** metric cards (Pending, In Progress, Completed).
   - **Preventive Maintenance** metric cards (Scheduled, In Progress, Overdue, Completed).
   - **Semiconductor Equipment Health** cards (Good, Fair, Poor, Out of Service).
   - Click the **"Pending Action"** card → opens Work Orders filtered to Pending.

### Step 2: Work Order Lifecycle & Audit Trail (Minute 2)
1. Go to **Work Orders (Corrective)**.
2. Open work order `[DEMO] Recalibrate Wire Bonder Ultrasonic Transducer & Capillary`.
3. Point out the **Mandatory Status Audit Trail (`work_order_status_log`)** showing previous state transitions, timestamps, user identities, and notes.
4. Click **"Set Completed"** or **"Set Pending"** (demonstrating that status can revert or advance).
5. Enter an audit note: *"Calibration verification passed with golden sample wire bonding test."*
6. Click **Confirm Status Transition**. Observe the immediate update:
   - Audit trail instantly gains a new row with your note.
   - Equipment `maintenance_history` records the completion.
   - Supervisor receives an in-app notification.

### Step 3: Management Reports & PDF/CSV Export (Minute 3)
1. In the sidebar, click **Reports & Export** (Supervisor only).
2. Switch between the 3 report types:
   - *(a) Work Order Summary (Corrective)*
   - *(b) Preventive Compliance (Schedule)*
   - *(c) Equipment Condition Report*
3. Demonstrate active filters: select a specific machine or status. Observe live table preview.
4. Click **"Export PDF (jsPDF)"** → downloads a clean, professional single-file PDF formatted with title, generated timestamp, applied filters, autotable data grid, totals, and system footer with page numbering.
5. Click **"Export CSV"** → downloads the identical data in `.csv` format.

### Step 4: Login as Engineer (Minute 4)
1. In the top amber demo banner, click the quick switch button **"Eng. Tan"**.
2. You land on the **Engineer Maintenance Workspace**.
3. Point out the RBAC boundary:
   - The Engineer sees **only work orders assigned to them**.
   - Supervisor administrative tools (**Reports** and **User Management**) are absent from navigation.
   - Attempting to visit `/reports` redirects away.
4. In the top header, click the **Notification Bell** to show in-app reminders received before work and upon assignment.

### Step 5: Incident Reporting & Equipment History (Minute 5)
1. Click **"Submit Incident Report"** (`/requests/new`).
2. Select machine `Test Handler HT-01`, priority `High`, and describe an issue.
3. Show that photo attachment is **optional** (request submits cleanly without it).
4. Click **"Submit Maintenance Request"** → view in requests list.
5. In navigation, click **Equipment Inventory** → open `Wire Bonder WB-12`.
6. Scroll down to show **Equipment Maintenance History (`maintenance_history`)** verifying full machine lifecycle traceability.

---

## 6. Supabase Database Schema & Setup

### Database Migration
The migration script is located at:
`supabase/migrations/20261116000000_init_fmms.sql`

To run against a live Supabase instance:
1. Open your Supabase Project Dashboard → **SQL Editor**.
2. Paste the contents of `supabase/migrations/20261116000000_init_fmms.sql` and click **Run**.
3. Paste the contents of `supabase/seed.sql` and click **Run** to load initial demo records.
4. Ensure the Storage bucket `request-images` is created (automatically configured in the migration).

### Tables Created:
1. `users` — PK id uuid, email, full_name, role (`supervisor | engineer`), is_active, created_at.
2. `equipment` — PK id uuid, name, equipment_type, location, description, condition, created_at.
3. `maintenance_requests` — PK id uuid, reporter_id, equipment_id, title, description, priority, status, created_at.
4. `work_orders` — PK id uuid, request_id (nullable, 1-to-1), equipment_id, assigned_to, created_by, title, description, type (`corrective`), status (`pending | in_progress | completed`), due_date, completed_at, created_at.
5. `preventive_schedules` — PK id uuid, equipment_id, assigned_to, created_by, title, description, frequency, next_due_date, status, created_at.
6. `maintenance_history` — PK id uuid, equipment_id, work_order_id, preventive_schedule_id, performed_by, notes, performed_at.
7. `request_images` — PK id uuid, request_id, work_order_id, storage_path, uploaded_at.
8. `notifications` — PK id uuid, user_id, type, title, message, related_work_order_id, related_schedule_id, is_read, created_at.
9. `work_order_status_log` — PK id uuid, work_order_id, changed_by, old_status, new_status, note, changed_at.

---

## 7. How to Run Locally

### Prerequisites
- Node.js v18+ or v20+
- npm v10+

### Step-by-Step
```bash
# 1. Clone repository or open workspace
cd C:\Users\ASUS\Documents\DEGREE\FYP

# 2. Install dependencies
npm install

# 3. Configure environment variables (optional for local demo)
# .env.local is pre-configured with demo fallback mode.
# If connecting to real Supabase, edit .env.local:
# NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# 4. Start development server
npm run dev
```

Open your browser at `http://localhost:3000`.

---

## 8. Deployment to Vercel

1. Push this repository to GitHub or GitLab.
2. In the Vercel Dashboard, click **"Add New Project"** and import the repository.
3. In **Environment Variables**, provide:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_ENABLE_DEMO_DATA=true`
4. Deploy. The Next.js App Router project compiles to edge/serverless functions on Vercel with zero additional configuration needed.
