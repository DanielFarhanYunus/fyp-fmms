# Software Requirements Specification for FMMS — Facilities Maintenance Management System

**Version 1.2 approved**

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
| MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS | [TO CONFIRM — do not submit with this placeholder] | Diagrams redrawn (use case, domain class, system sequence and interface mockups); final version. | 1.2 |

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
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.1 UCD100 - Register Account | 9 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.2 UCD200 - Log In | 10 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.3 UCD300 - Manage User Profile | 11 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.4 UCD400 - Manage Work Order | 12 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.5 UCD500 - Manage Preventive Maintenance Schedule | 14 |
| &nbsp;&nbsp;&nbsp;&nbsp;3.2.6 UCD600 - View Dashboard and Reports | 15 |
| **4. External Interface Requirements** | 17 |
| &nbsp;&nbsp;4.1 User Interfaces | 17 |
| &nbsp;&nbsp;&nbsp;&nbsp;4.1.1 Supervisor Interface | 19 |
| &nbsp;&nbsp;&nbsp;&nbsp;4.1.2 Engineer Interface | 22 |
| &nbsp;&nbsp;4.2 Hardware Interfaces | 24 |
| &nbsp;&nbsp;4.3 Software Interfaces | 24 |
| &nbsp;&nbsp;4.4 Communications Interfaces | 24 |
| **5. Other Nonfunctional Requirements** | 25 |
| &nbsp;&nbsp;5.1 Performance Requirements | 25 |
| &nbsp;&nbsp;5.2 Safety Requirements | 25 |
| &nbsp;&nbsp;5.3 Security Requirements | 25 |
| &nbsp;&nbsp;5.4 Software Quality Attributes | 26 |
| **6. Other Requirements** | 27 |
| **Appendix A: Glossary** | 28 |
| **Appendix B: Analysis Models** | 29 |
| &nbsp;&nbsp;B.1 Domain Class Diagram | 29 |
| &nbsp;&nbsp;B.2 System Sequence Diagrams | 30 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.1 UCD100 Register Account | 30 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.2 UCD200 Log In | 31 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.3 UCD300 Manage User Profile | 32 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.4 UCD400 Manage Work Order | 33 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.5 UCD500 Manage PM Schedule | 35 |
| &nbsp;&nbsp;&nbsp;&nbsp;B.2.6 UCD600 View Dashboard and Reports | 36 |
| **Appendix C: Issues List** | 38 |

---

# 1. Introduction

## 1.1 Purpose

This Software Requirements Specification (SRS) describes the requirements of the Facilities Maintenance Management System (FMMS), version 1.2. FMMS is a web-based system with dashboard capability for the Facilities Department (Jabatan Fasiliti) of AMKOR Technology Malaysia Sdn. Bhd., Telok Panglima Garang, Selangor. The plant is a semiconductor assembly and test facility that runs 24 hours a day, 7 days a week, in 3 shifts.

This SRS covers the whole FMMS: user accounts, facilities equipment, corrective work orders, preventive maintenance (PM) schedules, in-app notifications, the dashboard and report export. It is the deliverable of Phase 2 (Requirements Analysis) of the modified Rapid Application Development (RAD) methodology used in this Final Year Project.

## 1.2 Document Conventions

This document uses the font conventions shown in Table 1.2.1.

**Table 1.2.1 Document Conventions**

| Item | Font | Style | Size |
| --- | --- | --- | --- |
| Main Header | Times New Roman | BOLD | 18 |
| Sub Header | Times New Roman | BOLD | 14 |
| Contents Titles | Times New Roman | BOLD | 12 |
| Contents | Times New Roman | Normal | 12 |

Requirements are numbered FR1–FR11 (functional) and NFR1–NFR4 (non-functional). Use cases are numbered UCD100–UCD600. Every requirement shows its Source, which is the interview code it came from (PQ = preliminary interview question, SQ = structured interview question).

## 1.3 Intended Audience and Reading Suggestions

This document is intended for the project supervisor and examiners, the Facilities Department Supervisor and Engineers at AMKOR, and the developer. It contains these models: the Use Case Diagram, the Use Case Descriptions, the Domain Class Diagram and the System Sequence Diagrams.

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
- Chapter 4 Revised (Tables 4.4, 4.5, 4.6, 4.7, 4.10 and 4.16).
- Preliminary interview transcripts (PQ1–PQ14) and structured interview transcripts (SQ1–SQ10).
- Project diagrams: Use Case Diagram, Domain Class Diagram, System Sequence Diagrams and interface mockups (this document).

---

# 2. Overall Description

## 2.1 Product Perspective

Today, a breakdown is written on a paper form or in the control-room logbook, shared by WhatsApp, and later retyped into an Excel file on the office PC. Records are spread across several places, so searching takes 30 minutes to 2 hours, and PM due dates are easy to miss (SQ1, SQ5, SQ6).

FMMS is a new, standalone web system. It is not part of a larger existing system. It follows the principles of a Computerised Maintenance Management System (CMMS): one central database for equipment and maintenance work, planned preventive maintenance, work order tracking, history and reporting. Users open FMMS in a web browser on an office PC, the control-room PC or a phone on-site. The frontend and backend are built with Next.js, the data is stored in Supabase (PostgreSQL, Auth and Storage) and the system is hosted on Vercel.

## 2.2 Product Features

The main features of FMMS are summarised by use case in Table 2.2.1.

**Table 2.2.1 Product Features**

| Actor | Use Case | Brief Description |
| --- | --- | --- |
| Supervisor | UCD100 Register Account | The Supervisor creates accounts for Supervisors and Engineers. There is no self-registration. |
| Supervisor, Engineer | UCD200 Log In | Users log in with email and password and are taken to the dashboard for their role. |
| Supervisor, Engineer | UCD300 Manage User Profile | Users view and update their own profile and password. |
| Supervisor, Engineer | UCD400 Manage Work Order | Create and assign work orders, report breakdowns on-site with an optional image, and update status with a reason recorded in the audit trail. |
| Supervisor | UCD500 Manage Preventive Maintenance Schedule | Create and update PM schedules (Weekly / Monthly / Quarterly / Yearly) with in-app reminders. |
| Supervisor, Engineer | UCD600 View Dashboard and Reports | View role-scoped counts, the combined corrective + preventive view and charts; search and filter; view notifications; the Supervisor exports PDF / CSV. |

## 2.3 User Classes and Characteristics

### 1. Supervisor

Characteristics:

- Acts as the system administrator and has full control (UCD100–UCD600).
- Creates user accounts for Supervisors and Engineers (UCD100; SQ1, SQ8).
- Maintains the facilities equipment list (UCD400 precondition, FR2; SQ1).
- Creates and assigns work orders and monitors their status (UCD400; SQ1, SQ2, SQ4).
- Creates PM schedules and receives PM reminders (UCD500; SQ5, SQ9).
- Monitors the combined dashboard and exports reports (UCD600; SQ7, PQ10).

Frequency of use: Daily, based on interview (SQ7, SQ9).

Privilege levels: Full access to all records and functions.

