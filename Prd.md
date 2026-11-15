# PRD — Equipment Maintenance Management System (FMMS)
## Untuk AMKOR Technology Malaysia Sdn. Bhd. (AMKOR), Telok Panglima Garang, Selangor

> **Versi:** v1.3 — FINAL (dibetulkan organisasi & entiti)
> **Versi lama:** v1.2 — FINAL (kemaskini 15 Nov 2026)
> **Status:** ✅ SEMUA SOALAN DAH JAWAB — TIADA LAGI TBD. PRD ini boleh dipakai untuk bina.
> **Sumber:** Final Year Proposal — Muhammad Daniel Farhan bin Ahmad Yunus, BITS, UMP + jawapan owner (2 pusingan).
> **Tech stack (CONFIRMED):** Next.js + Supabase, deploy di Vercel. UI: Tailwind + shadcn/ui.
> **Data:** Dummy data untuk demo (bukan data sebenar AMKOR).
> **Perubahan besar v1.1:** Aktor 3 → 2 (Engineer + Maintenance Staff digabung jadi Engineer). Asset dibuang — Equipment sahaja.
> **⚠️ PEMBETULAN PENTING v1.3 (15 Nov 2026) — BACA DULU:**
> Versi sebelum ini SILAP tentang organisasi & entiti utama. Yang betul:
> - **Organisasi:** **AMKOR Technology Malaysia Sdn. Bhd.** — syarikat **semikonduktor** di **Telok Panglima Garang, Selangor**. **BUKAN** Akademi Mokhtar Dahari, **BUKAN** di Gambang, Pahang.
> - **Entiti utama:** **Equipment / Machine** kilang semikonduktor (contoh: Test Handler, Oven, Wire Bonder, Die Attach, Molding Machine, Plating Line, AOI Machine). **BUKAN** Dewan / Asrama / Padang / Gimnasium / Surau.
> - Semua rujukan "Facility / Facilities / Dewan / Asrama" dalam versi lama telah ditukar kepada **Equipment** dalam versi ini. Jika masih ada sisa rujukan lama, anggap ia sebagai Equipment.

> **Perubahan v1.2 (FINAL):** T1–T6 dikunci. Status boleh lompat terus. Audit trail status diwajibkan. PDF = jsPDF + autotable, 1 laporan = 1 fail. Responden UAT = 3 orang. Gantt kekal Mar 2026 – Jan 2027.

---

## 1. Ringkasan Produk

### 1.1 Masalah
AMKOR masih urus penyelenggaraan equipment secara **manual** — borang kertas, logbook, WhatsApp, panggilan telefon. Akibatnya: laporan lambat, status susah kesan, rekod tak berpusat, kerja tertindih / tertinggal, preventive tak konsisten, susah audit & rancang.

### 1.2 Penyelesaian
**FMMS** — sistem **web-based** yang memusatkan:
1. Pelaporan kerosakan / permintaan penyelenggaraan (dengan upload gambar — pilihan)
2. Pengurusan work order (cipta, assign, track, update, tutup — status boleh undur)
3. Jadual Preventive Maintenance (table khas, berasingan dari Work Order)
4. Rekod equipment & sejarah penyelenggaraan (Equipment sahaja, tiada Asset)
5. Dashboard pemantauan — papar **kedua-dua** Corrective (Work Order) dan Preventive (Schedule) supaya Supervisor nampak keseluruhan
6. Laporan dalam sistem + export PDF / CSV

### 1.3 Objektif
1. Sistem berpusat untuk urus permintaan penyelenggaraan, work order, dan jadual preventive di AMKOR Technology Malaysia Sdn. Bhd..
2. Dashboard untuk pemantauan masa nyata status penyelenggaraan dan prestasi.
3. Nilai kebolehgunaan & keberkesanan melalui ujian dengan pengguna sebenar.

### 1.4 Skop — IN / OUT

