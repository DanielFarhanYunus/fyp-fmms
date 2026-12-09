# AMKOR FMMS — System Architecture, Domain Class & UI Wireframe Documentation

**System:** Facility Maintenance Management System (FMMS)  
**Facility:** AMKOR Technology Malaysia Sdn. Bhd. (Telok Panglima Garang, Selangor)  
**Baseline:** PRD v1.3 • Next.js 14 App Router • Supabase (Auth, Postgres RLS, Storage) • Vercel  
**Diagram Format:** A4 Landscape (`3369 × 2382 px`, @3x print-grade resolution)

---

## 1. System Architecture Diagram (`01-system-architecture-fmms.png`)

![AMKOR FMMS System Architecture Diagram](./01-system-architecture-fmms.png)

### Architecture Summary (Monochrome MVC + Supabase Architecture)
- **Actor (`Supervisor / Engineer`):** Strictly two closed-access staff roles interact with the Next.js interface; public registration is disabled.
- **View (`Next.js Pages & Modals` — `src/app/*`, `src/components/*`):** React App Router pages and in-place pop-up modals (`SubmitRequestModal`, `CreateWorkOrderModal`, `CreatePreventiveModal`, `CreateEquipmentModal`, user modal) styled with Tailwind CSS, paired with `Recharts` analytics and single-file `jsPDF` / CSV exports.
- **Controller (`Next.js Middleware & API` — `src/middleware.ts`, `src/app/api/admin/users/route.ts`):** Intercepts user requests to handle cookie-based SSR session refresh (`@supabase/ssr`), RBAC route protection, and Supervisor-only user provisioning via `SUPABASE_SERVICE_ROLE_KEY`.
- **Model (`DataProvider & Domain Logic` — `src/lib/*`, `src/types/index.ts`):** Coordinates domain state, Supabase SSR/browser clients, image upload helpers (`image-upload.ts` with compressed inline fallback), and Row-Level Security queries across all entity modules.
- **Database (`Supabase PostgreSQL DB`):** Managed `auth.users`, 9 Postgres tables guarded by RLS helpers (`current_app_user_id()`, `is_supervisor()`, `is_active_staff()`), and the `request-images` Storage bucket.

---

## 2. Domain Class Diagram (`02-domain-class-diagram.png`)

![AMKOR FMMS Domain Class Diagram](./02-domain-class-diagram.png)

### Key Domain & Database Invariants
- **Equipment-Only Model:** Semiconductor machines are represented solely by `Equipment` (no separate `Asset` parent/child hierarchy).
- **Strict Corrective vs. Preventive Separation:** Unplanned breakdown repairs live in `WorkOrder` (`type = 'corrective'`), whereas calendar-driven routines live in `PreventiveSchedule`.
- **Reversible Status + Mandatory Audit Composition:** `WorkOrder` allows unrestricted transitions between `pending`, `in_progress`, and `completed` while enforcing composition (`1` to `1..*`) with `WorkOrderStatusLog` to log every state change, timestamp, actor, and optional note.
- **Optional Attachments (`{xor}`):** `RequestImage` attaches either to a `MaintenanceRequest` or a `WorkOrder`.

