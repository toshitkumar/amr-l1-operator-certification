# xAPI 1.0.3 Integration & Test LRS Guide

This platform includes a reusable, production-grade **Experience API (xAPI 1.0.3)** integration layer designed for dual-mode operation:

- **Mode A – Standalone Mode:** Full learning experience without an external LMS. All xAPI 1.0.3 statements are validated and stored locally in `xapi_statements` with `delivery_status = 'stored_local'`.
- **Mode B – External LMS / LRS Integration Mode:** Statements are validated, stored locally for auditability, and forwarded asynchronously through the **secure server-side backend proxy** (`backend/xapi/xapiService.js`) to your configured LRS endpoint.

---

## Security Architecture

1. **Zero Secrets in the Browser:** LRS usernames, API keys, passwords, and bearer tokens are **never** stored in `localStorage`, session cookies, or frontend JavaScript bundles.
2. **Encrypted at Rest:** LRS secrets submitted via `POST /api/xapi/config` (Admin only) are encrypted using **AES-256-GCM** (`backend/config/db.js`) before writing to the database.
3. **Strict Backend Proxy:** All LRS communication (`GET /about`, `POST /statements`) is executed server-side with `X-Experience-API-Version: 1.0.3`.
4. **Resilience & Duplicate Prevention:**
   - Every statement carries a unique UUID (`statement.id`) and learner session `context.registration`.
   - Duplicate statement IDs are detected before transmission.
   - If the external LRS is unreachable (HTTP 5xx, timeout, or network outage), the statement is saved with `delivery_status = 'failed'` and can be replayed in batch via **Retry Failed Queue** (`POST /api/xapi/retry-queue`).

---

## Tracked xAPI Events (12 Lifecycle Events)

| # | Event | xAPI Verb IRI | Object Type |
|---|-------|---------------|-------------|
| 1 | Course Enrolled / Launched | `http://adlnet.gov/expapi/verbs/initialized` | `course` |
| 2 | Module Launched | `http://adlnet.gov/expapi/verbs/experienced` | `module` |
| 3 | Lesson Started | `http://adlnet.gov/expapi/verbs/experienced` | `lesson` |
| 4 | Lesson Completed | `http://adlnet.gov/expapi/verbs/completed` | `lesson` |
| 5 | Interactive Activity Attempted / Completed | `attempted` / `completed` | `simulation` |
| 6 | Knowledge Check Answered | `http://adlnet.gov/expapi/verbs/answered` | `cmi.interaction` |
| 7 | Module Assessment Passed / Failed | `passed` / `failed` | `assessment` |
| 8 | Practical Task Completed / Failed | `completed` / `failed` | `simulation` |
| 9 | Final Exam Passed / Failed | `passed` / `failed` | `assessment` |
| 10 | Course Completed | `http://adlnet.gov/expapi/verbs/completed` | `course` |
| 11 | Course Passed | `http://adlnet.gov/expapi/verbs/passed` | `course` |
| 12 | Certificate Earned | `http://id.tincanapi.com/verb/earned` | `certificate` |

---

## Sample Validated xAPI 1.0.3 Statements

### 1. Course Launched (`initialized`)
```json
{
  "id": "b6d0d5d4-3b94-4a30-8f4d-822e1be7e101",
  "version": "1.0.3",
  "timestamp": "2026-12-02T09:30:00.000Z",
  "actor": {
    "objectType": "Agent",
    "name": "Ravi Sharma",
    "mbox": "mailto:ravi.operator@warehouse.local"
  },
  "verb": {
    "id": "http://adlnet.gov/expapi/verbs/initialized",
    "display": { "en-US": "initialized" }
  },
  "object": {
    "objectType": "Activity",
    "id": "https://training.greyorange-amr.local/courses/amr-l1-operator-certification",
    "definition": {
      "name": { "en-US": "AMR L1 Operator Certification" },
      "description": { "en-US": "Learner launched the AMR L1 Operator Certification course." },
      "type": "http://adlnet.gov/expapi/activities/course"
    }
  },
  "context": {
    "registration": "5a8b3412-9e5a-4f3b-b3df-7f1289cd0011",
    "platform": "AMR L1 Operator Certification Platform",
    "language": "en-US"
  }
}
```

