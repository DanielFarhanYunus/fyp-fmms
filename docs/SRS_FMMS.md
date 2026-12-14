# Software Requirements Specification for FMMS — Facilities Maintenance Management System

**Version 1.3 approved**

**Final Year Project:** Facilities Maintenance Management System for AMKOR Technology Malaysia Sdn. Bhd.

**Prepared by:** MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS, 2025119525
**Programme:** Bachelor of Information Systems (Hons.) Information Systems Engineering, Universiti Teknologi MARA (UiTM)
**Organisation:** Jabatan Fasiliti / Facilities Department, AMKOR Technology Malaysia Sdn. Bhd., Telok Panglima Garang, Selangor
**Submission date:** [TO CONFIRM — do not submit with this placeholder]

---

# Revision History

| Name | Date | Reason For Changes | Version |
| --- | --- | --- | --- |
| MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS | [TO CONFIRM — do not submit with this placeholder] | Initial version based on the preliminary (PQ1–PQ14) and structured (SQ1–SQ10) interviews. | 1.0 |
| MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS | [TO CONFIRM — do not submit with this placeholder] | Corrections: technology stack aligned with Chapter 4 Revised (Next.js, Supabase, Vercel); actors limited to Supervisor and Engineer; equipment limited to facilities equipment. | 1.1 |
| MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS | [TO CONFIRM — do not submit with this placeholder] | Diagrams redrawn (use case, domain class, system sequence and interface mockups). | 1.2 |
| MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS | [TO CONFIRM — do not submit with this placeholder] | Use cases realigned to exact 7 use cases UC1–UC7 from Chapter 4 Revised (Tables 4.6, 4.7, 4.11, 4.21), adding UC3 Manage Equipment and UC6 View Notifications; all diagrams, traceability tables, routes and UI mockups updated to match Proposal, Chapter 4 and the implemented FMMS codebase. | 1.3 |

---

# Table of Contents

| Section | Page |
| --- | --- |
| **Revision History** | ii |
| **Table of Contents** | iii |
| **1. Introduction** | 1 |
| &nbsp;&nbsp;1.1 Purpose | 1 |
| &nbsp;&nbsp;1.2 Document Conventions | 1 |
| &nbsp;&nbsp;1.3 Intended Audience and Reading Suggestions | 1 |
| &nbsp;&nbsp;1.4 Project Scope | 2 |
| &nbsp;&nbsp;1.5 References | 3 |
| **2. Overall Description** | 4 |
| &nbsp;&nbsp;2.1 Product Perspective | 4 |
| &nbsp;&nbsp;2.2 Product Features | 4 |
| &nbsp;&nbsp;2.3 User Classes and Characteristics | 5 |
| &nbsp;&nbsp;2.4 Operating Environment | 6 |
| &nbsp;&nbsp;2.5 Design and Implementation Constraints | 7 |
| &nbsp;&nbsp;2.6 User Documentation | 7 |
| &nbsp;&nbsp;2.7 Assumptions and Dependencies | 7 |
| **3. System Features** | 8 |
| &nbsp;&nbsp;3.1 Use Case Diagram | 8 |
| &nbsp;&nbsp;3.2 Use Case Description | 9 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.1 UC1 - Login | 9 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.2 UC2 - Manage Users | 10 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.3 UC3 - Manage Equipment | 11 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.4 UC4 - Manage Work Orders | 12 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.5 UC5 - Manage Preventive Maintenance Schedule | 14 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.6 UC6 - View Notifications | 15 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.7 UC7 - View Dashboard and Reports | 16 |
| **4. External Interface Requirements** | 18 |
| &nbsp;&nbsp;4.1 User Interfaces | 18 |
| &nbsp;&nbsp;&nbsp;&nbsp;4.1.1 Supervisor Interface | 20 |
| &nbsp;&nbsp;&nbsp;&nbsp;4.1.2 Engineer Interface | 24 |
| &nbsp;&nbsp;4.2 Hardware Interfaces | 26 |
| &nbsp;&nbsp;4.3 Software Interfaces | 26 |
| &nbsp;&nbsp;4.4 Communications Interfaces | 26 |
| **5. Other Nonfunctional Requirements** | 27 |
| &nbsp;&nbsp;5.1 Performance Requirements | 27 |
| &nbsp;&nbsp;5.2 Safety Requirements | 27 |
| &nbsp;&nbsp;5.3 Security Requirements | 27 |
| &nbsp;&nbsp;5.4 Software Quality Attributes | 28 |
| **6. Other Requirements** | 29 |
| **Appendix A: Glossary** | 30 |
| **Appendix B: Analysis Models** | 31 |
| &nbsp;&nbsp;B.1 Domain Class Diagram | 31 |
| &nbsp;&nbsp;B.2 System Sequence Diagrams | 32 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.1 UC1: Login | 32 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.2 UC2: Manage Users | 33 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.3 UC3: Manage Equipment | 34 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.4 UC4: Manage Work Orders | 35 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.5 UC5: Manage Preventive Maintenance Schedule | 37 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.6 UC6: View Notifications | 38 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.7 UC7: View Dashboard and Reports | 39 |
| **Appendix C: Issues List** | 41 |

---

# 1. Introduction

## 1.1 Purpose

This Software Requirements Specification (SRS) describes the requirements of the Facilities Maintenance Management System (FMMS), version 1.3. FMMS is a web-based system with dashboard capability for the Facilities Department (Jabatan Fasiliti) of AMKOR Technology Malaysia Sdn. Bhd., Telok Panglima Garang, Selangor. The plant is a semiconductor assembly and test facility that runs 24 hours a day, 7 days a week, in 3 shifts.

This SRS covers the whole FMMS: authentication (UC1), user management (UC2), facilities equipment management (UC3), corrective work orders and breakdown reporting (UC4), preventive maintenance (PM) schedules (UC5), in-app notifications (UC6), and the role-scoped dashboard with PDF/CSV report export (UC7). It is the deliverable of Phase 2 (Requirements Analysis) of the modified Rapid Application Development (RAD) methodology used in this Final Year Project.

## 1.2 Document Conventions

This document uses the font conventions shown in Table 1.2.1.

**Table 1.2.1 Document Conventions**

| Item | Font | Style | Size |
| --- | --- | --- | --- |
| Main Header | Times New Roman | BOLD | 18 |
| Sub Header | Times New Roman | BOLD | 14 |
| Contents Titles | Times New Roman | BOLD | 12 |
| Contents | Times New Roman | Normal | 12 |

Requirements are numbered FR1–FR11 (functional) and NFR1–NFR4 (non-functional). Use cases are numbered UC1–UC7, matching Chapter 4 Revised (Tables 4.6, 4.7, 4.11 and 4.21). Every requirement shows its Source, which is the interview code it came from (PQ = preliminary interview question, SQ = structured interview question).

## 1.3 Intended Audience and Reading Suggestions

This document is intended for the project supervisor and examiners, the Facilities Department Supervisor and Engineers at AMKOR, and the developer. It contains these models: the Use Case Diagram, the Use Case Descriptions (UC1–UC7), the Domain Class Diagram and the System Sequence Diagrams.

- Supervisors and examiners should start with Section 1.4 Project Scope and Section 2 Overall Description, then read Section 3 System Features.
- Facilities Department users (Supervisor and Engineer) should start with Section 2.3 User Classes and Characteristics and Section 4.1 User Interfaces.
- The developer should read Section 3 (Use Case Diagram and Use Case Descriptions), then Appendix B (Domain Class Diagram and System Sequence Diagrams), then Section 5.
- All readers should check Appendix C Issues List for open questions.

## 1.4 Project Scope

The Facilities Department currently records maintenance manually. Personnel use paper forms, a physical logbook in the control room, separate Excel files on an office PC and WhatsApp messages. Work is written on paper and then retyped into Excel. Finding an old record takes 30 minutes to 2 hours. There is no central database, no dashboard and no real-time view. PM schedules are often missed, and paper records can be lost or damaged.

FMMS replaces this process with one web-based system that has a central database, a real-time dashboard with charts, an automatic audit trail, in-app notifications, and export to a single PDF file or a CSV file. FMMS manages facilities equipment only, such as Chiller, Cooling Tower, Air Compressor, AHU, Vacuum Pump, Generator and Scrubber, located in plant areas such as Substation Utama, Bilik Loji and the Control Room. It has exactly two user roles: Supervisor and Engineer.

The functional requirements are listed in Table 1.4.1 and the non-functional requirements in Table 1.4.2. They were derived using keyword / thematic coding: Keyword Extraction → Traceability Mapping → Requirement Classification → Stakeholder Validation.

**Table 1.4.1 Functional Requirements**

| ID | Requirement | Source |
| --- | --- | --- |
| FR1 | The Supervisor registers new user accounts. There is no self-registration. | SQ1, SQ8 |
| FR2 | Manage the facilities equipment list (add, update, view). | SQ1 |
| FR3 | The Supervisor creates and assigns work orders; the Engineer reports breakdowns directly on-site. | SQ1, SQ2 |
| FR4 | The Engineer can upload a breakdown image (optional). | SQ2 |
| FR5 | Flexible 3-status update (Pending / In Progress / Completed) with a reason and an automatic audit trail. | SQ4 |
| FR6 | Record all mandatory details for every work order: equipment name and location, breakdown details, priority (Low / Medium / High), equipment condition (Good / Fair / Bad / Out of Service), breakdown image (optional), report date/time, completion date, reporter name, assigned Engineer and work notes. | SQ3 |
| FR7 | The Supervisor sets PM schedules (Weekly / Monthly / Quarterly / Yearly). | SQ5 |
| FR8 | In-app notifications for new work and PM due reminders. | SQ9 |
| FR9 | Export the full maintenance history to PDF (single file) or CSV in one click. | SQ7 |
| FR10 | Search and filter by equipment name and priority. | SQ6 |
| FR11 | The dashboard shows corrective and preventive maintenance combined in one main view. | SQ7, PQ10 |

**Table 1.4.2 Non-Functional Requirements**

| ID | Requirement | Source |
| --- | --- | --- |
| NFR1 | Role-based access control (Supervisor / Engineer) and audit trail. | SQ8 |
| NFR2 | Pages load in 1–3 seconds; responsive on mobile and desktop. | SQ10 |
| NFR3 | User-friendly: clear font size, simple forms, dropdowns. | SQ10 |
| NFR4 | Web-based and accessible continuously, 24/7. | SQ1, SQ9 |

Out of scope: IoT and sensors, AI / machine learning and predictive maintenance, inventory and spare parts, finance, procurement and HR, a native mobile app, a separate facility or asset entity, extra statuses, extra roles, and public self-registration. Cutover (Phase 5 of standard RAD) is also out of scope.

## 1.5 References

### Book

- Glinz, M., et al. Handbook for the CPRE Foundation Level according to the IREB Standard. International Requirements Engineering Board (IREB). Edition / year: [TO CONFIRM — do not submit with this placeholder].
- Satzinger, J. W., Jackson, R. B., & Burd, S. D. (2016). Systems Analysis and Design in a Changing World (7th ed.). Cengage Learning.

### People

- Project supervisor (UiTM): [TO CONFIRM — do not submit with this placeholder]
- Course lecturer (UiTM): [TO CONFIRM — do not submit with this placeholder]
- AMKOR Facilities Department stakeholder(s) interviewed: [TO CONFIRM — do not submit with this placeholder]

