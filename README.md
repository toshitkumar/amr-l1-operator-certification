# AMR L1 Operator Certification – Interactive E-Learning Platform

**Created by Toshit Kumar**  
**Live Interactive Demo:** https://toshitkumar.github.io/amr-l1-operator-certification/  
**Direct Windows GUI Launcher:** Double-click `Open-AMR-Certification-GUI.bat` (or `Start-AMR-Certification.bat`)

A full-stack, production-ready interactive e-learning and certification platform for **Industrial Autonomous Mobile Robot (AMR) L1 Operators**, styled in an industrial charcoal & orange enterprise theme (inspired by GreyOrange warehouse robotics) with **2 Live Interactive Robot Simulators**, **xAPI 1.0.3** interoperability, server-side **A4 Landscape PDF digital certificates with QR verification**, a mandatory safety gate, and an Admin Analytics Portal.

---

## Key Capabilities

- **10 Complete Interactive Modules** written in simple, beginner-friendly English:
  1. **Module 01** – Introduction to AMR *(includes official verified GreyOrange Ranger GTP / TTP / IL YouTube videos + AMR vs AGV sorter & workflow builder)*
  2. **Module 02** – AMR Hardware & Components *(interactive clickable SVG robot component diagram + function matcher)*
  3. **Module 03** – Safety & Precautions *(safety zone distance simulator + **Mandatory Safety Checkpoint**)*
  4. **Module 04** – AMR Operation *(virtual AMR startup console + step-sequence ordering lab)*
  5. **Module 05** – Navigation & Movement *(interactive warehouse map with live obstacle spawning & rerouting)*
  6. **Module 06** – Fleet Management System *(clearly labeled simulated generic fleet dashboard with alert triage)*
  7. **Module 07** – Battery & Charging Management *(charging bay simulator + safe/unsafe practice quiz)*
  8. **Module 08** – Basic Troubleshooting *(branching troubleshooting decision tree + L1 vs L2 escalation sorter)*
  9. **Module 09** – Daily Inspection & Basic Maintenance *(SVG defect spotter + digital inspection checklist + handover report generator)*
  10. **Module 10** – Final Practical Assessment & Certification *(10 measurable practical tasks with mandatory safety-critical gate + 30-question randomized Final Examination)*
- **Strict Server-Side Assessment & Safety Gate Engine**:
  - Randomized module quizzes (5–10 questions), instant feedback, retry, and score tracking.
  - 30-question randomized Final Examination (configurable passing threshold, default **80%**, default **3 max attempts**).
  - 10 Practical Tasks including **4 mandatory safety-critical tasks** (`prac_2_safety_zones`, `prac_3_preop_inspection`, `prac_7_charging_safety`, `prac_8_estop_troubleshoot`). Failing any safety-critical task blocks certification regardless of written exam score.
- **Digital Certificate Generation & Public Verification**:
  - Server-side A4 Landscape PDF (`pdfkit`) with scannable QR code (`qrcode`), unique `AMR-L1-YYYY-XXXXXX` ID, duplicate prevention, and public verification page (`/?verify=CODE`).
  - Admin revoke/restore support (`Valid` / `Revoked`).
- **xAPI 1.0.3 Interoperability (Mode A + Mode B)**:
  - **Mode A (Standalone):** Full local tracking, local xAPI statement log, and learner progress persistence without an external LMS.
  - **Mode B (External LMS / LRS):** Secure backend proxy with AES-256-GCM encrypted LRS credentials (never exposed to the browser), strict xAPI 1.0.3 validation, UUID duplicate prevention, retry queue for failed deliveries, and live LRS connection tester.
- **Admin Dashboard & Reporting**:
  - Learner progress, completion analytics charts (Recharts), failed learner identification, configurable thresholds/attempts, custom question bank CRUD, certificate revocation, xAPI logs, audit logs, and CSV export.

> **Technical Accuracy Note:** Generic industrial AMR guidance is clearly separated from OEM-specific details. No GreyOrange-specific error codes, unpublished sensor positions, or fake GreyOrange software screenshots are invented. Operators are always directed to verify site-specific SOPs and official OEM manuals.

---

## Quick Start (Local Development & Production)

### Prerequisites
- **Node.js 22+** (verified on Node `v24.21.0` with built-in `node:sqlite`, zero native C++ build tools needed)
- **npm 10+**

### 1. Install Dependencies
```bash
cd "d:\Workshop 2\amr-l1-certification"
npm install
```

### 2. Build Frontend
```bash
npm run build
```

### 3. Run Automated Tests (All Core Flows + Mock LRS)
```bash
npm test
```