**IN SCOPE (CONFIRMED):**
- Laporan kerosakan dengan **upload gambar (pilihan, bukan wajib)**
- Work Order untuk Corrective Maintenance
- Table khas Preventive Maintenance Schedule
- Dashboard gabungan Corrective + Preventive
- Rekod **Equipment** + sejarah penyelenggaraan
- Laporan dalam sistem + export **PDF / CSV**
- User management oleh Admin sahaja (tiada public register)
- Notifikasi **in-app sahaja** (tiada WhatsApp / Email / SMS)
- Dummy data untuk demo

**OUT OF SCOPE:**
- ❌ IoT / sensor, AI predictive, integrasi kewangan / procurement / HR, mobile app native
- ❌ Inventory / spare parts, bajet / kos, vendor / contractor luar, QR code
- ❌ **Asset sebagai entiti berasingan** — dibuang dalam v1.1, Equipment sahaja yang dipakai (CONFIRMED S8)

---

## 2. Aktor & Peranan — CONFIRMED v1.1 (S1 + S11)

> **Keputusan v1.1 (S1):** Engineer dan Maintenance Staff **digabungkan** dan **di-rename sebagai Engineer**.
> Jadi sekarang hanya ada **2 aktor**. Semua rujukan kepada "Maintenance Staff" dalam proposal / PRD lama hendaklah dibaca sebagai **Engineer**.

| Aktor | Nama dalam sistem | Peranan |
|---|---|---|
| **Admin** | Supervisor | Urus pengguna, equipment, work order, jadual preventive, dashboard, laporan. |
| **Engineer** | Engineer | Laksana kerja penyelenggaraan (gabungan peranan Staff + Engineer lama), hantar laporan, kemaskini status, terima notifikasi. |

### 2.1 RBAC — FINAL (kunci)

| Keupayaan | Supervisor (Admin) | Engineer |
|---|---|---|
| Login | ✅ | ✅ |
| Hantar laporan kerosakan (+ gambar pilihan) | ✅ | ✅ |
| Lihat status laporan sendiri | ✅ | ✅ |
| Cipta Work Order | ✅ | ❌ |
| Assign Work Order kepada Engineer | ✅ | ❌ |
| Kemaskini status Work Order | ✅ | ✅ (kerja yang di-assign kepada dia) |
| **Undur status Work Order** (cth: Completed → In Progress) | ✅ | ✅ (kerja sendiri — CONFIRMED S2) |
| Cipta / kemaskini Preventive Schedule | ✅ | ❌ (lihat sahaja) |
| Urus Equipment | ✅ (tambah / kemaskini / nyahaktif) | ❌ (lihat sahaja) |
| Urus Pengguna | ✅ | ❌ |
| Lihat Dashboard penuh + Laporan + Export PDF/CSV | ✅ | ❌ — Engineer hanya nampak kerja sendiri + jadual preventive yang berkaitan |
| Lihat Notifikasi in-app | ✅ (notifikasi kerja selesai) | ✅ (sebelum & selepas kerja) |

**Peraturan RBAC:**
- Jangan harap frontend sahaja — enforce di Supabase Row Level Security (RLS) + semak `role` di server.
- Engineer hanya boleh kemaskini Work Order yang `assigned_to = dia`. Supervisor boleh kemaskini semua.
- Tiada peranan ketiga. Jangan tambah "Staff", "Requester", "Pelajar", atau "Orang awam".

### 2.2 Siapa boleh lapor kerosakan?
Supervisor + Engineer sahaja. Tiada akaun awam. Akaun hanya dicipta oleh Supervisor.

---

## 3. User Stories (dikemaskini — 2 aktor)

### 3.1 Semua Aktor
- US-01: Sebagai pengguna, saya mahu hantar laporan kerosakan (equipment + keterangan + gambar pilihan) supaya kerja pembaikan boleh dimulakan.
- US-02: Sebagai pengguna, saya mahu semak status laporan / work order saya supaya saya tahu progress sebenar.