```mermaid
classDiagram
  class User {
    +UUID id
    +String email
    +String full_name
    +UserRole role
    +Boolean is_active
    +DateTime created_at
  }
  class Equipment {
    +UUID id
    +String name
    +String equipment_type
    +String location
    +String description
    +EquipmentCondition condition
    +DateTime created_at
  }
  class MaintenanceRequest {
    +UUID id
    +UUID reporter_id
    +UUID equipment_id
    +String title
    +String description
    +RequestPriority priority
    +RequestStatus status
    +DateTime created_at
  }
  class WorkOrder {
    +UUID id
    +UUID request_id
    +UUID equipment_id
    +UUID assigned_to
    +UUID created_by
    +String title
    +String description
    +String type
    +WorkOrderStatus status
    +DateTime due_date
    +DateTime completed_at
    +DateTime created_at
  }
  class WorkOrderStatusLog {
    +UUID id
    +UUID work_order_id
    +UUID changed_by
    +WorkOrderStatus old_status
    +WorkOrderStatus new_status
    +String note
    +DateTime changed_at
  }
  class PreventiveSchedule {
    +UUID id
    +UUID equipment_id
    +UUID assigned_to
    +UUID created_by
    +String title
    +String description
    +ScheduleFrequency frequency
    +Date next_due_date
    +ScheduleStatus status
    +DateTime created_at
  }
  class MaintenanceHistory {
    +UUID id
    +UUID equipment_id
    +UUID work_order_id
    +UUID preventive_schedule_id
    +UUID performed_by
    +String notes
    +DateTime performed_at
  }
  class RequestImage {
    +UUID id
    +UUID request_id
    +UUID work_order_id
    +String storage_path
    +DateTime uploaded_at
  }
  class Notification {
    +UUID id
    +UUID user_id
    +NotificationType type
    +String title
    +String message
    +UUID related_work_order_id
    +UUID related_schedule_id
    +Boolean is_read
    +DateTime created_at
  }

  User "1" --> "0..*" MaintenanceRequest : submits
  User "1" --> "0..*" WorkOrder : assigns / executes
  User "1" --> "0..*" PreventiveSchedule : schedules / executes
  User "1" --> "0..*" Notification : receives
  Equipment "1" --> "0..*" MaintenanceRequest : reported_for
  Equipment "1" --> "0..*" WorkOrder : covered_by
  Equipment "1" --> "0..*" PreventiveSchedule : scheduled_for
  Equipment "1" --> "0..*" MaintenanceHistory : logs
  MaintenanceRequest "0..1" --> "0..1" WorkOrder : triggers
  WorkOrder "1" *-- "1..*" WorkOrderStatusLog : mandatory audit
  WorkOrder "0..1" --> "0..*" MaintenanceHistory : records
  PreventiveSchedule "0..1" --> "0..*" MaintenanceHistory : records
  MaintenanceRequest "0..1" --> "0..*" RequestImage : attaches
  WorkOrder "0..1" --> "0..*" RequestImage : attaches
```

---

## 3. UI Wireframes (`03-ui-wireframes.png`)

![AMKOR FMMS UI Wireframes](./03-ui-wireframes.png)

### Screen & Interaction Coverage
1. **WF-01 Staff Login (`/login`):** Single-role-redirect staff authentication portal with theme toggle and no self-registration.
2. **WF-02 Supervisor Operations Dashboard (`/dashboard/supervisor`):** Collapsible viewport-locked sidebar (`256px` / `72px` with pinned Sign Out button), timeframe/type analytics filters, interactive Recharts cards, and `+ New Work Order` modal trigger.
3. **WF-03 Maintenance Requests & Pop-Up Modal (`/requests`):** Status/priority summary filters and centered in-place `SubmitRequestModal` supporting optional drag-and-drop photo upload without route redirection.
4. **WF-04 Work Order Detail & Audit Trail (`/work-orders/[id]`):** Bidirectional status transition buttons, linked inspection photo zoom lightbox, and immutable `work_order_status_log` history.
5. **WF-05 Preventive Schedules, Equipment & Reports (`/preventive`, `/equipment`, `/reports`):** Dedicated PM schedule table (`+ New PM Modal`), Equipment catalog (`+ Add Equipment Modal`), and single-file PDF (`jsPDF`) / CSV reporting.
6. **WF-06 Engineer Workspace & User Provisioning (`/dashboard/engineer`, `/users`):** Assigned work overview (`+ Report Modal`) and Supervisor-only user management modal (`supervisor | engineer` strict role switch).

### Individual Per-Screen UI Wireframes (A4 Landscape, 1 Screen per Page)
- **WF-01 Staff Authentication Portal:** [03a-wf01-staff-login.png](./03a-wf01-staff-login.png)
- **WF-02 Supervisor Operations Dashboard:** [03b-wf02-supervisor-dashboard.png](./03b-wf02-supervisor-dashboard.png)
- **WF-03 Maintenance Requests & Pop-Up Modal:** [03c-wf03-maintenance-requests-modal.png](./03c-wf03-maintenance-requests-modal.png)
- **WF-04 Work Order Detail & Audit Trail:** [03d-wf04-work-order-detail-audit.png](./03d-wf04-work-order-detail-audit.png)
- **WF-05 Preventive Schedules, Equipment & Reports Export:** [03e-wf05-preventive-equipment-reports.png](./03e-wf05-preventive-equipment-reports.png)
- **WF-06 Engineer Workspace & User Provisioning:** [03f-wf06-engineer-workspace-users.png](./03f-wf06-engineer-workspace-users.png)