### 4. Start Unified Server
```bash
npm start
```
Open **http://127.0.0.1:4100** (or double-click `Start-AMR-Certification.bat` on Windows).

### Demo Credentials
| Role | Email | Password |
|------|-------|----------|
| **Demo Operator (Learner)** | `operator@amrl1.local` | `Operator@123` |
| **Training Admin** | `admin@amrl1.local` | `Admin@123` |

You can also register new operator accounts directly on the Sign-In screen.

---

## Project Architecture

```text
amr-l1-certification/
├── backend/
│   ├── config/db.js              # SQLite persistence (mirrors PostgreSQL schema), scrypt auth, AES-256-GCM secrets
│   ├── middleware/auth.js        # Stateless HMAC-SHA256 JWT + RBAC (learner / admin)
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth (register, login, me)
│   │   ├── courseRoutes.js       # /api/course (summary, launch, lesson, activity, knowledge-check, heartbeat)
│   │   ├── assessmentRoutes.js   # /api/assessments (module quizzes, 10 practical tasks, 30-Q final exam)
│   │   ├── certificateRoutes.js  # /api/certificates (issue, mine, PDF download, public verify, revoke)
│   │   ├── xapiRoutes.js         # /api/xapi (config, test-connection, statement proxy, retry-queue, logs)
│   │   └── adminRoutes.js        # /api/admin (overview, settings, reset attempts, questions CRUD, CSV export)
│   ├── services/
│   │   ├── eligibility.js        # Server-side progress & mandatory safety gate verification
│   │   └── certificatePdf.js     # A4 Landscape PDF generator with QR code
│   ├── xapi/xapiService.js       # xAPI 1.0.3 builder, validator, duplicate check, Mode B proxy & retry queue
│   ├── tests/api.test.mjs        # Automated test suite with local mock LRS
│   └── server.js                 # Express server (serves API + built React SPA)
├── database/
│   ├── migrations/001_initial_postgresql.sql  # Production PostgreSQL schema & indexes
│   └── schemas/sqlite_schema.sql              # Local SQLite schema (1:1 mirror)
├── docs/
│   ├── xAPI-INTEGRATION.md       # xAPI 1.0.3 specification, sample statements & Test LRS guide
│   ├── ADMIN-GUIDE.md            # Administrator guide
│   └── LEARNER-GUIDE.md          # Learner user guide
├── src/
│   ├── components/               # Layout, IntroVideoCard, TechnicalDiagram, QuizRunner
│   ├── data/                     # 10 complete modules + 35-question Final Exam pool + 10 Practical Tasks
│   ├── pages/                    # Auth, Dashboard, Module, FinalExam, Certificate, Verify, xAPI, Admin
│   ├── simulations/              # Interactive labs for Modules 01–05 and 06–10
│   ├── services/api.ts           # Typed API client
│   └── xapi/client.ts            # Reusable frontend xAPI telemetry helper (calls secure backend proxy)
└── Start-AMR-Certification.bat   # Windows one-click launcher
```

---

## Production Deployment Guide

### Environment Variables
Set the following environment variables in production (never commit secrets):

| Variable | Description | Default (Local Dev) |
|----------|-------------|---------------------|
| `PORT` | HTTP port to bind | `4100` |
| `AMR_JWT_SECRET` | Strong random secret (32+ bytes) for signing auth tokens | Dev fallback |
| `AMR_MASTER_KEY` | Strong 32+ byte secret for AES-256-GCM LRS credential encryption | Dev fallback |
| `AMR_DB_PATH` | Custom SQLite file path (or use PostgreSQL adapter with `database/migrations/001_initial_postgresql.sql`) | `database/data/amr_certification.sqlite3` |

### PostgreSQL Setup
Apply the included production migration script:
```bash
psql "$DATABASE_URL" -f database/migrations/001_initial_postgresql.sql
```

### Embedding inside an External LMS (iframe)
- The backend configures iframe-compatible headers (`frameguard: false`) so external LMS portals (Moodle, Cornerstone, TalentLMS, Docebo, SAP SuccessFactors) can embed the platform cleanly.
- Configure your external LRS in **xAPI / LRS Setup** (Mode B) using an Admin account. See [docs/xAPI-INTEGRATION.md](docs/xAPI-INTEGRATION.md) for complete setup instructions.

---

## Documentation
- [xAPI 1.0.3 Integration & Test LRS Guide](docs/xAPI-INTEGRATION.md)
- [Administrator Guide](docs/ADMIN-GUIDE.md)
- [Learner User Guide](docs/LEARNER-GUIDE.md)