Technical expertise: Comfortable with a PC, web browser and Excel, based on interview (SQ1). Short training is enough.

### 2. Engineer

Characteristics:

- A merged role covering the engineer and the on-site technician (UCD200–UCD400, UCD600).
- Reports breakdowns directly on-site from a phone, with an optional image (UCD400; SQ2).
- Updates the status of assigned work orders with a reason and work notes (UCD400; SQ4).
- Sees only own assigned work orders, own PM schedules and own notifications (UCD600; SQ8).
- Receives in-app notifications for new assignments and PM reminders (UCD600; SQ9).

Frequency of use: Daily, during each shift, based on interview (SQ2, SQ9).

Privilege levels: Limited. Cannot create accounts, manage PM schedules, change own role or export full reports.

Technical expertise: Uses a smartphone daily, based on interview (SQ2, SQ10). Needs simple forms and large, clear buttons.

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
| shadcn/ui | Reusable interface components (buttons, forms, dropdowns, tables, dialogs). |
| Supabase (PostgreSQL) | Central relational database. |
| Supabase Auth | Email and password authentication and sessions. |
| Supabase Storage | Storage for optional breakdown images. |
| jsPDF + jspdf-autotable | Generates the single-file PDF report. |
| Vercel | Hosting and deployment. |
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

A short user manual will be provided with screenshots of the main tasks: logging in, reporting a breakdown, updating a work order status, creating a PM schedule and exporting a report. A short training session will be held for the Supervisor and the Engineers before the trial. Simple on-screen guidance, such as field labels, hints and confirmation messages, will help users complete each task.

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

Figure 3.1.1 shows the Use Case Diagram of FMMS. It has two actors, Supervisor and Engineer, and six use cases inside the system boundary. The Supervisor is linked to all six use cases. The Engineer is linked to UCD200, UCD300, UCD400 and UCD600 only.

![Figure 3.1.1 Use Case Diagram](./srs-figures/fig-3-1-1-use-case.png)

*Figure 3.1.1 Use Case Diagram*

```mermaid
flowchart LR
  SUP["&laquo;actor&raquo;<br/><b>Supervisor</b>"]
  ENG["&laquo;actor&raquo;<br/><b>Engineer</b>"]
  subgraph SYS["FMMS - Facilities Maintenance Management System"]
    direction TB
    UC1(["UCD100 Register Account"])
    UC2(["UCD200 Log In"])
    UC3(["UCD300 Manage User Profile"])
    UC4(["UCD400 Manage Work Order"])
    UC5(["UCD500 Manage Preventive Maintenance Schedule"])
    UC6(["UCD600 View Dashboard and Reports"])
  end
  SUP --- UC1
  SUP --- UC2
  SUP --- UC3
  SUP --- UC4
  SUP --- UC5
  SUP --- UC6
  UC2 --- ENG
  UC3 --- ENG
  UC4 --- ENG
  UC6 --- ENG
```

Table 3.1.1 shows how each use case traces to the functional and non-functional requirements.

**Table 3.1.1 Use Case to Requirement Traceability**

| Use Case | Functional Requirements | Non-Functional Requirements |
| --- | --- | --- |
| UCD100 Register Account | FR1 | NFR1, NFR3 |
| UCD200 Log In | FR1 (accounts created by Supervisor) | NFR1, NFR2, NFR4 |
| UCD300 Manage User Profile | FR1 (manages profile of accounts created under FR1) | NFR1, NFR3 |
| UCD400 Manage Work Order | FR2, FR3, FR4, FR5, FR6, FR8 | NFR1, NFR2, NFR3 |
| UCD500 Manage Preventive Maintenance Schedule | FR7, FR8 | NFR1, NFR4 |
| UCD600 View Dashboard and Reports | FR8, FR9, FR10, FR11 | NFR1, NFR2, NFR3, NFR4 |

Note: FR2 (manage equipment list) is performed by the Supervisor as part of preparing data for UCD400; Chapter 4 Revised does not list a separate equipment use case. This is recorded in Appendix C, Issue 13.

## 3.2 Use Case Description

### 3.2.1 UCD100 - Register Account

**Table 3.2.1.1 Register Account Use Case Description**

| Use Case name | UCD100 — Register Account | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | Supervisor registers a new user account for a Facilities Department member (Supervisor or Engineer). |  |
| **Triggering Event** | A new member joins the Facilities Department and needs access to FMMS. |  |
| **Brief Description** | The Supervisor enters the user's full name, email, temporary password and role, then creates the account. There is no public or self-registration. An Engineer does not register themselves (FR1, SQ1, SQ8). |  |
| **Actor** | Supervisor |  |
| **Related Use Cases** | Includes: UCD200 Log In (the Supervisor must be logged in). The new user then uses UCD200 Log In and UCD300 Manage User Profile. |  |
| **Stakeholders** | Supervisor, new Engineer or Supervisor account holder, Facilities Department management. |  |
| **Preconditions** | 1. The Supervisor is logged in with the supervisor role.<br/>2. The new user email is not yet registered in FMMS. |  |
| **Post conditions** | 1. A new Supabase Auth account and a matching profiles record are created with the selected role.<br/>2. The new account appears in the user list.<br/>3. The new user can log in using the email and temporary password. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. Supervisor selects "User Management" from the side navigation. | 1.1 System displays the user list and the "Create User" button. |
|  | 2. Supervisor clicks "Create User". | 2.1 System displays the Create User form (Full Name, Email, Temporary Password, Role dropdown). |
|  | 3. Supervisor enters full name, email and temporary password, then selects the role (Supervisor or Engineer). | 3.1 System validates required fields, email format and password rule. (E1, E3) |
|  | 4. Supervisor clicks "Create Account". | 4.1 System checks that the email is unique. (E2)<br/>4.2 System creates the Auth account and profiles record with the role.<br/>4.3 System displays "Account created successfully." and refreshes the user list. |
|  | Alternative flow 3a: Supervisor clicks "Cancel". | 3a.1 System closes the form without saving any data. |
| **Exception Conditions** | E1 Missing required field: "Please fill in all required fields."<br/>E2 Email already registered: "This email is already registered. Please use a different email."<br/>E3 Password does not meet the rule: "Password must be at least 8 characters and contain letters and numbers."<br/>E4 A non-Supervisor opens the page: "Access denied. Only a Supervisor can create user accounts." |  |
| **Business Rules** | BR1 Only the Supervisor can create user accounts (FR1).<br/>BR2 The role must be Supervisor or Engineer only.<br/>BR3 Each email must be unique.<br/>BR4 There is no public sign-up page. |  |
| **Special requirements** | The form loads within 1–3 seconds (NFR2). Role is chosen from a dropdown (NFR3). Data is sent over HTTPS (Section 4.4). |  |
| **Assumptions** | The Supervisor hands the temporary password to the new user in person. |  |
| **Notes and issues** | Traces to FR1 and NFR1. The way a forgotten password is reset without an email service is an open question (Appendix C, Issue 9). |  |

### 3.2.2 UCD200 - Log In