### 3.2 Supervisor
- US-A1: Sebagai Supervisor, saya mahu cipta & assign Work Order kepada Engineer supaya kerja diagih jelas.
- US-A2: Sebagai Supervisor, saya mahu urus jadual Preventive Maintenance supaya tiada penyelenggaraan berjadual tertinggal.
- US-A3: Sebagai Supervisor, saya mahu urus rekod equipment supaya data tepat.
- US-A4: Sebagai Supervisor, saya mahu lihat dashboard gabungan Corrective + Preventive supaya saya nampak keseluruhan prestasi.
- US-A5: Sebagai Supervisor, saya mahu lihat laporan dalam sistem & export PDF / CSV untuk rekod / mesyuarat.
- US-A6: Sebagai Supervisor, saya mahu urus pengguna (tambah / kemaskini / nyahaktif) kerana tiada public register.
- US-A7: Sebagai Supervisor, saya mahu terima notifikasi bila kerja selesai supaya saya boleh pantau penutupan kerja.

### 3.3 Engineer (gabungan Staff + Engineer lama)
- US-E1: Sebagai Engineer, saya mahu lihat senarai kerja yang di-assign kepada saya (Work Order + tugasan Preventive).
- US-E2: Sebagai Engineer, saya mahu kemaskini status kerja saya — termasuk **undur status** kalau kerja perlu dibuat semula — supaya Supervisor nampak progress sebenar.
- US-E3: Sebagai Engineer, saya mahu terima notifikasi in-app **sebelum & selepas** kerja maintenance.
- US-E4: Sebagai Engineer, saya mahu lihat sejarah penyelenggaraan sesuatu equipment.

---

## 4. Keperluan Fungsian (FR) — CONFIRMED

| ID | Keperluan | Aktor |
|---|---|---|
| FR1 | Hantar maintenance request: pilih equipment, tulis keterangan isu, **upload gambar — PILIHAN (CONFIRMED S3)**. | Semua |
| FR2 | Cipta & assign Work Order kepada Engineer. | Supervisor |
| FR3 | Jejak status Work Order — **hanya 3 status**: `Pending` → `In Progress` → `Completed`. **Status BOLEH UNDUR** (CONFIRMED S2): `Completed → In Progress`, `In Progress → Pending`. Tiada status lain. | Semua (ikut RBAC) |
| FR4 | Jadualkan Preventive Maintenance dalam **table khas** berasingan + hantar reminder in-app. | Supervisor |
| FR5 | Simpan rekod **equipment** & sejarah penyelenggaraan. (Asset dibuang — S8) | Supervisor (urus), Engineer lihat |
| FR6 | Dashboard papar **kedua-dua** Corrective (Work Order) + Preventive (Schedule) + keadaan equipment. | Supervisor (penuh), Engineer (terhad) |
| FR7 | Urus akaun pengguna. Tiada public register. Peranan yang wujud: `supervisor`, `engineer` sahaja. | Supervisor |
| FR8 | Laporan: papar dalam sistem + export **PDF / CSV**. | Supervisor |
| FR9 | Upload gambar dalam laporan kerosakan — **pilihan**. | Semua |
| FR10 | Notifikasi in-app kepada pelaksana kerja — dihantar **sebelum & selepas** kerja maintenance. Supervisor juga terima notifikasi bila kerja selesai (CONFIRMED S6). | Sistem → Engineer / Supervisor |

### 4.1 Corrective vs Preventive — CONFIRMED
- **Corrective** = direkod melalui **Work Order biasa**. Dicetuskan oleh laporan kerosakan.
- **Preventive** = direkod dalam **table khas Preventive Maintenance Schedule**. Dicetuskan oleh jadual, bukan laporan.
- **Dashboard** = papar **kedua-duanya**.
- Jangan gabungkan dalam satu table.

### 4.2 Peraturan Status Work Order — CONFIRMED v1.1 (S2)
- Status yang dibenarkan: `Pending`, `In Progress`, `Completed` sahaja.
- **Peralihan dibenarkan (semua arah antara 3 status ini):**
  - `Pending → In Progress`, `In Progress → Completed` (ke depan)
  - `Completed → In Progress`, `In Progress → Pending` (undur — CONFIRMED S2)
  - `Pending → Completed` — **DIBENARKAN (CONFIRMED T1 — lompat terus boleh).**
  - `Completed → Pending` — **DIBENARKAN (CONFIRMED T1 — lompat terus boleh).**
  - Kesimpulan T1: **Sebarang peralihan antara 3 status dibenarkan.** Tiada state machine ketat. Tiada peralihan yang dihalang.