### 2. Final Examination Passed (`passed` with ISO-8601 duration & scaled score)
```json
{
  "id": "d21a8e21-8340-4a80-b2cf-2a65cb99c419",
  "version": "1.0.3",
  "timestamp": "2026-12-02T10:12:45.000Z",
  "actor": {
    "objectType": "Agent",
    "name": "Ravi Sharma",
    "mbox": "mailto:ravi.operator@warehouse.local"
  },
  "verb": {
    "id": "http://adlnet.gov/expapi/verbs/passed",
    "display": { "en-US": "passed" }
  },
  "object": {
    "objectType": "Activity",
    "id": "https://training.greyorange-amr.local/courses/amr-l1-operator-certification/assessments/final-certification-exam",
    "definition": {
      "name": { "en-US": "AMR L1 Final Certification Examination" },
      "description": { "en-US": "30-question randomized final examination (Attempt 1)" },
      "type": "http://adlnet.gov/expapi/activities/assessment"
    }
  },
  "result": {
    "completion": true,
    "success": true,
    "score": {
      "scaled": 0.9,
      "raw": 27,
      "min": 0,
      "max": 30
    },
    "duration": "PT12M20S"
  },
  "context": {
    "registration": "5a8b3412-9e5a-4f3b-b3df-7f1289cd0011",
    "platform": "AMR L1 Operator Certification Platform",
    "language": "en-US"
  }
}
```

### 3. Certificate Earned (`earned` with Certificate ID Extension)
```json
{
  "id": "e10f9c70-21b3-4781-9f03-7c4d0e6a3b14",
  "version": "1.0.3",
  "timestamp": "2026-12-02T10:13:02.000Z",
  "actor": {
    "objectType": "Agent",
    "name": "Ravi Sharma",
    "mbox": "mailto:ravi.operator@warehouse.local"
  },
  "verb": {
    "id": "http://id.tincanapi.com/verb/earned",
    "display": { "en-US": "earned" }
  },
  "object": {
    "objectType": "Activity",
    "id": "https://training.greyorange-amr.local/courses/amr-l1-operator-certification/certificates/AMR-L1-2026-4F92A1",
    "definition": {
      "name": { "en-US": "AMR L1 Operator Certification (AMR-L1-2026-4F92A1)" },
      "description": { "en-US": "Official digital certificate issued to Ravi Sharma" },
      "type": "http://adlnet.gov/expapi/activities/certificate"
    }
  },
  "result": {
    "completion": true,
    "success": true,
    "score": {
      "scaled": 0.9,
      "raw": 90,
      "min": 0,
      "max": 100
    }
  },
  "context": {
    "registration": "5a8b3412-9e5a-4f3b-b3df-7f1289cd0011",
    "platform": "AMR L1 Operator Certification Platform",
    "language": "en-US",
    "extensions": {
      "https://training.greyorange-amr.local/xapi/extensions/certificate-id": "AMR-L1-2026-4F92A1"
    }
  }
}
```

---

## Testing with an External Test LRS

### Option A: SCORM Cloud / Veracity LRS (Cloud Sandbox)
1. Create a free developer LRS on **SCORM Cloud** (`cloud.scorm.com`) or **Veracity LRS** (`lrs.io`).
2. Copy the **LRS Endpoint URL** (e.g., `https://cloud.scorm.com/lrs/YOUR_ID/sandbox/`), **API Key (Username)**, and **Secret (Password)**.
3. Sign in to this platform as **Admin** (`admin@amrl1.local` / `Admin@123`).
4. Open **xAPI / LRS Setup** in the top navigation.
5. Select **Mode B – External LMS / LRS**, choose `Basic Auth`, paste your endpoint, key, and secret, and click **Save Configuration**.
6. Click **Test LRS Connection** — the backend probes `GET <endpoint>/about` with `X-Experience-API-Version: 1.0.3` and returns the live HTTP status.
7. Launch a module or complete a quiz as a learner and watch statements appear immediately in your LRS statement stream.

### Option B: Built-in Automated Mock LRS Test
Run `npm test` to spin up a real local HTTP Test LRS server that automatically verifies:
- `GET /about` connection handshake
- `POST /statements` delivery with `X-Experience-API-Version: 1.0.3` and `Authorization: Basic ...`
- Statement schema validity & duplicate UUID prevention
- Simulated LRS `503` outage -> automatic queueing into `failed` -> batch replay via `POST /api/xapi/retry-queue`.

---

## Notes on SCORM 1.2, SCORM 2004, and cmi5
- **Primary Standard:** This platform implements full **xAPI 1.0.3** (the modern ADL standard supporting multi-device, offline retry queues, rich simulation/practical scoring, and standalone + LMS operation).
- **cmi5 Compatibility:** Because every statement uses `context.registration`, standard ADL verbs (`initialized`, `experienced`, `completed`, `passed`, `failed`), and ISO-8601 durations, an organization deploying inside a cmi5-enabled LMS can wrap the platform URL with a `cmi5.xml` AU manifest pointing to `http://<your-host>/`.
- **SCORM 1.2 / 2004 Wrapper Option:** Legacy LMS platforms that only accept SCORM ZIP packages can load this platform via a thin SCORM dispatch launcher (`imsmanifest.xml` + iframe) while letting this backend send rich telemetry directly to the organization's LRS.