**Table 3.2.2.1 Log In Use Case Description**

| Use Case name | UCD200 — Log In | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A Supervisor or Engineer logs in to FMMS using email and password. |  |
| **Triggering Event** | The user opens the FMMS web address at the start of a shift or task. |  |
| **Brief Description** | The user enters a registered email and password. The system verifies the credentials and opens the dashboard that matches the user's role (NFR1, SQ8). |  |
| **Actor** | Supervisor, Engineer |  |
| **Related Use Cases** | Required before UCD100, UCD300, UCD400, UCD500 and UCD600. |  |
| **Stakeholders** | Supervisor, Engineer, Facilities Department management. |  |
| **Preconditions** | 1. The user account has been created by the Supervisor (UCD100).<br/>2. The device is connected to the internet. |  |
| **Post conditions** | 1. A valid session is created.<br/>2. The Supervisor sees the Supervisor Dashboard; the Engineer sees the Engineer Dashboard. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. User opens the FMMS web address. | 1.1 System displays the Log In page. |
|  | 2. User enters email and password. | 2.1 System checks that both fields are filled in. (E1) |
|  | 3. User clicks "Log In". | 3.1 System verifies the credentials through Supabase Auth. (E2, E3)<br/>3.2 System reads the user role from the profiles table.<br/>3.3 System redirects the Supervisor to the Supervisor Dashboard or the Engineer to the Engineer Dashboard. |
|  | Alternative flow 2a: User clicks "Forgot Password?". | 2a.1 System displays the password reset instructions. A reset link is valid for 30 minutes (Section 5.3). The delivery channel is to be confirmed (Appendix C, Issue 9). |
| **Exception Conditions** | E1 Empty field: "Please enter your email and password."<br/>E2 Wrong email or password: "Invalid email or password."<br/>E3 Five failed attempts: "Your account is locked for 15 minutes after 5 failed login attempts. Please try again later."<br/>E4 Session idle for 30 minutes: "Your session has expired. Please log in again." |  |
| **Business Rules** | BR1 The account is locked for 15 minutes after 5 failed login attempts.<br/>BR2 A session expires after 30 minutes of inactivity.<br/>BR3 The user is redirected according to role (Supervisor or Engineer). |  |
| **Special requirements** | Credentials are sent over HTTPS (SSL/TLS). The Log In page loads within 1–3 seconds (NFR2) on phone and desktop. |  |
| **Assumptions** | Users keep their passwords private. |  |
| **Notes and issues** | Traces to NFR1 and NFR4. Login activity logging is an open question (Appendix C, Issue 3). |  |

### 3.2.3 UCD300 - Manage User Profile

**Table 3.2.3.1 Manage User Profile Use Case Description**

| Use Case name | UCD300 — Manage User Profile | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A Supervisor or Engineer views and updates their own profile. |  |
| **Triggering Event** | The user selects "My Profile" from the side navigation. |  |
| **Brief Description** | The user views their full name, email and role, and can update their full name and password. The role cannot be changed by the user. |  |
| **Actor** | Supervisor, Engineer |  |
| **Related Use Cases** | Includes: UCD200 Log In. |  |
| **Stakeholders** | Supervisor, Engineer. |  |
| **Preconditions** | The user is logged in. |  |
| **Post conditions** | The updated full name and/or password are saved. The role remains unchanged. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. User clicks "My Profile". | 1.1 System displays full name (editable), email (read-only) and role (read-only). |
|  | 2. User edits the full name. | 2.1 System checks that the name is not empty. (E1) |
|  | 3. User optionally enters current password, new password and confirmation. | 3.1 System checks the current password and the password rule, and that both new entries match. (E2, E3, E4) |
|  | 4. User clicks "Save Changes". | 4.1 System updates the profiles record and, if entered, the hashed password.<br/>4.2 System displays "Profile updated successfully." |
|  | Alternative flow 4a: User clicks "Cancel". | 4a.1 System discards the changes and shows the saved profile. |
| **Exception Conditions** | E1 Empty name: "Full name cannot be empty."<br/>E2 Wrong current password: "Current password is incorrect."<br/>E3 Passwords differ: "New password and confirmation do not match."<br/>E4 Weak password: "Password must be at least 8 characters and contain letters and numbers." |  |
| **Business Rules** | BR1 Users can only update their own profile.<br/>BR2 An Engineer cannot change their own role (Section 5.3).<br/>BR3 Passwords are stored hashed. |  |
| **Special requirements** | Simple form with clear labels and large buttons (NFR3). |  |
| **Assumptions** | Role changes, if ever needed, are handled by the Supervisor. |  |
| **Notes and issues** | Traces to FR1 (manages profile of accounts created under FR1), NFR1 and NFR3. |  |

### 3.2.4 UCD400 - Manage Work Order

**Table 3.2.4.1 Manage Work Order Use Case Description**