- **Audit trail status DIWAJIBKAN (CONFIRMED T2):** Setiap perubahan status MESTI direkod dalam table `WORK_ORDER_STATUS_LOG` — siapa ubah, bila, status lama → status baru, nota (pilihan). Ini wajib sebab status boleh undur / lompat — Supervisor mesti boleh audit siapa tukar apa.
- Tiada `Cancelled / Rejected / On Hold / Verified`. Jangan tambah senyap-senyap.

---

## 5. Keperluan Bukan Fungsian (NFR)

| ID | Kategori | Keperluan |
|---|---|---|
| NFR1 | Usability | Interface mesra pengguna untuk staf teknikal & bukan teknikal. Diuji via SUS. |
| NFR2 | Performance | Dashboard papar dalam < 3 saat. |
| NFR3 | Security | Login selamat + RBAC (2 peranan sahaja). Akaun hanya dicipta Supervisor. |
| NFR4 | Reliability | Boleh diakses 24/7, downtime minimum. Tiada SLA spesifik / tiada KPI. |
| NFR5 | Maintainability | Kod modular & didokumenkan. |
| NFR6 | Compatibility | Berfungsi pada pelayar web moden & peranti mudah alih. |

---

## 6. Halaman / Modul

### 6.1 Auth
- Login sahaja. **Tiada Register / Sign-up awam.**
- Akaun dicipta oleh Supervisor. Peranan: `supervisor` / `engineer` sahaja.

### 6.2 Dashboard
- **Supervisor:** Ringkasan Work Order mengikut status, ringkasan Preventive (akan datang / tertunggak / selesai), keadaan equipment, senarai kerja terkini, notifikasi terkini.
- **Engineer:** Kerja saya (Work Order yang di-assign kepada saya), Preventive yang berkaitan dengan saya, notifikasi saya.
- Jangan tunjuk dashboard Supervisor kepada Engineer.

### 6.3 Laporan Kerosakan (Maintenance Requests)
- Senarai laporan, borang (Equipment + Keterangan + **Gambar — pilihan**), detail + status + gambar (jika ada).

### 6.4 Work Orders (Corrective)
- Senarai, cipta (Supervisor), assign kepada Engineer (Supervisor), kemaskini status termasuk undur (pelaksana / Supervisor), detail + sejarah + gambar berkaitan.

### 6.5 Preventive Maintenance Schedule (Table Khas)
- Senarai jadual, cipta / kemaskini (Supervisor), medan: equipment, jenis kerja preventive, kekerapan / tarikh, pelaksana (Engineer), status jadual.
- Reminder in-app sebelum & selepas kerja (lihat §8).

### 6.6 Equipment (ganti Equipment / Assets — S8)
- Senarai equipment (dummy data), detail equipment + sejarah penyelenggaraan equipment tersebut.
- Medan equipment: nama, lokasi, keterangan, keadaan (condition). Tiada level Asset di bawahnya.
- Supervisor urus; Engineer lihat sahaja.

### 6.7 Reports
- Papar dalam sistem + export **PDF / CSV**.
- Jenis: Work Order Summary, Preventive Compliance, Equipment Condition.
- **Format PDF (CONFIRMED T3): 1 laporan = 1 fail PDF.** Bukan dashboard penuh. Kandungan setiap PDF: tajuk laporan + tarikh dijana + filter yang dipilih (contoh: julat tarikh, status, equipment) + table data + jumlah / ringkasan + footer (nama sistem + muka surat).
- **Library PDF (CONFIRMED T4): jsPDF + jspdf-autotable.** Sebab paling biasa digunakan + paling senang untuk table dalam Next.js. Jangan guna library lain tanpa sebab.
- Export CSV: satu laporan = satu fail `.csv`, header row = nama kolum, ikut filter yang sama seperti PDF.