### Others

- Muhammad Daniel Farhan bin Ahmad Yunus. FYP Proposal: Development of a Web-Based Facilities Maintenance Management System (FMMS) with Dashboard Capability for AMKOR Technology Malaysia Sdn. Bhd. (including Section 2.6.2 Data Visualization, citing Miller & Poole, 1993, and Section 2.6.4 Colour-Coding).
- Chapter 4 Revised (Tables 4.4, 4.5, 4.6, 4.7, 4.10, 4.11, 4.16 and 4.21).
- Preliminary interview transcripts (PQ1–PQ14) and structured interview transcripts (SQ1–SQ10).
- Project diagrams: Use Case Diagram, Domain Class Diagram, System Sequence Diagrams and interface mockups (this document).

---

# 2. Overall Description

## 2.1 Product Perspective

Today, a breakdown is written on a paper form or in the control-room logbook, shared by WhatsApp, and later retyped into an Excel file on the office PC. Records are spread across several places, so searching takes 30 minutes to 2 hours, and PM due dates are easy to miss (SQ1, SQ5, SQ6).

FMMS is a new, standalone web system. It is not part of a larger existing system. It follows the principles of a Computerised Maintenance Management System (CMMS): one central database for equipment and maintenance work, planned preventive maintenance, work order tracking, history and reporting. Users open FMMS in a web browser on an office PC, the control-room PC or a phone on-site. The frontend and backend are built with Next.js (TypeScript, App Router), styled with Tailwind CSS and shadcn/ui, backed by Supabase (PostgreSQL, Auth and Storage), and hosted on Vercel.

## 2.2 Product Features

The main features of FMMS are summarised by use case (UC1–UC7, matching Chapter 4 Table 4.7) in Table 2.2.1.

**Table 2.2.1 Product Features**

| Actor | Use Case | Brief Description |
| --- | --- | --- |
| Supervisor, Engineer | UC1: Login | Registered users log in with work email and password; the system verifies credentials and redirects by role (Supervisor or Engineer). |
| Supervisor | UC2: Manage Users | The Supervisor registers new user accounts and manages roles and account status. There is no public self-registration. |
| Supervisor | UC3: Manage Equipment | The Supervisor registers and updates the facilities equipment list, including plant location, category and operating condition. |
| Supervisor, Engineer | UC4: Manage Work Orders | The Supervisor creates and assigns work orders; the Engineer reports breakdowns on-site with an optional image; both update status flexibly with a mandatory reason and automatic audit trail. |
| Supervisor | UC5: Manage Preventive Maintenance Schedule | The Supervisor sets recurring PM schedules (Weekly / Monthly / Quarterly / Yearly) with next due dates and assigned Engineers. |
| Supervisor, Engineer | UC6: View Notifications | The system delivers in-app notifications for new breakdown reports, work assignments and PM due reminders (1 day before and on the due date), without SMS or WhatsApp. |
| Supervisor, Engineer | UC7: View Dashboard and Reports | Users monitor the role-scoped dashboard combining corrective and preventive work with visual charts, search and filter records (10 per page), and Supervisors export full history to PDF (single file) or CSV. |

## 2.3 User Classes and Characteristics

### 1. Supervisor

Characteristics:

- Acts as the system administrator and has full control (UC1–UC7).
- Logs in and accesses the full Supervisor Dashboard (UC1, UC7; SQ7, SQ8).
- Creates and manages user accounts for Supervisors and Engineers (UC2; FR1, SQ1, SQ8).
- Registers and updates the facilities equipment list and machine conditions (UC3; FR2, SQ1).
- Creates and assigns corrective work orders and monitors flexible status changes with audit trail (UC4; FR3–FR6, SQ1–SQ4).
- Creates and manages PM schedules (UC5; FR7, SQ5).
- Receives in-app notifications for new breakdowns, work closures and PM due reminders (UC6; FR8, SQ9).
- Monitors the combined dashboard with visual charts and exports single-file PDF / CSV reports (UC7; FR9–FR11, SQ6, SQ7, PQ10).

Frequency of use: Daily, based on interview (SQ7, SQ9).

Privilege levels: Full access to all records, user provisioning, equipment register, PM schedules and report exports.

Technical expertise: Comfortable with a PC, web browser and Excel, based on interview (SQ1). Short training is enough.

### 2. Engineer

Characteristics:

- A merged role covering the engineer and the on-site technician (UC1, UC4, UC6, UC7).
- Logs in to the role-scoped Engineer Dashboard (UC1, UC7; SQ8).
- Reports breakdowns directly on-site from a mobile phone or PC, with an optional image (UC4; FR3, FR4, SQ2).
- Updates the status of assigned work orders flexibly with a mandatory reason and work notes (UC4; FR5, FR6, SQ3, SQ4).
- Receives in-app notifications for new work assignments and PM due reminders (UC6; FR8, SQ9).
- Sees only own assigned work orders, own PM schedules and own notifications on the dashboard (UC7; FR10, FR11, SQ8).

Frequency of use: Daily, during each shift, based on interview (SQ2, SQ9).

Privilege levels: Limited. Cannot create accounts (UC2), add/edit equipment (UC3), manage PM schedules (UC5), change own role or export full reports (/reports).

Technical expertise: Uses a smartphone daily, based on interview (SQ2, SQ10). Needs simple forms, dropdowns and large, clear buttons.

## 2.4 Operating Environment

The hardware, operating systems and software used to develop and run FMMS are listed in Table 2.4.1, Table 2.4.2 and Table 2.4.3.

**Table 2.4.1 Hardware Description**

| Item | Description |
| --- | --- |
| Development laptop | Developer laptop with at least 8 GB RAM and internet access. Exact model: [TO CONFIRM — do not submit with this placeholder] |
| Office / control-room PC | Any PC with a modern browser, at least 4 GB RAM and internet access. Actual AMKOR PC specifications: [TO CONFIRM — do not submit with this placeholder] |
| Mobile phone | Android or iOS smartphone with a modern browser, camera (for optional breakdown images) and internet access. |
| Server | Cloud hosting on Vercel (application) and Supabase (database, authentication and file storage). No on-premise server. |

**Table 2.4.2 Operating System Description**

| Item | Description |
| --- | --- |
| Development | Microsoft Windows 10 / 11. |
| Client (desktop) | Microsoft Windows 10 / 11 or any OS with a modern browser. |
| Client (mobile) | Android or iOS with a modern browser. |
| Server | Managed cloud platforms (Vercel and Supabase); no operating system is managed by the developer. |

**Table 2.4.3 Software Description**

| Item | Description |
| --- | --- |
| Next.js 14+ (TypeScript, App Router) | Frontend and backend framework. |
| Tailwind CSS | Styling for responsive layouts. |
| shadcn/ui & Lucide Icons | Reusable interface components (buttons, forms, dropdowns, tables, modals) and icons. |
| Recharts | Interactive dashboard charts for maintenance trends, downtime and status breakdowns. |
| Supabase (PostgreSQL) | Central relational database with Row-Level Security (RLS). |
| Supabase Auth | Email and password authentication and sessions. |
| Supabase Storage | Storage for optional breakdown images. |
| jsPDF + jspdf-autotable | Generates the single-file PDF report. |
| Vercel | Cloud hosting and automatic deployment. |
| Visual Studio Code / Antigravity IDE | Code editor and development environment. |
| Google Chrome / Microsoft Edge | Web browsers for using and testing FMMS. |

## 2.5 Design and Implementation Constraints

The constraints on FMMS are listed in Table 2.5.1.

**Table 2.5.1 Design and Implementation Constraints**

| Type of Constraints | Constraints |
| --- | --- |
| Hardware | Users need a device with a screen, a modern browser and an internet connection. Optional images depend on the phone camera. |
| Software | The system must be built with Next.js (TypeScript, App Router), Tailwind CSS and shadcn/ui, and must run in modern browsers on mobile and desktop. |
| Tools & Database | Data must be stored in Supabase PostgreSQL; authentication uses Supabase Auth; images use Supabase Storage (only the path / URL is saved in the database); the system is deployed on Vercel. |
| Business | Only two roles (Supervisor, Engineer); only three work order statuses; facilities equipment only; notifications in-app only; no self-registration; must be completed within the FYP timeline as an individual project. |

## 2.6 User Documentation

A short user manual will be provided with screenshots of the main tasks: logging in, managing users and equipment, reporting a breakdown, updating a work order status, creating a PM schedule, viewing notifications and exporting a report. A short training session will be held for the Supervisor and the Engineers before the trial. Simple on-screen guidance, such as field labels, hints and confirmation messages, will help users complete each task.

## 2.7 Assumptions and Dependencies

- It is assumed that the Facilities Department appoints a Supervisor as the system administrator.
- It is assumed that the Supervisor and Engineers are trained before they use FMMS.
- It is assumed that manual records are kept in parallel during the trial period at first.
- It is assumed that users have internet access on office PCs, the control-room PC and their phones.
- The system depends on stable hosting from Vercel and Supabase.
- The system does not depend on external financial, SMS or email services; notifications are in-app only.

---

# 3. System Features

## 3.1 Use Case Diagram

Figure 3.1.1 shows the Use Case Diagram of FMMS, aligned with Chapter 4 Revised (Tables 4.6 and 4.7). It has two actors, Supervisor and Engineer, and seven use cases (UC1–UC7) inside the system boundary. The Supervisor is linked to all seven use cases. The Engineer is linked to UC1, UC4, UC6 and UC7 only.

![Figure 3.1.1 Use Case Diagram](./srs-figures/fig-3-1-1-use-case.png)

*Figure 3.1.1 Use Case Diagram*

```mermaid
flowchart LR
  SUP["&laquo;actor&raquo;<br/><b>Supervisor</b>"]
  ENG["&laquo;actor&raquo;<br/><b>Engineer</b>"]
  subgraph SYS["FMMS - Facilities Maintenance Management System"]
    direction TB
    UC1(["UC1: Login"])
    UC2(["UC2: Manage Users"])
    UC3(["UC3: Manage Equipment"])
    UC4(["UC4: Manage Work Orders"])
    UC5(["UC5: Manage Preventive Maintenance Schedule"])
    UC6(["UC6: View Notifications"])
    UC7(["UC7: View Dashboard and Reports"])
  end
  SUP --- UC1
  SUP --- UC2
  SUP --- UC3
  SUP --- UC4
  SUP --- UC5
  SUP --- UC6
  SUP --- UC7
  UC1 --- ENG
  UC4 --- ENG
  UC6 --- ENG
  UC7 --- ENG
```

Table 3.1.1 shows how each use case traces to the functional and non-functional requirements (matching Chapter 4 Table 4.6).

**Table 3.1.1 Use Case to Requirement Traceability**

| Use Case | Functional Requirements | Non-Functional Requirements |
| --- | --- | --- |
| UC1: Login | FR1 | NFR1, NFR2, NFR4 |
| UC2: Manage Users | FR1 | NFR1, NFR3 |
| UC3: Manage Equipment | FR2, FR6 | NFR1, NFR2, NFR3 |
| UC4: Manage Work Orders | FR3, FR4, FR5, FR6 | NFR1, NFR2, NFR3, NFR4 |
| UC5: Manage Preventive Maintenance Schedule | FR7 | NFR1, NFR3, NFR4 |
| UC6: View Notifications | FR8 | NFR1, NFR2, NFR4 |
| UC7: View Dashboard and Reports | FR9, FR10, FR11 | NFR1, NFR2, NFR3, NFR4 |