| Use Case name | UCD400 — Manage Work Order | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A. The Supervisor creates and assigns a corrective work order.<br/>B. An Engineer reports an equipment breakdown directly on-site, with an optional image.<br/>C. The Supervisor or the assigned Engineer updates the work order status with a reason.<br/>D. The user views the work order details and its status history. |  |
| **Triggering Event** | A facilities equipment unit (for example a Chiller, Cooling Tower, Air Compressor, AHU, Vacuum Pump, Generator or Scrubber) breaks down, or corrective work must be recorded or progressed. |  |
| **Brief Description** | This is the core use case. It replaces the paper form, logbook, Excel file and WhatsApp messages (SQ1, SQ2). Every work order records all mandatory details (FR6, SQ3). Status can move freely between Pending, In Progress and Completed, including reverting, but every change needs a reason and is recorded automatically in the audit trail (FR5, SQ4). |  |
| **Actor** | Supervisor, Engineer |  |
| **Related Use Cases** | Includes: UCD200 Log In. Feeds: UCD600 View Dashboard and Reports (counts, charts, export, notifications). |  |
| **Stakeholders** | Supervisor, Engineer, Facilities Department management, plant operations that depend on facilities equipment. |  |
| **Preconditions** | 1. The user is logged in.<br/>2. The equipment exists in the equipment list (FR2).<br/>3. For status updates, the work order exists; an Engineer can only update work orders assigned to them. |  |
| **Post conditions** | 1. A work_orders record is saved with status Pending when created.<br/>2. Every status change is saved in status_history (old status, new status, changed by, reason, timestamp).<br/>3. In-app notifications are created for the Supervisor (new breakdown / work order) and for the assigned Engineer (new assignment) (FR8).<br/>4. The optional image is stored in Supabase Storage and only its path / URL is saved. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | Sub-flow A – Create and assign (Supervisor)<br/>1. Supervisor clicks "Create Work Order". | 1.1 System displays the work order form with the equipment dropdown (name and location), priority dropdown (Low / Medium / High), condition dropdown (Good / Fair / Bad / Out of Service) and Engineer dropdown. |
|  | 2. Supervisor selects equipment, enters title and breakdown details, selects priority, condition and assigned Engineer. | 2.1 System validates mandatory fields. (E1) |
|  | 3. Supervisor clicks "Submit". | 3.1 System saves the work order with status Pending, reporter = Supervisor and reported_at = current date/time.<br/>3.2 System records "null → Pending" with reason "Work order created" in status_history.<br/>3.3 System creates an in-app notification for the assigned Engineer.<br/>3.4 System displays "Work order submitted successfully." |
|  | Sub-flow B – Report breakdown on-site (Engineer)<br/>4. Engineer clicks "Report Breakdown" on a phone or PC. | 4.1 System displays the Report Breakdown form (equipment, title, breakdown details, priority, condition, optional image). |
|  | 5. Engineer fills in the form and optionally takes or chooses a photo. | 5.1 System uploads the image to Supabase Storage and keeps the path / URL. (E2, E3) |
|  | 6. Engineer clicks "Submit Report". | 6.1 System saves the work order with status Pending, reporter = Engineer.<br/>6.2 System records the first status_history entry.<br/>6.3 System creates an in-app notification for the Supervisor: "New breakdown reported: <equipment> at <location>."<br/>6.4 System displays "Work order submitted successfully." |
|  | Sub-flow C – Update status (Supervisor or assigned Engineer)<br/>7. User opens a work order and selects a new status (Pending, In Progress or Completed). | 7.1 System checks that the selected status differs from the current status (E6) and displays the reason box as required. |
|  | 8. User enters the reason and optional work notes, then clicks "Update Status". | 8.1 System checks that a reason is given and that the user may update this work order. (E4, E5)<br/>8.2 System updates the status. If the new status is Completed, completed_at is set; if it is reverted from Completed, completed_at is cleared.<br/>8.3 System inserts a status_history row (old → new, changed_by, reason, changed_at).<br/>8.4 System displays "Status updated successfully." |
|  | Sub-flow D – View<br/>9. User opens a work order. | 9.1 System displays all FR6 details, the image if present, and the full status history in time order. |
|  | Alternative flow 5a: Engineer does not attach an image. | 5a.1 System saves the work order without an image. The image is optional (FR4). |
|  | Alternative flow 7a: User reverts a status (Completed → In Progress, Completed → Pending or In Progress → Pending). | 7a.1 System allows the transition and records it with the reason, exactly as in steps 8.1–8.4. |
| **Exception Conditions** | E1 Mandatory field missing: "Please complete all mandatory fields before submitting."<br/>E2 Wrong file type: "Only JPG or PNG images are allowed."<br/>E3 Upload failed: "Image upload failed. You may submit the report without an image or try again."<br/>E4 Reason missing: "Please enter a reason for this status change."<br/>E5 Engineer not assigned: "You can only update work orders assigned to you."<br/>E6 Same status selected: "The work order is already in this status." |  |
| **Business Rules** | BR1 Only three statuses exist: Pending, In Progress, Completed.<br/>BR2 Any transition between the three statuses is allowed, including reverting.<br/>BR3 Every status change must include a reason and is recorded automatically in status_history (who, when, why, old → new).<br/>BR4 Every work order records equipment name and location, breakdown details, priority (Low / Medium / High), equipment condition (Good / Fair / Bad / Out of Service), optional image, report date/time, completion date, reporter name, assigned Engineer and work notes (FR6).<br/>BR5 Only the Supervisor assigns work orders. An Engineer updates only work orders assigned to them.<br/>BR6 A work order can exist without an image.<br/>BR7 Only facilities equipment is used. Production machines are not managed in FMMS. |  |
| **Special requirements** | The Report Breakdown form must work on a phone on-site (NFR2). Most inputs are dropdowns (NFR3). Save and status update complete within a few seconds (Section 5.1). |  |
| **Assumptions** | Engineers have a phone or PC with internet access on-site. A work order covers one equipment unit. |  |
| **Notes and issues** | Traces to FR3, FR4, FR5, FR6, FR8 and NFR1. Open questions: breakdown report = work order (Issue 1); one equipment per work order (Issue 6); where equipment condition is stored per work order (Issue 10); work order due date for colour-coding (Issue 11); maximum image size [TO CONFIRM — do not submit with this placeholder]. |  |

### 3.2.5 UCD500 - Manage Preventive Maintenance Schedule

**Table 3.2.5.1 Manage Preventive Maintenance Schedule Use Case Description**

| Use Case name | UCD500 — Manage Preventive Maintenance Schedule | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | The Supervisor creates, updates or deactivates a preventive maintenance (PM) schedule for a facilities equipment unit. |  |
| **Triggering Event** | A facilities equipment unit needs routine servicing, or an existing PM schedule must change. |  |
| **Brief Description** | The Supervisor sets the equipment, frequency (Weekly / Monthly / Quarterly / Yearly), next due date and assigned Engineer. The system sends in-app reminders 1 day before the due date and on the due date, so PM is no longer missed (FR7, FR8, SQ5, SQ9). |  |
| **Actor** | Supervisor |  |
| **Related Use Cases** | Includes: UCD200 Log In. Feeds: UCD600 View Dashboard and Reports (preventive items in the combined view). |  |
| **Stakeholders** | Supervisor, assigned Engineer, Facilities Department management. |  |
| **Preconditions** | 1. The Supervisor is logged in.<br/>2. The equipment and the Engineer account already exist. |  |
| **Post conditions** | 1. A pm_schedules record is saved or updated.<br/>2. Reminders are generated automatically for active schedules. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. Supervisor selects "PM Schedule" from the side navigation. | 1.1 System displays all PM schedules with equipment, frequency, next due date, assigned Engineer and colour badge. |
|  | 2. Supervisor clicks "New PM Schedule". | 2.1 System displays the form with dropdowns for equipment, frequency and Engineer, and a date picker for the next due date. |
|  | 3. Supervisor fills in the form and clicks "Save". | 3.1 System validates the input. (E1, E2)<br/>3.2 System saves the schedule with is_active = true.<br/>3.3 System displays "PM schedule saved successfully." |
|  | 4. (System, daily) — | 4.1 System checks active schedules.<br/>4.2 For schedules due tomorrow, it creates the reminder "PM due tomorrow: <equipment>."<br/>4.3 For schedules due today, it creates the reminder "PM due today: <equipment>."<br/>4.4 Reminders go to the assigned Engineer and the Supervisor. |
|  | Alternative flow 3a: Supervisor edits an existing schedule. | 3a.1 System loads the schedule, saves the changes and displays "PM schedule saved successfully." |
|  | Alternative flow 3b: Supervisor deactivates a schedule. | 3b.1 System sets is_active = false. No further reminders are sent. |
|  | Alternative flow 3c: Supervisor clicks "Mark as Done". | 3c.1 System moves next_due_date forward by one frequency period (for example +1 month for Monthly). |
| **Exception Conditions** | E1 Missing field: "Please select equipment, frequency, a future due date and an Engineer."<br/>E2 Past date: "The next due date cannot be in the past."<br/>E3 Engineer opens PM management: "Access denied. Only a Supervisor can manage PM schedules." |  |
| **Business Rules** | BR1 Only the Supervisor can create or change PM schedules.<br/>BR2 Frequency must be Weekly, Monthly, Quarterly or Yearly.<br/>BR3 Reminders are in-app only, 1 day before and on the due date.<br/>BR4 Preventive maintenance is stored separately from corrective work orders. |  |
| **Special requirements** | Reminders must appear in the notification list when the user next opens FMMS (NFR4). |  |
| **Assumptions** | The daily reminder check runs automatically on the hosting platform. |  |
| **Notes and issues** | Traces to FR7, FR8 and NFR1. Open questions: PM approval (Issue 4); PM completion history (Issue 12). |  |