### 6.8 User Management (Supervisor)
- Senarai pengguna, tambah / kemaskini / nyahaktif, tetapkan peranan (`supervisor` / `engineer` sahaja).

### 6.9 Notifications (In-App)
- Senarai notifikasi, lihat / tandakan dibaca.

---

## 7. Dummy ERD — v1.1 (Equipment sahaja, tiada Asset)

> **Perubahan v1.1 (S8):** Table `ASSETS` **dibuang**. Semua yang dulu rujuk `asset_id` sekarang rujuk `equipment_id`.
> Dummy untuk pembangunan & demo, berasaskan FR yang dah confirm + Supabase (Postgres). Bukan data sebenar AMKOR.

### 7.1 Gambarajah ERD (Mermaid)

```mermaid
erDiagram
  USERS ||--o{ MAINTENANCE_REQUESTS : submits
  USERS ||--o{ WORK_ORDERS : assigned_to
  USERS ||--o{ PREVENTIVE_SCHEDULES : assigned_to
  USERS ||--o{ NOTIFICATIONS : receives
  EQUIPMENT ||--o{ MAINTENANCE_REQUESTS : reported_for
  EQUIPMENT ||--o{ WORK_ORDERS : covered_by
  EQUIPMENT ||--o{ PREVENTIVE_SCHEDULES : scheduled_for
  EQUIPMENT ||--o{ MAINTENANCE_HISTORY : has
  MAINTENANCE_REQUESTS ||--o| WORK_ORDERS : creates
  WORK_ORDERS ||--o{ MAINTENANCE_HISTORY : generates
  PREVENTIVE_SCHEDULES ||--o{ MAINTENANCE_HISTORY : generates
  WORK_ORDERS ||--o{ WORK_ORDER_STATUS_LOG : has
  WORK_ORDERS ||--o{ REQUEST_IMAGES : has
  MAINTENANCE_REQUESTS ||--o{ REQUEST_IMAGES : has

  USERS {
    uuid id PK
    string email UK
    string full_name
    string role "supervisor | engineer"
    boolean is_active
    timestamptz created_at
  }
  EQUIPMENT {
    uuid id PK
    string name "cth: Test Handler HT-01"
    string equipment_type "cth: Test Handler / Oven / Wire Bonder"
    string location "cth: Production Line 1 / Cleanroom"
    string description
    string condition "good | fair | poor | out_of_service"
    timestamptz created_at
  }
  MAINTENANCE_REQUESTS {
    uuid id PK
    uuid reporter_id FK
    uuid equipment_id FK
    string title
    text description
    string priority "low | medium | high"
    string status "open | in_progress | resolved"
    timestamptz created_at
  }
  WORK_ORDERS {
    uuid id PK
    uuid request_id FK "nullable"
    uuid equipment_id FK
    uuid assigned_to FK
    uuid created_by FK
    string title
    text description
    string type "corrective"
    string status "pending | in_progress | completed"
    timestamptz due_date
    timestamptz completed_at
    timestamptz created_at
  }
  PREVENTIVE_SCHEDULES {
    uuid id PK
    uuid equipment_id FK
    uuid assigned_to FK
    uuid created_by FK
    string title
    text description
    string frequency "weekly | monthly | quarterly | yearly"
    date next_due_date
    string status "scheduled | in_progress | completed | overdue"
    timestamptz created_at
  }
  MAINTENANCE_HISTORY {
    uuid id PK
    uuid equipment_id FK
    uuid work_order_id FK "nullable"
    uuid preventive_schedule_id FK "nullable"
    uuid performed_by FK
    text notes
    timestamptz performed_at
  }
  REQUEST_IMAGES {
    uuid id PK
    uuid request_id FK "nullable"
    uuid work_order_id FK "nullable"
    string storage_path
    timestamptz uploaded_at
  }
  WORK_ORDER_STATUS_LOG {
    uuid id PK
    uuid work_order_id FK
    uuid changed_by FK
    string old_status "pending | in_progress | completed | null"
    string new_status "pending | in_progress | completed"
    text note "nullable"
    timestamptz changed_at
  }
  NOTIFICATIONS {
    uuid id PK
    uuid user_id FK
    string type "before_maintenance | after_maintenance | work_order_assigned | status_changed"
    string title
    text message
    uuid related_work_order_id FK "nullable"
    uuid related_schedule_id FK "nullable"
    boolean is_read
    timestamptz created_at
  }
```