## 3.2 Use Case Description

### 3.2.1 UC1 - Login

**Table 3.2.1.1 Login Use Case Description**

| Use Case name | UC1 — Login | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A registered Supervisor or Engineer logs in to FMMS using work email and password, and the system validates credentials and redirects to the role-scoped dashboard. |  |
| **Triggering Event** | The user opens the FMMS web address (/login) at the start of a shift or maintenance task. |  |
| **Brief Description** | The user enters a registered work email and password. The system verifies credentials through Supabase Auth, checks the user's role and active status in the profiles table, and opens either the Supervisor Dashboard (/dashboard/supervisor) or the Engineer Dashboard (/dashboard/engineer) (FR1, NFR1, SQ8). |  |
| **Actor** | Supervisor, Engineer |  |
| **Related Use Cases** | Required before UC2, UC3, UC4, UC5, UC6 and UC7. Accounts are provisioned in UC2: Manage Users. |  |
| **Stakeholders** | Supervisor, Engineer, Facilities Department management. |  |
| **Preconditions** | 1. The user account has been created and activated by the Supervisor (UC2).<br/>2. The user's device is connected to the internet. |  |
| **Post conditions** | 1. A valid authenticated session is established.<br/>2. The Supervisor is redirected to the Supervisor Dashboard; the Engineer is redirected to the Engineer Dashboard. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. User opens the FMMS web address (/login). | 1.1 System displays the Log In page showing the AMKOR Technology Malaysia branding, email field, password field and RBAC notice (no self-registration). |
|  | 2. User enters work email and password. | 2.1 System checks that both fields are filled in. (E1) |
|  | 3. User clicks "Sign In". | 3.1 System verifies credentials through Supabase Auth. (E2, E3)<br/>3.2 System reads the user's role and active status from the profiles table. (E4)<br/>3.3 System redirects the Supervisor to /dashboard/supervisor or the Engineer to /dashboard/engineer. |
|  | Alternative flow 2a: User toggles password visibility. | 2a.1 System switches the password field between masked and plain text. |
|  | Alternative flow 2b: User has forgotten their password. | 2b.1 User contacts the Facility Supervisor to reset or reissue access credentials (Appendix C, Issue 9). |
| **Exception Conditions** | E1 Empty field: "Please enter your email and password."<br/>E2 Wrong email or password: "Invalid email or password."<br/>E3 Five failed attempts: "Your account is locked for 15 minutes after 5 failed login attempts. Please try again later."<br/>E4 Deactivated account: "Your account has been deactivated. Please contact the Supervisor."<br/>E5 Session idle for 30 minutes: "Your session has expired. Please log in again." |  |
| **Business Rules** | BR1 Public self-registration is disabled; only accounts registered by the Supervisor can log in (FR1).<br/>BR2 Only two valid roles exist: Supervisor and Engineer (NFR1).<br/>BR3 The account is locked for 15 minutes after 5 failed login attempts; idle sessions expire after 30 minutes.<br/>BR4 Users are routed strictly to pages permitted for their role via Next.js middleware and Supabase Row-Level Security (RLS). |  |
| **Special requirements** | Credentials are transmitted over HTTPS (SSL/TLS). The Log In page loads within 1–3 seconds (NFR2) and works on mobile phones and desktop browsers. |  |
| **Assumptions** | Users keep their login credentials confidential. |  |
| **Notes and issues** | Traces to FR1, NFR1 and NFR4 (Chapter 4 Table 4.6). |  |

### 3.2.2 UC2 - Manage Users

**Table 3.2.2.1 Manage Users Use Case Description**

| Use Case name | UC2 — Manage Users | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A. The Supervisor creates (provisions) a new user account for a Supervisor or Engineer.<br/>B. The Supervisor updates user account details, role or active status (deactivate / reactivate).<br/>C. A logged-in user views their own profile details on My Profile (/profile). |  |
| **Triggering Event** | A new member joins the Facilities Department, a role/status change is required, or a user inspects their account details. |  |
| **Brief Description** | The Supervisor manages the Facilities Department user directory (/users) through an in-page modal ("Provision New User") backed by the server-side Next.js admin route (/api/admin/users). Public self-registration is strictly disabled; Engineers cannot create accounts or change their own role (FR1, NFR1, SQ1, SQ8). |  |
| **Actor** | Supervisor |  |
| **Related Use Cases** | Includes: UC1: Login. Enables: UC1: Login for newly created accounts. |  |
| **Stakeholders** | Supervisor, Engineer account holders, Facilities Department management. |  |
| **Preconditions** | 1. The Supervisor is logged in with the supervisor role.<br/>2. For new accounts, the work email is not yet registered in FMMS. |  |
| **Post conditions** | 1. A new Supabase Auth account and matching profiles record are created with the chosen role (supervisor or engineer).<br/>2. Account edits or deactivation/reactivation take effect immediately.<br/>3. The new user can log in via UC1 using the work email and initial password. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. Supervisor opens "User Management" (/users) from My Profile or navigation. | 1.1 System verifies the supervisor role (E4) and displays the registered user directory with search and role filter controls. |
|  | 2. Supervisor clicks "Provision New User". | 2.1 System opens the in-page Provision New User modal (Full Name, Work Email, Initial Password, Role selector: Supervisor or Engineer, Active toggle). |
|  | 3. Supervisor fills in full name, work email, initial password and selects the role. | 3.1 System validates required fields, email format and minimum 8-character password rule. (E1, E3) |
|  | 4. Supervisor clicks "Provision User". | 4.1 System checks that the email is unique. (E2)<br/>4.2 System creates the Supabase Auth user and inserts the profiles record with the selected role.<br/>4.3 System displays "Account created successfully." and refreshes the user directory. |
|  | Alternative flow 2a: Supervisor edits, deactivates or reactivates an existing account. | 2a.1 System updates the profiles record (name, role or active status) and refreshes the directory. Deactivated accounts are blocked from logging in under UC1. |
|  | Alternative flow 2b: Logged-in user opens "My Profile" (/profile). | 2b.1 System displays the user's full name, work email and read-only role. Supervisors also see a direct link to User Management. |
|  | Alternative flow 3a: Supervisor clicks "Cancel". | 3a.1 System closes the modal without saving changes. |
| **Exception Conditions** | E1 Missing required field: "Please fill in all required fields."<br/>E2 Email already registered: "This email is already registered. Please use a different email."<br/>E3 Password does not meet the rule: "Password must be at least 8 characters and contain letters and numbers."<br/>E4 Non-Supervisor attempts to access /users or /api/admin/users: "Access denied. Only a Supervisor can create user accounts." |  |
| **Business Rules** | BR1 Only the Supervisor can register, edit, deactivate or reactivate user accounts (FR1).<br/>BR2 Exactly two roles are permitted: Supervisor and Engineer.<br/>BR3 Each work email must be unique.<br/>BR4 There is no public sign-up page; Engineers cannot change their own role. |  |
| **Special requirements** | The user directory and modal load within 1–3 seconds (NFR2). Role selection uses clear controls (NFR3). All requests use HTTPS (Section 4.4). |  |
| **Assumptions** | The Supervisor provides initial login credentials securely to the new user in person. |  |
| **Notes and issues** | Traces to FR1 and NFR1 (Chapter 4 Tables 4.6 and 4.7). Open question: forgotten password reset workflow without email (Appendix C, Issue 9). |  |

### 3.2.3 UC3 - Manage Equipment

**Table 3.2.3.1 Manage Equipment Use Case Description**

| Use Case name | UC3 — Manage Equipment | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A. The Supervisor registers a new facilities equipment unit.<br/>B. The Supervisor updates existing equipment details or current operating condition.<br/>C. A Supervisor or Engineer views the facilities equipment register and maintenance history for a unit. |  |
| **Triggering Event** | A facilities equipment unit is added to the plant, relocated, or its operating condition changes (Good / Fair / Bad / Out of Service). |  |
| **Brief Description** | The Supervisor maintains the centralised register of AMKOR Facilities Department equipment (/equipment and /equipment/[id]), such as Chiller, Cooling Tower, Air Compressor, AHU, Vacuum Pump, Generator and Scrubber. Equipment is added via an in-page modal ("Add Equipment") using dropdowns for category and condition, and feeds dropdown selections in UC4 and UC5 (FR2, FR6, SQ1, SQ3). |  |
| **Actor** | Supervisor |  |
| **Related Use Cases** | Includes: UC1: Login. Feeds: UC4: Manage Work Orders, UC5: Manage Preventive Maintenance Schedule and UC7: View Dashboard and Reports. |  |
| **Stakeholders** | Supervisor, Engineer (reads equipment register on-site), Facilities Department management. |  |
| **Preconditions** | 1. The Supervisor is logged in with the supervisor role.<br/>2. Plant area locations (e.g. Substation Utama, Bilik Loji, Control Room) are known. |  |
| **Post conditions** | 1. The facilities equipment record is saved or updated in the equipment table.<br/>2. The unit becomes immediately selectable in work order (UC4) and PM schedule (UC5) dropdowns. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. Supervisor selects "Equipment" (/equipment) from the side navigation. | 1.1 System displays the facilities equipment summary cards (Total, Good, Fair, Bad, Out of Service), search/filter bar and equipment list. |
|  | 2. Supervisor clicks "Add Equipment". | 2.1 System opens the in-page Add Equipment modal (Equipment Name, Category dropdown, Location, Condition dropdown, Description). |
|  | 3. Supervisor enters equipment name, location, selects category and condition (Good / Fair / Bad / Out of Service), and clicks "Save Equipment". | 3.1 System verifies supervisor privileges (E2) and validates mandatory fields (E1).<br/>3.2 System inserts the new record into the equipment table.<br/>3.3 System displays "Equipment saved successfully." and refreshes the list. |
|  | Alternative flow 2a: Supervisor opens an equipment unit (/equipment/[id]) to update its location, category or condition. | 2a.1 System displays equipment details, linked corrective work orders, linked PM schedules and service history.<br/>2a.2 Supervisor edits the fields and saves; system updates the equipment record and confirms "Equipment updated successfully." |
|  | Alternative flow 1a: Supervisor searches or filters equipment by name, category or condition. | 1a.1 System filters the equipment register within 1–3 seconds (NFR2). |
|  | Alternative flow 3a: Supervisor clicks "Cancel". | 3a.1 System closes the modal without saving. |
| **Exception Conditions** | E1 Missing mandatory field: "Please complete all required equipment fields."<br/>E2 Non-Supervisor attempts to add or edit equipment: "Access denied. Only a Supervisor can manage equipment records."<br/>E3 Duplicate equipment name/code warning: "An equipment unit with this name already exists." |  |
| **Business Rules** | BR1 Only Facilities Department equipment is managed (Chiller, Cooling Tower, Air Compressor, AHU, Vacuum Pump, Generator, Scrubber); semiconductor production-line machines are excluded.<br/>BR2 Valid equipment conditions are Good, Fair, Bad (Poor) and Out of Service (FR6).<br/>BR3 Only the Supervisor may add or edit equipment records; Engineers have read-only access to inspect equipment details and history. |  |
| **Special requirements** | Category and condition use dropdowns to minimise typing (NFR3). The register loads within 1–3 seconds on mobile and desktop (NFR2). |  |
| **Assumptions** | Each physical facilities unit is registered once with a clear unit name and plant location. |  |
| **Notes and issues** | Traces to FR2 and FR6 (Chapter 4 Tables 4.6 and 4.7). Open question: equipment manual / warranty fields (Appendix C, Issue 2). |  |