### 3.2.6 UCD600 - View Dashboard and Reports

**Table 3.2.6.1 View Dashboard and Reports Use Case Description**

| Use Case name | UCD600 — View Dashboard and Reports | Created By: MUHAMMAD DANIEL FARHAN BIN AHMAD YUNUS |
| --- | --- | --- |
| **Scenario** | A Supervisor or Engineer views the dashboard, searches and filters records, views notifications, and (Supervisor only) exports reports. |  |
| **Triggering Event** | The user logs in, or needs the current maintenance status, a record or a report. |  |
| **Brief Description** | The dashboard shows counts by status and one combined view of corrective work orders and preventive schedules (FR11, SQ7, PQ10). Charts show maintenance trends and equipment downtime from maintenance records, so problems are seen quickly without long reports (Proposal Section 2.6.2, Miller & Poole, 1993). Records can be searched by equipment name and filtered by priority (FR10, SQ6). The Supervisor exports full maintenance history as one PDF file or one CSV file (FR9, SQ7). Notifications are in-app only (FR8, SQ9). |  |
| **Actor** | Supervisor, Engineer (role-scoped) |  |
| **Related Use Cases** | Includes: UCD200 Log In. Uses data from UCD400 and UCD500. |  |
| **Stakeholders** | Supervisor, Engineer, Facilities Department management (report readers). |  |
| **Preconditions** | The user is logged in. |  |
| **Post conditions** | 1. The dashboard shows data for the user's role.<br/>2. If exported, exactly one PDF or one CSV file is downloaded.<br/>3. Opened notifications are marked as read. |  |
| **Flow of Activities** | **Actor** | **System** |
|  | 1. User opens the Dashboard. | 1.1 System loads data by role: the Supervisor sees all records; the Engineer sees only own assigned work orders, own PM schedules and own notifications. (E3)<br/>1.2 System displays counts for Pending, In Progress and Completed, overdue alerts, the combined corrective + preventive list and the charts.<br/>1.3 System applies colour-coding: Green = Completed on time, Yellow = In Progress but approaching deadline, Red = Overdue. |
|  | 2. User types an equipment name and/or selects a priority. | 2.1 System shows matching records within 1–3 seconds. (E1) |
|  | 3. User clicks the bell icon. | 3.1 System lists the user's notifications, newest first, with unread items highlighted. |
|  | 4. User clicks a notification. | 4.1 System marks it as read and opens the related work order if one is linked. |
|  | 5. Supervisor opens "Reports", sets filters and clicks "Export PDF" or "Export CSV". | 5.1 System gathers the filtered maintenance history. (E2)<br/>5.2 System generates one PDF file (jsPDF + jspdf-autotable) or one CSV file and starts the download. |
|  | Alternative flow 2a: User clears the filters. | 2a.1 System shows all records allowed for the role. |
| **Exception Conditions** | E1 No match: "No records found for the selected filter."<br/>E2 Nothing to export: "There is no data to export for the selected filter."<br/>E3 Data cannot load: "Unable to load dashboard data. Please refresh the page or try again later."<br/>E4 Engineer opens Reports: "Access denied. Reports are available to Supervisors only." |  |
| **Business Rules** | BR1 The dashboard always shows corrective and preventive maintenance together in one main view.<br/>BR2 Charts must be used, not only text and tables.<br/>BR3 Downtime is calculated from maintenance records only (report time to completion time). No sensor data is used.<br/>BR4 The same Green / Yellow / Red colours are used in charts, tables and badges.<br/>BR5 Export produces one single PDF file or one CSV file per click.<br/>BR6 Notifications are in-app only. There are no SMS, WhatsApp or email notifications. |  |
| **Special requirements** | The dashboard loads within 1–3 seconds and is responsive on phone and desktop (NFR2). |  |
| **Assumptions** | Report readers can open PDF and CSV files. |  |
| **Notes and issues** | Traces to FR8, FR9, FR10, FR11, NFR1 and NFR2. Open questions: notification type field (Issue 5); work order due date needed for Yellow / Red (Issue 11). |  |

---

# 4. External Interface Requirements

## 4.1 User Interfaces

FMMS has a clean and simple look. Every page uses the same layout: a side navigation menu on the left, a top bar with the search box and the notification bell, and the main content area. Buttons are large and clear, icons always have text labels, most inputs are dropdowns, and records are shown in tables or cards. The layout adapts to phone, tablet and desktop screens. Green, Yellow and Red are used consistently for Completed on time, In Progress approaching deadline, and Overdue. The Log In page is shown in Figure 4.1.1 and the Register / Create User page in Figure 4.1.2.

![Figure 4.1.1 Log In Page](./srs-figures/fig-4-1-1-login.png)

*Figure 4.1.1 Log In Page*

```mermaid
flowchart TB
  subgraph P["Log In Page (/login)"]
    L1["FMMS logo + title: Facilities Maintenance Management System"]
    L2["Email input"]
    L3["Password input + show/hide"]
    L4["Log In button"]
    L5["Forgot Password? link"]
    L6["Note: Accounts are created by the Supervisor only"]
  end
  L1 --> L2 --> L3 --> L4 --> L5 --> L6
```

![Figure 4.1.2 Register / Create User Page](./srs-figures/fig-4-1-2-create-user.png)

*Figure 4.1.2 Register / Create User Page*

```mermaid
flowchart TB
  subgraph P["Register / Create User Page (Supervisor)"]
    N["Side navigation"]
    subgraph F["Create User form"]
      F1["Full Name"]
      F2["Email"]
      F3["Temporary Password"]
      F4["Role dropdown: Supervisor | Engineer"]
      F5["Cancel | Create Account"]
    end
    T["Existing user list table"]
  end
  N --- F
  F --- T
```

### 4.1.1 Supervisor Interface

After logging in, the Supervisor lands on the Supervisor Dashboard, as shown in Figure 4.1.1.1. It shows counts for Pending, In Progress and Completed work, one combined list of corrective work orders and preventive schedules, a maintenance trend chart, an equipment downtime chart based on maintenance records, overdue alerts and a search bar. Quick buttons give access to Add Equipment, Create Work Order, PM Schedule and Reports. The side navigation contains Dashboard, Equipment, Work Orders, PM Schedule, Notifications, Reports and My Profile. The Work Order page in Figure 4.1.1.2 shows all work order details, the status update with a required reason and the status history. The Report Generation page in Figure 4.1.1.3 lets the Supervisor filter and export a single PDF file or a CSV file.

