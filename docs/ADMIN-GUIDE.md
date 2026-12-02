# Administrator Guide – AMR L1 Operator Certification Platform

## 1. Signing In as Administrator
- Open the platform at `http://127.0.0.1:4100` (or your deployed URL).
- Sign in with an Administrator account (default local demo: `admin@amrl1.local` / `Admin@123`).
- Click **Admin Portal** in the top navigation bar.

---

## 2. Overview & Analytics
The **Overview** tab shows live warehouse training KPIs:
- **Total Enrolled Learners**
- **Certified Operators** (valid certificates issued)
- **At-Risk / Failed Learners** (learners who failed a Final Exam attempt or have an incomplete Mandatory Safety Gate)
- **Average Course Completion %**
- **Module Completion & Average Quiz Score Chart** across Modules 01–10.

---

## 3. Managing Learners & Resetting Exam Attempts
Under the **Learners** tab:
- Review each operator's Employee ID, Site, Modules Completed (`X/10`), Practical Tasks (`X/10`), Safety Gate status (`PASS` / `BLOCKED`), Final Exam best score, and Certificate ID.
- If a learner reaches the maximum Final Exam attempt limit (default `3`), click **Reset Exam Attempts** to authorize a new testing cycle after coaching.
- Click **Export CSV Report** to download `amr-l1-learner-report.csv` for HR / Compliance records.

---

## 4. Configuring Passing Rules & Certificate Details
Under **Course Settings**:
- **Module Quiz Pass Threshold (%)** — default `70%` (adjustable `50–100%`).
- **Final Exam Pass Threshold (%)** — default `80%` (adjustable `50–100%`).
- **Max Final Exam Attempts** — default `3` (adjustable `1–10`).
- **Mandatory Safety Checkpoints** — keep enabled so safety-critical tasks always gate certification.
- **Issuing Organization, Signatory Name, and Signatory Title** — printed directly on generated A4 Landscape PDF certificates.

---

## 5. Custom Question Bank (Add / Delete)
Under **Question Bank**:
- Add site-specific questions to any Module Quiz (`01–10`) or to the **Final Exam** pool.
- Mark safety-critical questions with the safety flag.
- Added questions are immediately served alongside the built-in curriculum bank.

---

## 6. Certificate Registry & Revocation
Under **Certificates**:
- View every issued certificate (`AMR-L1-YYYY-XXXXXX`), learner name, final score, and status (`Valid` or `Revoked`).
- Download any learner's PDF directly.
- Click **Revoke** (with a reason such as *"Annual safety refresher overdue"*) to immediately mark the certificate `REVOKED` on the public QR verification page. You can click **Restore** at any time.

---

## 7. xAPI / LRS Monitoring & Audit Logs
- Use **xAPI / LRS Setup** to switch between **Mode A (Standalone)** and **Mode B (External LMS/LRS)**, test live LRS connectivity, inspect raw JSON statements, and retry any failed deliveries.
- Check the **Audit Logs** tab inside the Admin Portal to review security and compliance events (logins, settings changes, certificate issuance/revocation, and question bank updates).