### 7.2 Nota ERD v1.1
1. **Tiada table ASSETS.** `EQUIPMENT` adalah satu-satunya entiti tempat / item yang diselenggara. Contoh Equipment: "Equipment semikonduktor", "Equipment semikonduktor A", "Equipment semikonduktor", "Gelanggang Futsal". Jangan cipta semula Asset.
2. Corrective vs Preventive diasingkan: `WORK_ORDERS.type = 'corrective'` sahaja. Preventive dalam `PREVENTIVE_SCHEDULES`.
3. `MAINTENANCE_REQUESTS → WORK_ORDERS` adalah 1-ke-1 dalam dummy ini. Kalau satu laporan perlu pecah jadi banyak Work Order, beritahu.
4. `REQUEST_IMAGES`: isi sama ada `request_id` atau `work_order_id`, bukan dua-dua. Gambar adalah **pilihan** (S3) — jadi request / work order boleh wujud tanpa gambar.
5. `MAINTENANCE_HISTORY` dijana bila Work Order / Preventive Schedule selesai — ia adalah sejarah equipment.
6. `priority` (low/medium/high) dan `condition` (good/fair/poor/out_of_service) — **CONFIRMED OK (S7)**.
7. `role` dalam `USERS` hanya ada 2 nilai: `supervisor | engineer`. Tiada `maintenance_staff`, tiada `requester`.
8. Semua ID guna `uuid` (default Supabase / Postgres). Storage gambar: Supabase Storage (bucket `request-images`).
9. **Status Work Order boleh undur / lompat** — jadi JANGAN enforce check constraint yang halang peralihan di DB. Sebarang peralihan antara 3 status dibenarkan (T1).
10. **Audit trail status DIWAJIBKAN (T2):** tambah table `WORK_ORDER_STATUS_LOG` (lihat §7.1). Setiap perubahan status cipta 1 row di sini.

### 7.3 Dummy Data (untuk demo)
- 2 pengguna teras + beberapa dummy: 1 Supervisor, 2–3 Engineer (nama dummy, bukan nama sebenar AMKOR)
- ~8 Equipment (contoh: Test Handler, Oven / Curing Oven, Wire Bonder, Die Attach Machine, Molding Machine, Plating Line, Automated Optical Inspection (AOI) Machine, Compressor / Chiller)
- ~10 Maintenance Requests (sebahagian ada gambar, sebahagian tiada — sebab gambar pilihan)
- ~8 Work Orders (campur Pending / In Progress / Completed)
- ~6 Preventive Schedules (campur scheduled / overdue / completed)
- Beberapa Notifications (before / after maintenance)
- Semua data dilabel "DEMO" dalam UI.

---

## 8. Notifikasi & Reminder — CONFIRMED v1.1

- **Saluran:** In-app sahaja. Tiada WhatsApp / Email / SMS.
- **Penerima:**
  - Engineer yang di-assign — sebelum & selepas kerja (CONFIRMED S5: **1 hari sebelum + pada hari due** untuk "sebelum"; "selepas" = bila kerja ditanda Completed).
  - Supervisor — bila kerja selesai (CONFIRMED S6: **Ya**).
- **Jenis notifikasi:** `before_maintenance`, `after_maintenance`, `work_order_assigned`, `status_changed`.
- **"Sebelum" = 1 hari sebelum + hari due** (CONFIRMED S5). Jangan bina logik masa lain.

---

## 9. Tech Stack — CONFIRMED