![Figure 4.1.1.1 Supervisor Dashboard Page](./srs-figures/fig-4-1-1-1-supervisor-dashboard.png)

*Figure 4.1.1.1 Supervisor Dashboard Page*

```mermaid
flowchart TB
  subgraph P["Supervisor Dashboard"]
    NAV["Side nav: Dashboard, Equipment, Work Orders, PM Schedule, Notifications, Reports, My Profile"]
    TOP["Search bar (equipment name) + Priority filter + Bell"]
    Q["Quick buttons: Add Equipment | Create Work Order | PM Schedule | Reports"]
    K["Count cards: Pending | In Progress | Completed | Overdue alerts"]
    C1["Chart: Maintenance trend (Corrective vs Preventive)"]
    C2["Chart: Equipment downtime from maintenance records"]
    L["Combined list: Corrective work orders + PM schedules (colour badges)"]
  end
  NAV --- TOP --- Q --- K --- C1 --- C2 --- L
```

![Figure 4.1.1.2 Work Order Page](./srs-figures/fig-4-1-1-2-work-order.png)

*Figure 4.1.1.2 Work Order Page*

```mermaid
flowchart TB
  subgraph P["Work Order Page"]
    H["Work order header: title, equipment, location, priority, condition, status badge"]
    D["Details: breakdown description, reporter, assigned Engineer, report time, completion time, image (optional)"]
    S["Update Status: Pending | In Progress | Completed + Reason (required)"]
    W["Work notes"]
    A["Status History (audit trail): old -> new, by, reason, time"]
  end
  H --> D --> S --> W --> A
```

![Figure 4.1.1.3 Report Generation Page](./srs-figures/fig-4-1-1-3-report.png)

*Figure 4.1.1.3 Report Generation Page*

```mermaid
flowchart TB
  subgraph P["Report Generation Page (Supervisor)"]
    F["Filters: date range, equipment name, priority, status"]
    PV["Preview table of maintenance history"]
    E["Export PDF (single file) | Export CSV"]
  end
  F --> PV --> E
```

### 4.1.2 Engineer Interface

After logging in, the Engineer lands on the Engineer Dashboard, as shown in Figure 4.1.2.1. It shows only the Engineer's own assigned work orders, own PM schedules and own notifications. Each work order card shows the equipment, priority, condition and status. From a phone on-site, the Engineer can report a breakdown and optionally upload an image using the Report Breakdown page in Figure 4.1.2.2.

![Figure 4.1.2.1 Engineer Dashboard Page](./srs-figures/fig-4-1-2-1-engineer-dashboard.png)

*Figure 4.1.2.1 Engineer Dashboard Page*

```mermaid
flowchart TB
  subgraph P["Engineer Dashboard (own records only)"]
    K["Counts: My Pending | My In Progress | My Completed"]
    R["Report Breakdown button"]
    C["Work order cards: equipment, priority, condition, status"]
    PM["My PM schedules: equipment, frequency, next due date"]
    N["My notifications"]
  end
  K --- R --- C --- PM --- N
```

![Figure 4.1.2.2 Report Breakdown Page](./srs-figures/fig-4-1-2-2-report-breakdown.png)

*Figure 4.1.2.2 Report Breakdown Page*

```mermaid
flowchart TB
  subgraph P["Report Breakdown Page (mobile)"]
    E["Equipment dropdown (name - location)"]
    T["Title"]
    D["Breakdown details"]
    PR["Priority: Low | Medium | High"]
    CO["Condition: Good | Fair | Bad | Out of Service"]
    IM["Upload image (optional)"]
    S["Submit Report"]
  end
  E --> T --> D --> PR --> CO --> IM --> S
```

## 4.2 Hardware Interfaces

FMMS runs on any device with a screen, an internet connection and a modern web browser. This includes office PCs, the control-room PC and Engineers' smartphones. A minimum of 4 GB RAM is recommended. A phone camera is used only when the Engineer chooses to attach a breakdown image. No special hardware, sensors or scanners are required.

## 4.3 Software Interfaces

The Next.js application connects to Supabase PostgreSQL, which stores all user profile, equipment, work order, status history, PM schedule and notification records. Supabase Auth handles login and sessions. Supabase Storage keeps optional breakdown images, and only the path / URL is saved in the database. jsPDF with jspdf-autotable generates the single-file PDF report in the browser, and CSV files are generated from the same filtered data. FMMS does not connect to any external billing or messaging gateway.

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

- Access is role-based: Supervisor or Engineer (NFR1, SQ8).
- Login requires a valid registered email and a matching password.
- Passwords are stored hashed and must have at least 8 characters with letters and numbers.
- An account is locked for 15 minutes after 5 failed login attempts.
- A session expires after 30 minutes of inactivity.
- A password reset link is valid for 30 minutes (delivery channel: Appendix C, Issue 9).
- An Engineer cannot change their own role.
- Only the Supervisor can create accounts and PM schedules.
- Login activity and every work order status change are recorded in an audit log.
- Personal data is handled in line with the Personal Data Protection Act 2010 (PDPA) and is not shared with third parties.
- No bank or card details are stored, because FMMS does not handle financial transactions.

## 5.4 Software Quality Attributes

### Reliability

- FMMS is available 24/7 to support the 3-shift plant operation (NFR4).
- Dashboard counts, charts and reports are calculated from the latest saved records.

### Usability

- Simple menus, big clear buttons and the same layout on every page (NFR3).
- Common tasks, such as reporting a breakdown, are completed in as few steps as possible.
- Important functions are reachable directly from the dashboard.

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

- Administrator / Supervisor – User role with full administrative control of FMMS.
- Audit Trail – An automatic record of who changed a work order status, when, why, and from which status to which status.
- Breakdown Report – A work order created by an Engineer on-site when facilities equipment fails.
- Corrective Maintenance – Repair work done after equipment fails; recorded as a Work Order.
- CSV – Comma-Separated Values file that opens in Excel.
- Dashboard – The main page that shows counts, charts and the combined corrective and preventive view.
- Engineer – User role that combines engineer and on-site technician duties.
- Equipment – A facilities equipment unit, such as a Chiller, Cooling Tower, Air Compressor, AHU, Vacuum Pump, Generator or Scrubber.
- Equipment Condition – Good, Fair, Bad or Out of Service.
- In-App Notification – A message shown inside FMMS through the notification bell.
- PDF – Portable Document Format; FMMS exports one single PDF file per report.
- PM Schedule – A planned preventive maintenance task with a frequency and next due date.
- Preventive Maintenance (PM) – Planned servicing done before equipment fails.
- Priority – Urgency of a work order: Low, Medium or High.
- RAD – Rapid Application Development, the methodology used in this project.
- Status History – The table that stores every work order status change.
- Supabase – Cloud platform providing the PostgreSQL database, Auth and Storage.
- Vercel – Cloud platform that hosts FMMS.
- Work Order – A record of corrective maintenance work with status Pending, In Progress or Completed.

---

# Appendix B: Analysis Models

## B.1 Domain Class Diagram