### 3.2.4 UC4 - Manage Work Orders

**Table 3.2.4.1 Manage Work Orders Use Case Description**

| Use Case name | UC4 — Manage Work Orders | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A. The Supervisor creates and assigns a corrective work order.<br/>B. An Engineer reports an equipment breakdown directly on-site from a mobile phone or PC, with an optional breakdown image.<br/>C. The Supervisor or assigned Engineer updates the work order status (Pending / In Progress / Completed, including reverting) with a mandatory reason and work notes.<br/>D. The user views work order details and the automatic status history audit trail. |  |
| **Triggering Event** | A facilities equipment unit (Chiller, Cooling Tower, Air Compressor, AHU, Vacuum Pump, Generator or Scrubber) experiences a breakdown, or corrective maintenance must be assigned, progressed, completed or reverted after testing. |  |
| **Brief Description** | This is the core operational use case. It replaces paper forms, the control-room logbook, Excel files and WhatsApp messages (SQ1, SQ2). Every work order captures all mandatory details (FR6, SQ3), supports optional breakdown image upload to Supabase Storage (FR4), and permits flexible 3-status transitions including reverting (Completed → In Progress, Completed → Pending, In Progress → Pending) where every change requires a reason recorded automatically in status_history (FR5, SQ4). |  |
| **Actor** | Supervisor, Engineer |  |
| **Related Use Cases** | Includes: UC1: Login. Uses equipment from UC3: Manage Equipment. Triggers: UC6: View Notifications. Feeds: UC7: View Dashboard and Reports. |  |
| **Stakeholders** | Supervisor, Engineer, Facilities Department management, plant operations relying on facilities utilities. |  |
| **Preconditions** | 1. The user is logged in (UC1).<br/>2. The target equipment exists in the facilities equipment register (UC3, FR2).<br/>3. For status updates, the work order exists; an Engineer may update only work orders assigned to them. |  |
| **Post conditions** | 1. A work_orders record is saved with status Pending and reported_at = current timestamp.<br/>2. Every status change is logged automatically in status_history (old_status, new_status, changed_by, reason, changed_at).<br/>3. In-app notifications are generated for the Supervisor (new breakdown report / work order closure) and for the assigned Engineer (new work assignment) (FR8).<br/>4. If uploaded, the breakdown image is stored in Supabase Storage and only its storage path / URL is saved in the database. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | Sub-flow A – Create and assign work order (Supervisor)<br/>1. Supervisor opens "Work Orders" (/work-orders) or Dashboard and clicks "New Work Order". | 1.1 System opens the in-page Create Work Order modal with dropdowns for equipment (name and location), priority (Low / Medium / High), condition (Good / Fair / Bad / Out of Service) and assigned Engineer. |
|  | 2. Supervisor selects equipment, enters title and breakdown details, selects priority, condition, due date and assigned Engineer. | 2.1 System validates all mandatory fields (E1). |
|  | 3. Supervisor clicks "Create Work Order". | 3.1 System saves the work order with status Pending, reporter = Supervisor and reported_at = current date/time.<br/>3.2 System inserts the initial audit trail row (null → Pending, reason = "Work order created") into status_history.<br/>3.3 System creates an in-app notification for the assigned Engineer (UC6).<br/>3.4 System displays "Work order submitted successfully." |
|  | Sub-flow B – Report breakdown on-site (Engineer)<br/>4. Engineer clicks "Submit Incident Report" / "Report Breakdown" on mobile or desktop. | 4.1 System opens the in-page Report Breakdown modal (equipment dropdown, title, breakdown details, priority, condition, optional image upload). |
|  | 5. Engineer fills in the breakdown details and optionally captures or chooses a JPG/PNG photo. | 5.1 System validates file format (E2) and uploads the image to Supabase Storage, retaining only the storage path / URL (E3). |
|  | 6. Engineer clicks "Submit Report". | 6.1 System saves the breakdown / work order with status Pending and reporter = Engineer.<br/>6.2 System logs the initial status_history audit entry.<br/>6.3 System creates an in-app notification for the Supervisor: "New breakdown reported: <equipment> at <location>." (UC6).<br/>6.4 System displays "Work order submitted successfully." |
|  | Sub-flow C – Flexible status update with mandatory reason (Supervisor or assigned Engineer)<br/>7. User opens a work order (/work-orders/[id]) and selects a new status (Pending, In Progress or Completed). | 7.1 System checks that the selected status differs from the current status (E6) and requires a reason for the change. |
|  | 8. User enters the reason and optional work notes, then clicks "Update Status". | 8.1 System checks that a reason is provided and that the user is authorised to update this work order (E4, E5).<br/>8.2 System updates work_orders.status; sets completed_at when moved to Completed, or clears completed_at if reverted from Completed.<br/>8.3 System automatically inserts a status_history row (old_status → new_status, changed_by, reason, changed_at).<br/>8.4 System sends an in-app notification on completion/status change and displays "Status updated successfully." |
|  | Sub-flow D – View details and audit trail<br/>9. User opens a work order (/work-orders/[id]). | 9.1 System displays all FR6 details, the attached image preview (if uploaded), work notes and the chronological status_history audit trail. |
|  | Alternative flow 5a: Engineer submits without attaching an image. | 5a.1 System saves the record with breakdown_image_url = null. Image upload is optional (FR4). |
|  | Alternative flow 7a: User reverts a status (Completed → In Progress, Completed → Pending, or In Progress → Pending), for example when post-repair testing fails (SQ4). | 7a.1 System permits the reverse transition and records the reason and timestamp in status_history exactly as in steps 8.1–8.4. |
| **Exception Conditions** | E1 Mandatory field missing: "Please complete all mandatory fields before submitting."<br/>E2 Invalid image file type: "Only JPG or PNG images are allowed."<br/>E3 Image upload error: "Image upload failed. You may submit the report without an image or try again."<br/>E4 Reason missing on status change: "Please enter a reason for this status change."<br/>E5 Engineer attempts to update an unassigned work order: "You can only update work orders assigned to you."<br/>E6 Same status selected: "The work order is already in this status." |  |
| **Business Rules** | BR1 Exactly three work order statuses exist: Pending, In Progress and Completed.<br/>BR2 Any transition between the three statuses is allowed, including reverting (SQ4).<br/>BR3 Every status change must include a reason and is recorded automatically in status_history (who, when, why, old → new) (FR5).<br/>BR4 Every work order records equipment name and location, breakdown details, priority (Low / Medium / High), equipment condition (Good / Fair / Bad / Out of Service), optional breakdown image, report date/time, completion date, reporter name, assigned Engineer and work notes (FR6).<br/>BR5 Only the Supervisor assigns work orders; an Engineer updates only their own assigned work orders.<br/>BR6 A work order can exist without an image (FR4).<br/>BR7 Only facilities equipment is managed. |  |
| **Special requirements** | The Report Breakdown modal must be fully usable on a mobile phone on-site with 44 px minimum touch targets (NFR2). Forms rely on dropdowns to minimise typing (NFR3). Save and status update complete within 1–3 seconds (Section 5.1). |  |
| **Assumptions** | Engineers have internet access on their mobile phones or control-room PC during all three shifts. Each work order covers one equipment unit. |  |
| **Notes and issues** | Traces to FR3, FR4, FR5, FR6 and NFR1 (Chapter 4 Tables 4.6 and 4.7). Open items in Appendix C: Issues 1, 6, 10, 11. |  |

### 3.2.5 UC5 - Manage Preventive Maintenance Schedule

**Table 3.2.5.1 Manage Preventive Maintenance Schedule Use Case Description**

| Use Case name | UC5 — Manage Preventive Maintenance Schedule | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | The Supervisor creates, updates, completes or deactivates a recurring preventive maintenance (PM) schedule for a facilities equipment unit. |  |
| **Triggering Event** | A facilities equipment unit (such as Chiller, AHU, Cooling Tower or Air Compressor) requires scheduled periodic servicing, or an existing PM schedule needs adjustment. |  |
| **Brief Description** | The Supervisor manages the dedicated PM schedule register (/preventive) via an in-page modal ("New PM Schedule"), setting the facilities equipment, servicing frequency (Weekly / Monthly / Quarterly / Yearly), next due date and assigned Engineer. Preventive schedules are stored separately from corrective work orders and automatically trigger in-app reminders 1 day before and on the due date (FR7, FR8, SQ5, SQ9). |  |
| **Actor** | Supervisor |  |
| **Related Use Cases** | Includes: UC1: Login. Uses equipment from UC3: Manage Equipment. Triggers: UC6: View Notifications. Feeds: UC7: View Dashboard and Reports (combined Corrective + Preventive view). |  |
| **Stakeholders** | Supervisor, assigned Engineer, Facilities Department management. |  |
| **Preconditions** | 1. The Supervisor is logged in with the supervisor role.<br/>2. The equipment unit (UC3) and Engineer account (UC2) already exist. |  |
| **Post conditions** | 1. A pm_schedules record is created or updated.<br/>2. Active schedules generate in-app due reminders automatically 1 day before and on next_due_date.<br/>3. The schedule appears in the combined dashboard view (UC7). |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. Supervisor selects "PM Schedule" (/preventive) from the side navigation. | 1.1 System displays PM summary cards (Total PM, Scheduled, In Progress, Overdue, Completed), search/frequency/equipment filters and the PM schedule register. |
|  | 2. Supervisor clicks "New PM Schedule". | 2.1 System opens the in-page New PM Schedule modal with dropdowns for equipment, frequency (Weekly / Monthly / Quarterly / Yearly) and assigned Engineer, plus a date picker for next due date. |
|  | 3. Supervisor completes the form and clicks "Save Schedule". | 3.1 System verifies supervisor privileges (E3) and validates all fields and due date (E1, E2).<br/>3.2 System saves the record to pm_schedules with is_active = true.<br/>3.3 System displays "PM schedule saved successfully." and updates the register. |
|  | 4. (System, daily automated check) — | 4.1 System checks active PM schedules against the current date.<br/>4.2 For schedules due tomorrow, system inserts an in-app notification: "PM due tomorrow: <equipment>."<br/>4.3 For schedules due today, system inserts an in-app notification: "PM due today: <equipment>."<br/>4.4 Reminders are delivered in-app to the assigned Engineer and the Supervisor (UC6). |
|  | Alternative flow 3a: Supervisor edits an existing PM schedule. | 3a.1 System updates the schedule and displays "PM schedule saved successfully." |
|  | Alternative flow 3b: Supervisor deactivates a PM schedule. | 3b.1 System sets is_active = false so no further reminders are generated. |
|  | Alternative flow 3c: Supervisor or assigned Engineer marks a PM routine as completed. | 3c.1 System records completion and advances next_due_date by one frequency interval (e.g. +1 month for Monthly). |
| **Exception Conditions** | E1 Missing field: "Please select equipment, frequency, a future due date and an Engineer."<br/>E2 Past due date: "The next due date cannot be in the past."<br/>E3 Engineer attempts to create or edit PM schedules: "Access denied. Only a Supervisor can manage PM schedules." |  |
| **Business Rules** | BR1 Only the Supervisor can create, edit or deactivate PM schedules (FR7).<br/>BR2 Frequency must be Weekly, Monthly, Quarterly or Yearly.<br/>BR3 Reminders are in-app only, triggered 1 day before and on the due date (FR8, SQ9).<br/>BR4 Preventive maintenance is stored in its own pm_schedules table, separate from corrective work_orders. |  |
| **Special requirements** | PM schedules load within 1–3 seconds (NFR2) and use dropdowns for equipment, frequency and assignee (NFR3). |  |
| **Assumptions** | The daily due-date check runs reliably on the cloud hosting platform. |  |
| **Notes and issues** | Traces to FR7 (and triggers FR8 notifications) (Chapter 4 Tables 4.6 and 4.7). Open questions: PM approval (Issue 4) and PM completion history (Issue 12). |  |