| Lapisan | Pilihan | Nota |
|---|---|---|
| Frontend + Backend | **Next.js** (TypeScript, App Router) | Satu codebase. |
| Database + Auth + Storage | **Supabase** (Postgres + Auth + Storage) | Auth = Supabase Auth. Storage gambar = Supabase Storage. |
| Deployment | **Vercel** | Deploy Next.js di Vercel, sambung ke Supabase. |
| UI | **Tailwind + shadcn/ui** (CONFIRMED S9) | — |
| Laporan PDF / CSV | **jsPDF + jspdf-autotable** (CONFIRMED T4). 1 laporan = 1 fail PDF. CSV dijana dari data yang sama. |

**Peraturan:**
- Jangan guna PHP / Laravel — Gantt lama dalam proposal yang sebut PHP adalah **terbatal**.
- RBAC: Supabase Auth + `role` dalam `USERS` + RLS. Jangan harap frontend sahaja.
- Gambar → Supabase Storage, bukan base64 dalam DB.

---

## 10. Metodologi & Fasa (dari proposal — masih pakai)
- Kaedah: **RAD** — 2 pusingan prototaip + UAT.
- Fasa: Requirements → User Design Iterasi 1 → User Design Iterasi 2 → Construction → Cutover.
- Jadual: **Mar 2026 – Jan 2027 — KEKAL (CONFIRMED T6).** Tukar stack ke Next.js + Supabase tidak ubah Gantt.

---

## 11. Ujian & Penilaian — CONFIRMED v1.1 (S11)

- **Responden UAT / SUS:** **2 aktor sahaja** — **Supervisor + Engineer**. (Dulu 3, sekarang 2 sebab Staff digabung jadi Engineer.)
- **Kaedah:** SUS — 10 soalan, skala Likert 1–5.
- **Bilangan responden: 3 orang (CONFIRMED T5).** Pecahan cadangan: 1 Supervisor + 2 Engineer — sebab hanya ada 2 aktor. Kalau pecahan lain (contoh: 2 Supervisor + 1 Engineer), owner sahkan sebelum UAT.
- **KPI kejayaan:** **TIADA.** Tiada skor SUS minimum. Kejayaan = sistem berfungsi ikut FR + pengguna boleh guna (SUS sebagai bukti, bukan ambang lulus/gagal).

---

## 12. Perkara Yang Masih Terbuka — TIADA LAGI (v1.2 FINAL)

Semua soalan besar (S1–S11) dan soalan kecil (T1–T6) **dah jawab**. Tiada lagi TBD dalam PRD ini.

Rekod keputusan T1–T6 untuk rujukan:
| # | Keputusan FINAL |
|---|---|
| T1 | Status boleh lompat terus — sebarang peralihan antara Pending / In Progress / Completed dibenarkan. |
| T2 | Audit trail status DIWAJIBKAN — table `WORK_ORDER_STATUS_LOG`. |
| T3 | Format PDF: 1 laporan = 1 fail PDF (tajuk + tarikh + filter + table + ringkasan + footer). |
| T4 | Library PDF: **jsPDF + jspdf-autotable**. CSV dari data yang sama. |
| T5 | Responden UAT / SUS: **3 orang** (cadangan pecahan: 1 Supervisor + 2 Engineer). |
| T6 | Gantt **kekal** Mar 2026 – Jan 2027. |

Jika ada perubahan selepas ini, ia adalah **perubahan skop** — kemaskini PRD ini dan naikkan versi (v1.3, dll), jangan ubah senyap-senyap dalam kod.

## 13. Definition of Done (PRD v1.3 FINAL)

✅ PRD ini **LENGKAP**. Semua S1–S11 dan T1–T6 dah jawab. Tiada TBD.

Langkah seterusnya:
1. Setup Next.js + Supabase + Vercel + Tailwind/shadcn/ui → 2. Bina skema DB ikut ERD §7 (termasuk `WORK_ORDER_STATUS_LOG`) + seed dummy data → 3. Bina Auth + Dashboard + Work Orders dulu (teras), kemudian Preventive, Reports (jsPDF + autotable), Notifications.

---

*— Tamat PRD v1.3 FINAL (dibetulkan) —*