Figure B.1 shows the Domain Class Diagram of FMMS. It has exactly six classes, taken from Chapter 4 Revised Tables 4.10 and 4.16.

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

profiles stores each user's full name and role (supervisor or engineer); the email and password are kept by Supabase Auth. equipment stores each facilities equipment unit with its location, category and condition. work_orders stores each corrective maintenance job and links to one equipment unit, the reporter and the assigned Engineer. status_history stores every status change of a work order with the reason, the user and the time; one work order has many status_history rows. pm_schedules stores the preventive maintenance plan for an equipment unit, with frequency, next due date, assigned Engineer and an active flag; one equipment unit can have many PM schedules. notifications stores in-app messages for a user and can optionally refer to one work order; one user can have many notifications.

## B.2 System Sequence Diagrams

Figures B.2.1 to B.2.6 show one system sequence diagram per use case. Each uses the lifelines Actor → FMMS Web UI → System (Next.js API) → Supabase Database, with alt and opt fragments for the exception conditions.

### B.2.1 UCD100 Register Account

Figure B.2.1 shows how the Supervisor creates a new account.

![Figure B.2.1 System Sequence Diagram for Register Account](./srs-figures/fig-b-2-1-seq-register.png)

*Figure B.2.1 System Sequence Diagram for Register Account*

```mermaid
sequenceDiagram
  autonumber
  actor S as Supervisor
  participant UI as FMMS Web UI
  participant SYS as System (Next.js API)
  participant DB as Supabase Database
  S->>UI: Open User Management and click "Create User"
  UI-->>S: Display Create User form
  S->>UI: Enter full name, email, temporary password, role
  UI->>SYS: createUser(fullName, email, password, role)
  SYS->>SYS: Verify current user role = supervisor
  alt Current user is not Supervisor
    SYS-->>UI: 403 Access denied
    UI-->>S: "Access denied. Only a Supervisor can create user accounts."
  else Current user is Supervisor
    SYS->>SYS: Validate required fields and password rule
    alt Validation fails
      SYS-->>UI: Validation error
      UI-->>S: "Please fill in all required fields." / password rule message
    else Valid input
      SYS->>DB: Check email is unique
      alt Email already registered
        DB-->>SYS: Email exists
        SYS-->>UI: Duplicate email error
        UI-->>S: "This email is already registered. Please use a different email."
      else Email is new
        SYS->>DB: Create Auth account + insert profiles(full_name, role)
        DB-->>SYS: New user id
        SYS-->>UI: Success
        UI-->>S: "Account created successfully."
      end
    end
  end
```

### B.2.2 UCD200 Log In

Figure B.2.2 shows the login and role-based redirect.

![Figure B.2.2 System Sequence Diagram for Log In](./srs-figures/fig-b-2-2-seq-login.png)

*Figure B.2.2 System Sequence Diagram for Log In*

```mermaid
sequenceDiagram
  autonumber
  actor U as Supervisor / Engineer
  participant UI as FMMS Web UI
  participant SYS as System (Next.js API)
  participant DB as Supabase Database
  U->>UI: Open FMMS URL
  UI-->>U: Display Log In page
  U->>UI: Enter email and password, click "Log In"
  UI->>SYS: signIn(email, password)
  SYS->>DB: Verify credentials (Supabase Auth)
  alt Account locked (5 failed attempts)
    DB-->>SYS: Locked
    SYS-->>UI: Locked error
    UI-->>U: "Your account is locked for 15 minutes after 5 failed login attempts. Please try again later."
  else Invalid email or password
    DB-->>SYS: Invalid credentials
    SYS->>DB: Increase failed attempt counter
    SYS-->>UI: Error
    UI-->>U: "Invalid email or password."
  else Valid credentials
    DB-->>SYS: Session token
    SYS->>DB: Read profiles.role
    DB-->>SYS: role
    alt role = supervisor
      SYS-->>UI: Redirect to Supervisor Dashboard
    else role = engineer
      SYS-->>UI: Redirect to Engineer Dashboard
    end
    UI-->>U: Display role dashboard
  end
```

### B.2.3 UCD300 Manage User Profile

Figure B.2.3 shows how a user views and updates their own profile.

![Figure B.2.3 System Sequence Diagram for Manage User Profile](./srs-figures/fig-b-2-3-seq-profile.png)

*Figure B.2.3 System Sequence Diagram for Manage User Profile*

```mermaid
sequenceDiagram
  autonumber
  actor U as Supervisor / Engineer
  participant UI as FMMS Web UI
  participant SYS as System (Next.js API)
  participant DB as Supabase Database
  U->>UI: Click "My Profile"
  UI->>SYS: getOwnProfile()
  SYS->>DB: Select profiles where id = current user
  DB-->>SYS: full_name, role, email
  SYS-->>UI: Profile data
  UI-->>U: Display profile (role and email read-only)
  U->>UI: Edit full name and/or enter new password, click "Save Changes"
  UI->>SYS: updateOwnProfile(fullName, password?)
  alt Full name empty
    SYS-->>UI: Validation error
    UI-->>U: "Full name cannot be empty."
  else Passwords do not match / weak password
    SYS-->>UI: Validation error
    UI-->>U: "New password and confirmation do not match."
  else Valid input
    SYS->>DB: Update profiles.full_name (role unchanged)
    opt New password entered
      SYS->>DB: Update Auth password (hashed)
    end
    DB-->>SYS: Updated
    SYS-->>UI: Success
    UI-->>U: "Profile updated successfully."
  end
```

### B.2.4 UCD400 Manage Work Order

Figure B.2.4 shows creating or reporting a work order with an optional image, and updating its status with a reason and audit trail.

![Figure B.2.4 System Sequence Diagram for Manage Work Order](./srs-figures/fig-b-2-4-seq-work-order.png)

*Figure B.2.4 System Sequence Diagram for Manage Work Order*

```mermaid
sequenceDiagram
  autonumber
  actor A as Supervisor / Engineer
  participant UI as FMMS Web UI
  participant SYS as System (Next.js API)
  participant DB as Supabase Database (PostgreSQL + Storage)
  A->>UI: Click "Create Work Order" / "Report Breakdown"
  UI->>SYS: Load equipment list
  SYS->>DB: Select equipment
  DB-->>SYS: Equipment rows
  SYS-->>UI: Equipment dropdown data
  UI-->>A: Display work order form
  A->>UI: Select equipment, enter title, description, priority, condition
  opt Engineer attaches breakdown image (optional)
    A->>UI: Choose image file
    UI->>SYS: Upload image
    SYS->>DB: Store file in Supabase Storage
    alt Upload fails / invalid file
      DB-->>SYS: Error
      SYS-->>UI: Upload error
      UI-->>A: "Image upload failed. You may submit the report without an image or try again."
    else Upload succeeds
      DB-->>SYS: File path / URL
    end
  end
  A->>UI: Click "Submit"
  UI->>SYS: createWorkOrder(details, imageUrl?)
  alt Missing mandatory field
    SYS-->>UI: Validation error
    UI-->>A: "Please complete all mandatory fields before submitting."
  else Valid
    SYS->>DB: Insert work_orders (status = Pending, reported_at = now)
    SYS->>DB: Insert status_history (null -> Pending, reason = "Work order created")
    SYS->>DB: Insert notifications for Supervisor (and assigned Engineer)
    DB-->>SYS: Work order id
    SYS-->>UI: Success
    UI-->>A: "Work order submitted successfully."
  end
  A->>UI: Select new status and enter reason, click "Update Status"
  UI->>SYS: updateStatus(workOrderId, newStatus, reason)
  alt Reason empty
    SYS-->>UI: Validation error
    UI-->>A: "Please enter a reason for this status change."
  else Engineer not assigned to this work order
    SYS-->>UI: 403
    UI-->>A: "You can only update work orders assigned to you."
  else Valid
    SYS->>DB: Update work_orders.status (set / clear completed_at)
    SYS->>DB: Insert status_history (old -> new, changed_by, reason, changed_at)
    DB-->>SYS: Saved
    SYS-->>UI: Updated record + history
    UI-->>A: "Status updated successfully."
  end
```