### 3.2.6 UC6 - View Notifications

**Table 3.2.6.1 View Notifications Use Case Description**

| Use Case name | UC6 — View Notifications | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A Supervisor or Engineer views their in-app maintenance notifications, checks unread alerts via the sidebar/top-bar badge, marks notifications as read and opens the linked work order or PM schedule. |  |
| **Triggering Event** | A new breakdown / work order is reported (UC4), a work order is assigned or completed (UC4), a PM schedule reaches 1 day before or the due date (UC5), or the user clicks the notification bell / "Notifications" menu item. |  |
| **Brief Description** | FMMS delivers all alerts strictly as in-app notifications (/notifications and top-bar notification bell menu) without SMS, WhatsApp or email (FR8, SQ9). Each user sees only their own notifications, with a live unread count badge in the sidebar and top bar, unread highlighting, one-click mark as read, mark all as read, and direct navigation to the related work order or PM schedule. |  |
| **Actor** | Supervisor, Engineer |  |
| **Related Use Cases** | Includes: UC1: Login. Triggered by: UC4: Manage Work Orders and UC5: Manage Preventive Maintenance Schedule. |  |
| **Stakeholders** | Supervisor, Engineer, Facilities Department management. |  |
| **Preconditions** | 1. The user is logged in (UC1).<br/>2. One or more in-app notifications exist for the user (or the empty state is shown). |  |
| **Post conditions** | 1. Viewed notifications are updated to is_read = true in the notifications table.<br/>2. The unread notification count badge updates immediately.<br/>3. Clicking a linked notification navigates to the corresponding work order or PM schedule. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. User clicks the notification bell in the header or selects "Notifications" (/notifications) from the side navigation. | 1.1 System queries the notifications table filtered strictly by user_id = current user, sorted newest first.<br/>1.2 System displays the notification list with unread items highlighted and shows the live unread count badge. (E1) |
|  | 2. User clicks a notification or clicks "Mark read". | 2.1 System updates is_read = true for that notification in Supabase PostgreSQL.<br/>2.2 System decrements the unread count badge immediately.<br/>2.3 If linked to a work order or PM schedule, the user can open the related record directly. |
|  | Alternative flow 2a: User clicks "Mark All as Read". | 2a.1 System updates all unread notifications for the current user to is_read = true and resets the unread badge to 0. |
|  | Alternative flow 1a: User views recent notifications on the Dashboard. | 1a.1 System displays the user's latest in-app notifications with a "View all notifications" link to /notifications. |
| **Exception Conditions** | E1 No notifications exist: "No notifications logged for your account yet."<br/>E2 Network / database error loading alerts: "Unable to load notifications. Please refresh and try again." |  |
| **Business Rules** | BR1 Notifications are IN-APP ONLY — no SMS, WhatsApp or email notifications are sent (FR8, SQ9).<br/>BR2 Notifications are strictly role- and user-scoped: users see only notifications addressed to their own user_id (NFR1).<br/>BR3 Automatic reminders fire 1 day before and on the PM due date (SQ5), and when a new breakdown / work order is created or completed (SQ9). |  |
| **Special requirements** | Unread badge refreshes automatically without requiring a full page reload; notification list loads within 1–3 seconds on mobile and desktop (NFR2, NFR4). |  |
| **Assumptions** | Supervisors and Engineers check FMMS regularly during their shifts. |  |
| **Notes and issues** | Traces to FR8 and NFR1 (Chapter 4 Tables 4.6 and 4.7). Open question: explicit notification type & PM schedule foreign key in the conceptual ERD (Appendix C, Issue 5). |  |

### 3.2.7 UC7 - View Dashboard and Reports

**Table 3.2.7.1 View Dashboard and Reports Use Case Description**

| Use Case name | UC7 — View Dashboard and Reports | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A. A Supervisor or Engineer opens the role-scoped Dashboard to monitor KPI counts, data visualization charts and the combined Corrective + Preventive maintenance table.<br/>B. The user searches by equipment name and filters by priority, type or status (paginated 10 records per page).<br/>C. The Supervisor opens Reports (/reports) or clicks Export to download full maintenance history as a single PDF file or CSV file in one click. |  |
| **Triggering Event** | The user logs in (UC1), selects "Dashboard" or "Reports" from the side navigation, searches for maintenance records, or needs an audit report. |  |
| **Brief Description** | The Dashboard displays clickable KPI summary cards (Pending, In Progress, Completed, Overdue Alerts), interactive data visualization charts (maintenance trends and equipment downtime computed strictly from maintenance records — Proposal Section 2.6.2, Miller & Poole 1993), and one combined view of Corrective Work Orders and Preventive Schedules paginated at 10 records per page (FR11, SQ7, PQ10). Users search by equipment name and filter by priority (FR10, SQ6). The Supervisor exports full maintenance history as a single PDF file (jsPDF + jspdf-autotable) or CSV file in one click (FR9, SQ7). |  |
| **Actor** | Supervisor, Engineer (role-scoped; Reports / Export Supervisor only) |  |
| **Related Use Cases** | Includes: UC1: Login. Aggregates data from UC3: Manage Equipment, UC4: Manage Work Orders, UC5: Manage Preventive Maintenance Schedule and UC6: View Notifications. |  |
| **Stakeholders** | Supervisor, Engineer, Facilities Department management and auditors (report readers). |  |
| **Preconditions** | 1. The user is logged in (UC1).<br/>2. For PDF/CSV export and /reports access, the user has the supervisor role. |  |
| **Post conditions** | 1. The dashboard displays accurate, role-scoped counts, charts and combined records.<br/>2. Search and filter results update within 1–3 seconds and reset pagination to page 1.<br/>3. When exported by the Supervisor, exactly one single PDF file or one CSV file containing the filtered maintenance history is downloaded. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. User opens the Dashboard (/dashboard/supervisor or /dashboard/engineer). | 1.1 System loads data strictly by role: the Supervisor receives all equipment, work orders, PM schedules and charts; the Engineer receives only own assigned work orders, own PM schedules and own performance charts (E3).<br/>1.2 System displays 4 clickable KPI summary cards, data visualization charts and the combined Corrective + Preventive table (10 records per page).<br/>1.3 System applies consistent colour-coding across badges, cards and status charts: Green = Completed on time, Yellow/Amber = In Progress approaching deadline, Red = Overdue. |
|  | 2. User enters an equipment name in the search box, selects a priority (Low / Medium / High), switches type (All / Corrective / Preventive) or clicks a KPI card. | 2.1 System filters the combined table within 1–3 seconds and resets to page 1. (E1)<br/>2.2 User navigates pages using Prev / page numbers / Next (10 records per page). |
|  | 3. Supervisor opens "Reports" (/reports) or uses the dashboard export bar, applies desired filters, and clicks "Export PDF" or "Export CSV". | 3.1 System verifies the supervisor role (E4) and gathers all filtered maintenance history records (not limited to the current table page). (E2)<br/>3.2 System generates one single PDF file (via jsPDF + jspdf-autotable with title, generated date, selected filters, table, summary and footer) or one CSV file and starts browser download. |
|  | Alternative flow 2a: User clicks "Reset". | 2a.1 System clears all search and filter selections and restores the full role-scoped view. |
| **Exception Conditions** | E1 No matching records: "No matching maintenance records found."<br/>E2 Nothing to export: "There is no data to export for the selected filter."<br/>E3 Data loading failure: "Unable to load dashboard data. Please refresh the page or try again later."<br/>E4 Engineer attempts to open /reports: "Access denied. Reports are available to Supervisors only." |  |
| **Business Rules** | BR1 The dashboard always combines corrective work orders and preventive schedules in one main view (FR11).<br/>BR2 Visual charts (maintenance trends and equipment downtime) must accompany tables (Proposal Section 2.6.2, Miller & Poole 1993).<br/>BR3 Downtime charts are computed strictly from maintenance records (no IoT or sensor data).<br/>BR4 Proposal Section 2.6.4 colour-coding applies consistently: Green = Completed on time, Yellow/Amber = In Progress approaching deadline, Red = Overdue; Priority badges remain visually distinct from status.<br/>BR5 Export generates one single PDF file or one CSV file per click (FR9) and is restricted to Supervisors.<br/>BR6 Engineer views are strictly role-scoped to their own assigned work and own PM schedules (NFR1). |  |
| **Special requirements** | Dashboard and search results load within 1–3 seconds and adapt responsively to mobile phones and desktop monitors (NFR2). Combined table uses 10-per-page pagination so on-site mobile users do not have to scroll excessively. |  |
| **Assumptions** | Stakeholders and auditors can view standard PDF and CSV files. |  |
| **Notes and issues** | Traces to FR9, FR10, FR11, NFR1, NFR2 and NFR3 (Chapter 4 Tables 4.6 and 4.7). Open item: work order due-date deadline rule (Appendix C, Issue 11). |  |

---

# 4. External Interface Requirements

## 4.1 User Interfaces