### B.2.5 UCD500 Manage PM Schedule

Figure B.2.5 shows how the Supervisor saves a PM schedule and how reminders are generated.

![Figure B.2.5 System Sequence Diagram for Manage PM Schedule](./srs-figures/fig-b-2-5-seq-pm.png)

*Figure B.2.5 System Sequence Diagram for Manage PM Schedule*

```mermaid
sequenceDiagram
  autonumber
  actor S as Supervisor
  participant UI as FMMS Web UI
  participant SYS as System (Next.js API)
  participant DB as Supabase Database
  S->>UI: Open "PM Schedule" and click "New PM Schedule"
  UI->>SYS: Load equipment and engineer lists
  SYS->>DB: Select equipment, profiles where role = engineer
  DB-->>SYS: Lists
  SYS-->>UI: Dropdown data
  UI-->>S: Display PM Schedule form
  S->>UI: Select equipment, frequency, next due date, assigned Engineer
  UI->>SYS: savePmSchedule(data)
  alt Missing field or past due date
    SYS-->>UI: Validation error
    UI-->>S: "Please select equipment, frequency, a future due date and an Engineer."
  else Valid
    SYS->>DB: Insert / update pm_schedules (is_active = true)
    DB-->>SYS: Saved
    SYS-->>UI: Success
    UI-->>S: "PM schedule saved successfully."
  end
  Note over SYS,DB: Daily scheduled check
  SYS->>DB: Select active pm_schedules due tomorrow or today
  DB-->>SYS: Due schedules
  loop For each due schedule
    SYS->>DB: Insert notifications (1 day before / on due date)
  end
```

### B.2.6 UCD600 View Dashboard and Reports

Figure B.2.6 shows the role-scoped dashboard, search and filter, export and notifications.

![Figure B.2.6 System Sequence Diagram for View Dashboard and Reports](./srs-figures/fig-b-2-6-seq-dashboard.png)

*Figure B.2.6 System Sequence Diagram for View Dashboard and Reports*

```mermaid
sequenceDiagram
  autonumber
  actor U as Supervisor / Engineer
  participant UI as FMMS Web UI
  participant SYS as System (Next.js API)
  participant DB as Supabase Database
  U->>UI: Open Dashboard
  UI->>SYS: getDashboard(role)
  alt role = supervisor
    SYS->>DB: Select all work_orders, pm_schedules, notifications
  else role = engineer
    SYS->>DB: Select own assigned work_orders, pm_schedules, notifications
  end
  DB-->>SYS: Records
  SYS-->>UI: Counts, combined corrective + preventive list, chart data
  UI-->>U: Display dashboard with colour-coded charts and badges
  opt Search / filter
    U->>UI: Enter equipment name and/or select priority
    UI->>SYS: search(equipmentName, priority)
    SYS->>DB: Filtered query
    alt No match
      DB-->>SYS: Empty
      UI-->>U: "No records found for the selected filter."
    else Match
      DB-->>SYS: Matching rows
      UI-->>U: Filtered list
    end
  end
  opt Supervisor exports report
    U->>UI: Click "Export PDF" or "Export CSV"
    UI->>SYS: getReportData(filters)
    SYS->>DB: Select maintenance history
    DB-->>SYS: Rows
    alt No data
      UI-->>U: "There is no data to export for the selected filter."
    else Data available
      UI-->>U: Download one PDF file (jsPDF + jspdf-autotable) or one CSV file
    end
  end
  opt View notifications
    U->>UI: Click bell icon
    UI->>SYS: getNotifications()
    SYS->>DB: Select notifications where user_id = current user
    DB-->>SYS: Notifications
    UI-->>U: Notification list
    U->>UI: Click a notification
    UI->>SYS: markAsRead(id)
    SYS->>DB: Update is_read = true
  end
```

---

# Appendix C: Issues List

The following items were found while comparing the gathered requirements with the use case diagram and the ERD. They should be resolved before the design phase. The open issues are listed in Table C.1.

**Table C.1 Issues List**

| No. | Issue |
| --- | --- |
| 1 | The use case diagram shows the Engineer reporting a breakdown, but the ERD has no separate breakdown_report table. Is a breakdown report the same as creating a work order, and may assigned_engineer_id stay empty until the Supervisor assigns it? |
| 2 | The equipment table does not store an equipment image, manual or warranty expiry. Are these needed, or are they out of scope? |
| 3 | There is no table for login activity. Is a login audit log required in addition to status_history (Section 5.3)? |
| 4 | The ERD does not record who approved a PM schedule change. Is PM approval needed? |
| 5 | The notifications table has no notification type field (new work, PM reminder, status change) and no link to pm_schedules. Are these needed for filtering and for opening the related PM schedule? |
| 6 | work_orders links to one equipment unit only. If one job covers several units, is the rule one work order per equipment unit? |
| 7 | The exact Google Form / UAT respondent count and real work order sample data for testing have not been finalised. Confirm before testing: [TO CONFIRM — do not submit with this placeholder] |
| 8 | The lecturer / supervisor name and the submission date are not yet confirmed: [TO CONFIRM — do not submit with this placeholder] |
| 9 | Section 5.3 requires a password reset link valid for 30 minutes, but FMMS has no email service and uses in-app notifications only. How should a forgotten password be reset — by the Supervisor, or through an email channel? |
| 10 | FR6 requires equipment condition for every work order, but condition is stored only in the equipment table, not in work_orders. Should work_orders also store the condition at the time of the report? |
| 11 | The Green / Yellow / Red colour-coding needs a deadline, but work_orders has no due date field. What deadline rule should be used for corrective work orders (for example, by priority)? |
| 12 | pm_schedules stores only the next due date. There is no table for PM completion history. Should completed PM tasks be recorded so that the full maintenance history export (FR9) includes them? |
| 13 | FR2 (manage equipment list) is not a separate use case in Chapter 4 Revised. Should equipment management be added as its own use case or remain part of the Supervisor's setup work? |