FMMS uses a clean, high-contrast corporate interface aligned with AMKOR Technology Malaysia branding: a fixed Deep Navy (#0B1F3F) outer shell and left navigation sidebar featuring the AMKOR Technology logo, a floating Warm Cream (#F9F6EF) content panel whose active sidebar tab connects seamlessly into the workspace, pure white (#FFFFFF) content cards, and Soft Gold (#C9A55C) primary action buttons. Common creation actions (Provision New User, Add Equipment, New Work Order, New PM Schedule, Report Breakdown) open as in-page modal dialogs without losing page context. Buttons meet a 44 px minimum touch target, icons always have text labels, most inputs use dropdowns, and the layout adapts responsively across phone, tablet and desktop screens. Consistent with Proposal Section 2.6.4, Green, Yellow/Amber and Red indicate Completed on time, In Progress approaching deadline, and Overdue across status badges, KPI cards and status charts. The Log In page is shown in Figure 4.1.1 and User Management in Figure 4.1.2.

![Figure 4.1.1 Log In Page (/login)](./srs-figures/fig-4-1-1-login.png)

*Figure 4.1.1 Log In Page (/login)*

```mermaid
flowchart TB
  subgraph P["Log In Page (/login)"]
    L1["Amkor Technology Logo + FMMS Title"]
    L2["Work Email input"]
    L3["Password input + show/hide"]
    L4["Sign In button (Soft Gold)"]
    L5["RBAC Notice: Accounts created by Supervisor only (2 roles: Supervisor, Engineer)"]
  end
  L1 --> L2 --> L3 --> L4 --> L5
```

![Figure 4.1.2 User Management & Provision User Modal (/users)](./srs-figures/fig-4-1-2-create-user.png)

*Figure 4.1.2 User Management & Provision User Modal (/users)*

```mermaid
flowchart TB
  subgraph P["User Management Page (/users — Supervisor Only)"]
    N["Deep Navy Side Navigation + Warm Cream Connected Active Tab"]
    subgraph F["Provision New User Modal (In-Page)"]
      F1["Full Name"]
      F2["Work Email"]
      F3["Initial Password (min 8 chars)"]
      F4["Role selection: Supervisor | Engineer"]
      F5["Cancel | Provision User"]
    end
    T["Registered User Directory Table (Edit / Deactivate)"]
  end
  N --- F
  F --- T
```

### 4.1.1 Supervisor Interface

After logging in, the Supervisor lands on the Supervisor Dashboard (/dashboard/supervisor), shown in Figure 4.1.1.1. It presents four clickable KPI summary cards (Pending, In Progress, Completed, Overdue Alerts), interactive data visualization charts (Maintenance Trends, Equipment Downtime computed from maintenance records only, Work Orders by Status, Equipment Type, Priority and PM Compliance), and a combined Corrective + Preventive operations table with search, priority/status filters, 10-records-per-page pagination and one-click PDF/CSV export, followed by Recent In-App Notifications. The fixed side navigation lists Dashboard, Equipment, Work Orders, PM Schedule, Notifications (with live unread badge), Reports and My Profile. Figure 4.1.1.2 shows the Equipment Management page (/equipment), Figure 4.1.1.3 shows the Work Order Detail & Audit Trail page (/work-orders/[id]), and Figure 4.1.1.4 shows the Report Generation page (/reports).

![Figure 4.1.1.1 Supervisor Dashboard Page (/dashboard/supervisor)](./srs-figures/fig-4-1-1-1-supervisor-dashboard.png)

*Figure 4.1.1.1 Supervisor Dashboard Page (/dashboard/supervisor)*

```mermaid
flowchart TB
  subgraph P["Supervisor Dashboard (/dashboard/supervisor)"]
    NAV["Side nav: Dashboard, Equipment, Work Orders, PM Schedule, Notifications, Reports, My Profile"]
    TOP["Header + Role Badge + Notification Bell + Generate Reports + New Work Order"]
    K["4 Clickable KPI Cards: Pending | In Progress | Completed | Overdue Alerts"]
    C1["Charts: Maintenance Trends (Corrective vs PM) + Equipment Downtime (Records Only)"]
    C2["Charts: Work Orders by Status + Equipment Type + Priority + PM Compliance"]
    L["Combined Corrective + Preventive Table (Search, Priority Filter, 10/page Pagination, PDF/CSV Export)"]
  end
  NAV --- TOP --- K --- C1 --- C2 --- L
```

![Figure 4.1.1.2 Equipment Management Page (/equipment)](./srs-figures/fig-4-1-1-2-equipment.png)

*Figure 4.1.1.2 Equipment Management Page (/equipment)*

```mermaid
flowchart TB
  subgraph P["Equipment Management Page (/equipment)"]
    H["Summary Cards: Total Equipment | Good | Fair | Bad | Out of Service + Add Equipment"]
    F["Search by Name/Location + Condition & Category Filters"]
    G["Facilities Equipment Cards: Chiller, Cooling Tower, Air Compressor, AHU, Vacuum Pump, Generator, Scrubber"]
    M["Add / Edit Equipment Modal (In-Page)"]
  end
  H --> F --> G --> M
```

![Figure 4.1.1.3 Work Order Detail & Audit Trail Page (/work-orders/[id])](./srs-figures/fig-4-1-1-3-work-order.png)

*Figure 4.1.1.3 Work Order Detail & Audit Trail Page (/work-orders/[id])*

```mermaid
flowchart TB
  subgraph P["Work Order Detail Page (/work-orders/[id])"]
    H["Header: Title, Equipment, Location, Priority, Condition, Status Badge"]
    D["FR6 Details: Breakdown description, Reporter, Assigned Engineer, Timestamps, Optional Image"]
    S["Update Status (Pending | In Progress | Completed, revert allowed) + Mandatory Reason + Work Notes"]
    A["Automatic Audit Trail (status_history): Old -> New, Changed By, Reason, Timestamp"]
  end
  H --> D --> S --> A
```

![Figure 4.1.1.4 Report Generation Page (/reports)](./srs-figures/fig-4-1-1-4-report.png)

*Figure 4.1.1.4 Report Generation Page (/reports)*

```mermaid
flowchart TB
  subgraph P["Reports & Export Page (/reports — Supervisor Only)"]
    F["Filters: Report Type, Date Range, Equipment, Priority, Status"]
    PV["Maintenance History Preview Table"]
    E["One-Click Export PDF (jsPDF + jspdf-autotable, Single File) | Export CSV"]
  end
  F --> PV --> E
```

### 4.1.2 Engineer Interface

After logging in, the Engineer lands on the Engineer Dashboard (/dashboard/engineer), shown in Figure 4.1.2.1. The Engineer's navigation is strictly role-scoped (Dashboard, Equipment, Work Orders, Notifications, My Profile) and hides Supervisor-only modules (PM Schedule management, Reports, User Management). The dashboard shows only the Engineer's own assigned work orders, own PM schedules, personal performance charts and own in-app notifications. From a mobile phone on-site, the Engineer reports a breakdown with an optional photo via the in-page Report Breakdown modal shown in Figure 4.1.2.2.

![Figure 4.1.2.1 Engineer Dashboard Page (/dashboard/engineer)](./srs-figures/fig-4-1-2-1-engineer-dashboard.png)

*Figure 4.1.2.1 Engineer Dashboard Page (/dashboard/engineer)*

```mermaid
flowchart TB
  subgraph P["Engineer Dashboard (/dashboard/engineer — Own Records Only)"]
    NAV["Role-Scoped Side Nav: Dashboard, Equipment, Work Orders, Notifications, My Profile"]
    K["4 Clickable KPI Cards: My Pending | My In Progress | My Completed | My Overdue Alerts"]
    R["Submit Incident Report / Report Breakdown Button (In-Page Modal)"]
    C["Engineer-Scoped Charts + Combined My Work Orders & My PM Schedules (10/page)"]
    N["My Recent In-App Notifications"]
  end
  NAV --- K --- R --- C --- N
```

![Figure 4.1.2.2 Report Breakdown Modal (Mobile On-Site)](./srs-figures/fig-4-1-2-2-report-breakdown.png)

*Figure 4.1.2.2 Report Breakdown Modal (Mobile On-Site)*

```mermaid
flowchart TB
  subgraph P["Report Breakdown Modal (Mobile On-Site)"]
    E["Facilities Equipment Dropdown (Name — Location)"]
    T["Issue Title"]
    D["Breakdown Details"]
    PR["Priority: Low | Medium | High"]
    CO["Condition: Good | Fair | Bad | Out of Service"]
    IM["Optional Breakdown Image Upload (Supabase Storage)"]
    S["Submit Report"]
  end
  E --> T --> D --> PR --> CO --> IM --> S
```

## 4.2 Hardware Interfaces

FMMS runs on any device with a screen, an internet connection and a modern web browser. This includes office PCs, the control-room PC and Engineers' smartphones. A minimum of 4 GB RAM is recommended. A phone camera is used only when the Engineer chooses to attach a breakdown image. No special hardware, sensors or scanners are required.

## 4.3 Software Interfaces

The Next.js (TypeScript, App Router) application connects to Supabase PostgreSQL, which stores all user profile, equipment, work order, status history, PM schedule and notification records protected by Row-Level Security (RLS). Supabase Auth handles email/password login and sessions. Supabase Storage keeps optional breakdown images (bucket request-images), and only the storage path / URL is saved in the database. jsPDF with jspdf-autotable generates the single-file PDF report in the browser, and CSV files are generated from the same filtered dataset. FMMS does not connect to any external billing or messaging gateway.

## 4.4 Communications Interfaces

All data between the browser and FMMS, including login credentials, is sent over HTTPS with SSL/TLS encryption. The browser communicates with the system using standard HTTP request methods (GET, POST, PATCH and DELETE) through modern browsers such as Google Chrome and Microsoft Edge. There are no external SMS gateways, email services or financial transaction interfaces.

---

# 5. Other Nonfunctional Requirements

## 5.1 Performance Requirements

- Dashboard and other pages should load within 1 to 3 seconds (NFR2, SQ10).
- Search and filter results by equipment name and priority should appear within 1 to 3 seconds (FR10, SQ6).
- Creating a work order or updating its status should complete within a few seconds.
- Exporting a filtered report to PDF or CSV should finish within a few seconds for normal monthly data.
- The system should stay responsive during shift changes and busy periods when several users report and update work at the same time.

## 5.2 Safety Requirements

- The database is backed up daily so that maintenance data is not lost.
- After a server or disk failure, the most recent backup is restored.
- Physical paper records are kept in parallel during the trial period.

## 5.3 Security Requirements

- Access is role-based: Supervisor or Engineer, enforced in both Next.js middleware and Supabase Row-Level Security (NFR1, SQ8).
- Login requires a valid registered email and a matching password.
- Passwords are stored hashed and must have at least 8 characters with letters and numbers.
- An account is locked for 15 minutes after 5 failed login attempts.
- A session expires after 30 minutes of inactivity.
- A password reset link is valid for 30 minutes (delivery channel: Appendix C, Issue 9).
- An Engineer cannot change their own role.
- Only the Supervisor can create accounts (UC2), manage equipment records (UC3), manage PM schedules (UC5) and export full reports (UC7).
- Login activity and every work order status change are recorded in an audit log.
- Personal data is handled in line with the Personal Data Protection Act 2010 (PDPA) and is not shared with third parties.
- No bank or card details are stored, because FMMS does not handle financial transactions.

## 5.4 Software Quality Attributes

### Reliability

- FMMS is available 24/7 to support the 3-shift plant operation (NFR4).
- Dashboard counts, charts and reports are calculated from the latest saved records.

### Usability

- Simple menus, big clear buttons (44 px minimum touch target) and the same layout on every page (NFR3).
- Common tasks, such as reporting a breakdown or creating a work order, open as in-page modals in as few steps as possible.
- Combined dashboard records are paginated at 10 records per page so recent notifications remain easily reachable.
- Important functions are reachable directly from the dashboard and fixed side navigation.

### Portability

- FMMS is responsive and works on phones, tablets and computers through a modern browser (NFR2).

---

# 6. Other Requirements

FMMS should support two languages, English and Bahasa Malaysia, so that all Facilities Department users can understand the interface. Labels, messages and reports should be available in both languages.

The following enhancements are outside the current scope. They are recorded only as suggestions for future work and are not part of the current system:

- Future work: WhatsApp notifications.
- Future work: Sensor / IoT monitoring of facilities equipment.
- Future work: Predictive maintenance.
- Future work: Spare-parts inventory.

---

# Appendix A: Glossary

- Administrator / Supervisor – User role with full administrative control of FMMS (UC1–UC7).
- Audit Trail – An automatic record of who changed a work order status, when, why, and from which status to which status.
- Breakdown Report – A corrective maintenance report submitted by an Engineer on-site when facilities equipment fails.
- Corrective Maintenance – Repair work done after equipment fails; recorded as a Work Order.
- CSV – Comma-Separated Values file that opens in Excel.
- Dashboard – The main page that shows KPI counts, visual charts and the combined corrective and preventive view.
- Engineer – User role that combines engineer and on-site technician duties (UC1, UC4, UC6, UC7).
- Equipment – A facilities equipment unit, such as a Chiller, Cooling Tower, Air Compressor, AHU, Vacuum Pump, Generator or Scrubber.
- Equipment Condition – Good, Fair, Bad (Poor) or Out of Service.
- In-App Notification – A message shown inside FMMS through the notification bell and Notifications page.
- PDF – Portable Document Format; FMMS exports one single PDF file per report using jsPDF and jspdf-autotable.
- PM Schedule – A planned preventive maintenance task with a frequency and next due date.
- Preventive Maintenance (PM) – Planned servicing done before equipment fails.
- Priority – Urgency of a work order: Low, Medium or High.
- RAD – Rapid Application Development, the modified 4-phase methodology used in this project.
- RLS – Row-Level Security in Supabase PostgreSQL that enforces role-based data access at database level.
- Status History – The table that stores every work order status change.
- Supabase – Cloud platform providing the PostgreSQL database, Auth and Storage.
- Vercel – Cloud platform that hosts FMMS.
- Work Order – A record of corrective maintenance work with status Pending, In Progress or Completed.

---

# Appendix B: Analysis Models

## B.1 Domain Class Diagram

Figure B.1 shows the Domain Class Diagram of FMMS. It has exactly six domain classes, matching Chapter 4 Revised Tables 4.10 and 4.16.

![Figure B.1 Domain Class Diagram](./srs-figures/fig-b-1-domain-class.png)

*Figure B.1 Domain Class Diagram*

```mermaid
classDiagram
  direction LR
  class profiles {
    +UUID id PK
    +String full_name
    +Enum role [supervisor | engineer]
    +Timestamp created_at
  }
  class equipment {
    +UUID id PK
    +String name
    +String location
    +String category
    +Enum condition [Good | Fair | Bad | Out of Service]
    +Timestamp created_at
  }
  class work_orders {
    +UUID id PK
    +UUID equipment_id FK
    +String title
    +Text description
    +Enum priority [Low | Medium | High]
    +Enum status [Pending | In Progress | Completed]
    +String breakdown_image_url [nullable]
    +Timestamp reported_at
    +Timestamp completed_at
    +UUID reporter_id FK
    +UUID assigned_engineer_id FK
    +Text work_notes
    +Timestamp created_at
  }
  class status_history {
    +UUID id PK
    +UUID work_order_id FK
    +String old_status
    +String new_status
    +UUID changed_by FK
    +Text reason
    +Timestamp changed_at
  }
  class pm_schedules {
    +UUID id PK
    +UUID equipment_id FK
    +Enum frequency [Weekly | Monthly | Quarterly | Yearly]
    +Date next_due_date
    +UUID assigned_engineer_id FK
    +Boolean is_active
  }
  class notifications {
    +UUID id PK
    +UUID user_id FK
    +UUID work_order_id FK [nullable]
    +Text message
    +Boolean is_read
    +Timestamp created_at
  }
  equipment "1" --> "0..*" work_orders : has
  work_orders "1" *-- "0..*" status_history : records
  equipment "1" --> "0..*" pm_schedules : scheduled for
  profiles "1" --> "0..*" notifications : receives
  profiles "1" --> "0..*" work_orders : reports / is assigned
  profiles "1" --> "0..*" status_history : changes
  profiles "1" --> "0..*" pm_schedules : is assigned
  work_orders "0..1" --> "0..*" notifications : referenced by
```

profiles stores each user's full name and role (supervisor or engineer); email and hashed password are managed by Supabase Auth. equipment stores each facilities equipment unit with its plant location, category and operating condition. work_orders stores each corrective maintenance job and links to one equipment unit, the reporter and the assigned Engineer. status_history stores every status change of a work order with the reason, user and timestamp; one work order has many status_history rows. pm_schedules stores the preventive maintenance plan for an equipment unit with frequency, next due date, assigned Engineer and an active flag; one equipment unit can have many PM schedules. notifications stores in-app messages for a user and can optionally reference a work order; one user can have many notifications. Implementation note: in the live Next.js + Supabase codebase, these six domain entities are directly backed by Supabase tables (with supporting breakdown intake and image attachment metadata linked to work_orders and Supabase Storage).

## B.2 System Sequence Diagrams

Figures B.2.1 to B.2.7 show one system sequence diagram for each of the seven use cases (UC1–UC7). Each uses the lifelines Actor → FMMS Web UI → System (Next.js App Router / API) → Supabase (Auth / PostgreSQL / Storage), with alt, opt and loop fragments for validation and exception handling.

### B.2.1 UC1: Login

Figure B.2.1 shows authentication via Supabase Auth and role-based redirection.

![Figure B.2.1 System Sequence Diagram for UC1: Login](./srs-figures/fig-b-2-1-seq-uc1-login.png)

*Figure B.2.1 System Sequence Diagram for UC1: Login*

```mermaid
sequenceDiagram
  autonumber
  actor U as Supervisor / Engineer
  participant UI as FMMS Web UI (/login)
  participant SYS as System (Next.js App Router)
  participant DB as Supabase (Auth + PostgreSQL)
  U->>UI: Open FMMS URL
  UI-->>U: Display Log In page (no self-registration link)
  U->>UI: Enter registered work email and password, click "Sign In"
  UI->>SYS: signInWithPassword(email, password)
  SYS->>DB: Verify credentials via Supabase Auth
  alt Account locked (5 failed attempts)
    DB-->>SYS: Locked
    SYS-->>UI: Lockout error
    UI-->>U: "Your account is locked for 15 minutes after 5 failed login attempts. Please try again later."
  else Invalid email or password
    DB-->>SYS: Invalid credentials
    SYS-->>UI: Auth error
    UI-->>U: "Invalid email or password."
  else Valid credentials
    DB-->>SYS: Active session token
    SYS->>DB: Query profiles (role, is_active) for user id
    DB-->>SYS: role, is_active
    alt Account deactivated (is_active = false)
      SYS-->>UI: Inactive error
      UI-->>U: "Your account has been deactivated. Please contact the Supervisor."
    else role = supervisor
      SYS-->>UI: Redirect to /dashboard/supervisor
    else role = engineer
      SYS-->>UI: Redirect to /dashboard/engineer
    end
    UI-->>U: Display role-scoped dashboard
  end
```

### B.2.2 UC2: Manage Users

Figure B.2.2 shows how the Supervisor provisions and manages user accounts via /api/admin/users.

![Figure B.2.2 System Sequence Diagram for UC2: Manage Users](./srs-figures/fig-b-2-2-seq-uc2-manage-users.png)

*Figure B.2.2 System Sequence Diagram for UC2: Manage Users*

```mermaid
sequenceDiagram
  autonumber
  actor S as Supervisor
  participant UI as FMMS Web UI (/users)
  participant SYS as System (Next.js /api/admin/users)
  participant DB as Supabase (Auth + PostgreSQL)
  S->>UI: Open "User Management" and click "Provision New User"
  UI-->>S: Display Provision New User modal (Full Name, Email, Password, Role dropdown)
  S->>UI: Enter full name, work email, initial password, select role (Supervisor or Engineer)
  UI->>SYS: POST /api/admin/users (fullName, email, password, role)
  SYS->>SYS: Verify current session role = supervisor
  alt Current user is not Supervisor
    SYS-->>UI: 403 Forbidden
    UI-->>S: "Access denied. Only a Supervisor can create user accounts."
  else Current user is Supervisor
    SYS->>SYS: Validate required fields, email format, password >= 8 chars
    alt Validation fails
      SYS-->>UI: 400 Validation error
      UI-->>S: "Please fill in all required fields." / password rule message
    else Valid input
      SYS->>DB: Check email uniqueness
      alt Email already registered
        DB-->>SYS: Duplicate email
        SYS-->>UI: 409 Conflict
        UI-->>S: "This email is already registered. Please use a different email."
      else Email is unique
        SYS->>DB: Create Auth user + insert profiles(full_name, role)
        DB-->>SYS: New user profile
        SYS-->>UI: 201 Created
        UI-->>S: "Account created successfully." and refresh user table
      end
    end
  end
  opt Supervisor updates role or active status
    S->>UI: Click "Edit" or "Deactivate / Reactivate" on user row
    UI->>SYS: PATCH /api/admin/users (userId, updates)
    SYS->>DB: Update profiles record
    DB-->>SYS: Updated row
    SYS-->>UI: Success
    UI-->>S: Refresh user directory
  end
```

### B.2.3 UC3: Manage Equipment

Figure B.2.3 shows how the Supervisor registers and updates facilities equipment records.

![Figure B.2.3 System Sequence Diagram for UC3: Manage Equipment](./srs-figures/fig-b-2-3-seq-uc3-manage-equipment.png)

*Figure B.2.3 System Sequence Diagram for UC3: Manage Equipment*

```mermaid
sequenceDiagram
  autonumber
  actor S as Supervisor
  participant UI as FMMS Web UI (/equipment)
  participant SYS as System (Next.js App Router)
  participant DB as Supabase PostgreSQL
  S->>UI: Open "Equipment" from side navigation
  UI->>SYS: getEquipment()
  SYS->>DB: Select all rows from equipment
  DB-->>SYS: Equipment list
  SYS-->>UI: Equipment records
  UI-->>S: Display facilities equipment list and condition summary
  S->>UI: Click "Add Equipment"
  UI-->>S: Display Add Equipment modal (Name, Location, Category, Condition dropdown)
  S->>UI: Enter equipment name, plant location, category, condition, click "Save"
  UI->>SYS: createEquipment(name, location, category, condition)
  SYS->>SYS: Verify role = supervisor and validate mandatory fields
  alt Non-Supervisor user
    SYS-->>UI: 403 Forbidden
    UI-->>S: "Access denied. Only a Supervisor can manage equipment records."
  else Missing mandatory field
    SYS-->>UI: Validation error
    UI-->>S: "Please complete all required equipment fields."
  else Valid input
    SYS->>DB: Insert into equipment(name, location, category, condition)
    DB-->>SYS: Saved equipment id
    SYS-->>UI: Success
    UI-->>S: "Equipment saved successfully." and refresh list
  end
  opt Supervisor updates equipment details or condition
    S->>UI: Open equipment detail (/equipment/[id]) and update condition/location
    UI->>SYS: updateEquipment(id, updates)
    SYS->>DB: Update equipment row
    DB-->>SYS: Updated row
    SYS-->>UI: Success
    UI-->>S: "Equipment updated successfully."
  end
```

### B.2.4 UC4: Manage Work Orders

Figure B.2.4 shows creating or reporting a work order with an optional image, and updating its status flexibly with a mandatory reason and automatic audit trail.

![Figure B.2.4 System Sequence Diagram for UC4: Manage Work Orders](./srs-figures/fig-b-2-4-seq-uc4-manage-work-orders.png)

*Figure B.2.4 System Sequence Diagram for UC4: Manage Work Orders*

```mermaid
sequenceDiagram
  autonumber
  actor A as Supervisor / Engineer
  participant UI as FMMS Web UI (/work-orders, /requests)
  participant SYS as System (Next.js App Router)
  participant DB as Supabase (PostgreSQL + Storage)
  A->>UI: Click "New Work Order" (Supervisor) or "Report Breakdown" (Engineer)
  UI->>SYS: Load facilities equipment list (and Engineer list for Supervisor)
  SYS->>DB: Select equipment (and profiles where role = engineer)
  DB-->>SYS: Dropdown lists
  SYS-->>UI: Form dropdown data
  UI-->>A: Display in-page modal form
  A->>UI: Select equipment, enter title, description, priority, condition
  opt Engineer attaches breakdown image (optional)
    A->>UI: Choose JPG/PNG photo
    UI->>SYS: uploadRequestImage(file)
    SYS->>DB: Store image in Supabase Storage
    alt Invalid file or upload error
      DB-->>SYS: Error
      SYS-->>UI: Upload error
      UI-->>A: "Image upload failed. You may submit the report without an image or try again."
    else Upload succeeds
      DB-->>SYS: Storage path / URL
    end
  end
  A->>UI: Click "Submit"
  UI->>SYS: createWorkOrder(details, imageUrl?)
  alt Missing mandatory field
    SYS-->>UI: Validation error
    UI-->>A: "Please complete all mandatory fields before submitting."
  else Valid input
    SYS->>DB: Insert work_orders (status = Pending, reported_at = now)
    SYS->>DB: Insert status_history (null -> Pending, reason = "Work order created")
    SYS->>DB: Insert in-app notifications (Supervisor / assigned Engineer)
    DB-->>SYS: Work order id
    SYS-->>UI: Success
    UI-->>A: "Work order submitted successfully."
  end
  A->>UI: Open /work-orders/[id], select new status (including revert) + enter reason
  UI->>SYS: updateWorkOrderStatus(workOrderId, newStatus, reason, workNotes)
  alt Reason empty
    SYS-->>UI: Validation error
    UI-->>A: "Please enter a reason for this status change."
  else Engineer not assigned to this work order
    SYS-->>UI: 403 Forbidden
    UI-->>A: "You can only update work orders assigned to you."
  else Valid transition
    SYS->>DB: Update work_orders.status (set or clear completed_at)
    SYS->>DB: Insert status_history(old_status, new_status, changed_by, reason, changed_at)
    SYS->>DB: Insert status-change in-app notification
    DB-->>SYS: Updated record + audit log
    SYS-->>UI: Success
    UI-->>A: "Status updated successfully."
  end
```

### B.2.5 UC5: Manage Preventive Maintenance Schedule

Figure B.2.5 shows how the Supervisor saves a PM schedule and how daily in-app due reminders are generated.

![Figure B.2.5 System Sequence Diagram for UC5: Manage Preventive Maintenance Schedule](./srs-figures/fig-b-2-5-seq-uc5-manage-pm.png)

*Figure B.2.5 System Sequence Diagram for UC5: Manage Preventive Maintenance Schedule*

```mermaid
sequenceDiagram
  autonumber
  actor S as Supervisor
  participant UI as FMMS Web UI (/preventive)
  participant SYS as System (Next.js App Router)
  participant DB as Supabase PostgreSQL
  S->>UI: Open "PM Schedule" and click "New PM Schedule"
  UI->>SYS: Load equipment and Engineer dropdown lists
  SYS->>DB: Select equipment, profiles where role = engineer
  DB-->>SYS: Dropdown lists
  SYS-->>UI: Form options
  UI-->>S: Display New PM Schedule modal
  S->>UI: Select equipment, frequency (Weekly/Monthly/Quarterly/Yearly), next due date, Engineer
  UI->>SYS: savePmSchedule(data)
  alt Non-Supervisor user
    SYS-->>UI: 403 Forbidden
    UI-->>S: "Access denied. Only a Supervisor can manage PM schedules."
  else Missing field or past due date
    SYS-->>UI: Validation error
    UI-->>S: "Please select equipment, frequency, a future due date and an Engineer."
  else Valid input
    SYS->>DB: Insert / update pm_schedules (is_active = true)
    DB-->>SYS: Saved schedule
    SYS-->>UI: Success
    UI-->>S: "PM schedule saved successfully."
  end
  Note over SYS,DB: Daily scheduled reminder check
  SYS->>DB: Query active pm_schedules due tomorrow or today
  DB-->>SYS: Due PM schedules
  loop For each due schedule
    SYS->>DB: Insert in-app notifications (1 day before and on due date)
  end
```

### B.2.6 UC6: View Notifications

Figure B.2.6 shows viewing user-scoped in-app notifications and marking them as read.

![Figure B.2.6 System Sequence Diagram for UC6: View Notifications](./srs-figures/fig-b-2-6-seq-uc6-view-notifications.png)

*Figure B.2.6 System Sequence Diagram for UC6: View Notifications*

```mermaid
sequenceDiagram
  autonumber
  actor U as Supervisor / Engineer
  participant UI as FMMS Web UI (/notifications & Top Bar Bell)
  participant SYS as System (Next.js App Router)
  participant DB as Supabase PostgreSQL
  U->>UI: Click notification bell or "Notifications" in side navigation
  UI->>SYS: getNotifications(currentUserId)
  SYS->>DB: Select notifications where user_id = currentUserId order by created_at desc
  DB-->>SYS: User-scoped in-app notifications
  SYS-->>UI: Notification list and unread count badge
  alt No notifications
    UI-->>U: "No notifications yet."
  else Notifications exist
    UI-->>U: Display unread-highlighted list (new work, PM due 1 day before / due day)
    U->>UI: Click notification or "Mark read"
    UI->>SYS: markNotificationRead(notificationId)
    SYS->>DB: Update notifications set is_read = true
    DB-->>SYS: Updated
    SYS-->>UI: Decrement unread badge and navigate to linked work order / PM schedule
    UI-->>U: Display target record
  end
  opt Mark all as read
    U->>UI: Click "Mark All as Read"
    UI->>SYS: markAllNotificationsRead(currentUserId)
    SYS->>DB: Update notifications set is_read = true where user_id = currentUserId
    DB-->>SYS: Updated
    SYS-->>UI: Unread badge = 0
    UI-->>U: All notifications shown as read
  end
```

### B.2.7 UC7: View Dashboard and Reports

Figure B.2.7 shows the role-scoped dashboard, search and filter with 10-per-page pagination, and Supervisor-only PDF/CSV report export.

![Figure B.2.7 System Sequence Diagram for UC7: View Dashboard and Reports](./srs-figures/fig-b-2-7-seq-uc7-dashboard-reports.png)

*Figure B.2.7 System Sequence Diagram for UC7: View Dashboard and Reports*

```mermaid
sequenceDiagram
  autonumber
  actor U as Supervisor / Engineer
  participant UI as FMMS Web UI (/dashboard/* & /reports)
  participant SYS as System (Next.js App Router)
  participant DB as Supabase PostgreSQL
  U->>UI: Open Dashboard
  UI->>SYS: getDashboardData(role, userId)
  alt role = supervisor
    SYS->>DB: Select all work_orders, pm_schedules, equipment, notifications
  else role = engineer
    SYS->>DB: Select own assigned work_orders, own pm_schedules, own notifications
  end
  DB-->>SYS: Role-scoped records
  SYS-->>UI: KPI counts, chart datasets, combined Corrective + Preventive rows (10/page)
  UI-->>U: Render dashboard with Green / Yellow / Red status indicators and charts
  opt Search and filter (FR10)
    U->>UI: Enter equipment name and/or select priority (Low / Medium / High) or click KPI card
    UI->>SYS: Filter combined records (reset to page 1)
    alt No matching record
      UI-->>U: "No matching maintenance records found."
    else Matches found
      UI-->>U: Render paginated matching records (10 per page)
    end
  end
  opt Supervisor exports full maintenance history (FR9)
    U->>UI: Open /reports or click "Export PDF" / "Export CSV"
    alt User role is Engineer
      SYS-->>UI: 403 Access denied
      UI-->>U: "Access denied. Reports are available to Supervisors only."
    else User role is Supervisor
      UI->>SYS: getReportData(filters)
      SYS->>DB: Select filtered maintenance history
      DB-->>SYS: Records
      alt No data
        UI-->>U: "There is no data to export for the selected filter."
      else Data available
        UI-->>U: Download single PDF file (jsPDF + jspdf-autotable) or single CSV file
      end
    end
  end
```

---

# Appendix C: Issues List

The following items were identified while comparing the gathered requirements with the conceptual domain model and implementation details. They are tracked for resolution and final stakeholder confirmation in Table C.1.

**Table C.1 Issues List**

| No. | Issue |
| --- | --- |
| 1 | The conceptual ERD in Chapter 4 (Tables 4.10 and 4.16) combines breakdown reports into work_orders, whereas the implementation separates initial incident intake (maintenance_requests) and linked attachments (request_images) before or alongside work order creation. Confirm whether to keep the 6-table conceptual model in Chapter 4/SRS and document the normalised implementation tables in the SDD. |
| 2 | The equipment table does not store an equipment manual or warranty expiry date. Confirm these remain out of scope. |
| 3 | There is no separate table for login activity audit logs in the 6-table conceptual schema. Confirm whether Supabase Auth logs satisfy Section 5.3 login auditing. |
| 4 | The ERD does not record a separate approval step for PM schedule edits. Confirm Supervisor self-approval is sufficient. |
| 5 | In the 6-table conceptual schema, notifications links to work_orders only, whereas the implementation also includes notification type and related_schedule_id for PM reminders. Confirm keeping this distinction documented in the SDD. |
| 6 | Each work order links to one facilities equipment unit only. Confirm that multi-unit jobs should be logged as separate work orders per unit. |
| 7 | The exact Google Form / UAT respondent count and real work order sample data for Chapter 4 Tables 4.14 and 4.17 have not been finalised. Confirm before final submission: [TO CONFIRM — do not submit with this placeholder] |
| 8 | The project supervisor name, course lecturer name, AMKOR stakeholder name and submission date are not yet confirmed: [TO CONFIRM — do not submit with this placeholder] |
| 9 | Section 5.3 mentions a 30-minute password reset link, while FMMS has no email notification channel (in-app only). Confirm that forgotten passwords are reset directly by the Supervisor via UC2 Manage Users. |
| 10 | FR6 records equipment condition for every work order; in the conceptual schema condition lives on equipment (using label Bad/Poor in UI vs poor in database enum). Confirm keeping Bad (Poor) aligned across SRS and UI. |
| 11 | The Green / Yellow / Red colour-coding requires a due date for corrective work orders; the live implementation includes work_orders.due_date. Confirm whether to add due_date to Chapter 4 Table 4.10. |
| 12 | pm_schedules stores next_due_date only in the conceptual schema, while the live implementation records completed PM logs in maintenance_history so full history export (FR9) includes completed PM tasks. Confirm alignment with SDD. |
