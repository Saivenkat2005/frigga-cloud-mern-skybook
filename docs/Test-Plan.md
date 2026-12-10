# Code0 QA Test Plan

## 1. Purpose and scope

Evaluate the Code0/CodeZero VS Code extension using the public SkyBook repository as test data. Assess installation and onboarding, repository understanding, source investigation, cross-file and dependency reasoning, follow-up consistency, error handling, usability, and reliability. SkyBook correctness is used only as a source of ground truth; this is not a separate airline-application QA assessment.

## 2. Target and baseline

- Extension: `frigga.code0`, installed version `2.3.0`.
- IDE: Visual Studio Code `1.148.0`, Windows 11 Home Single Language, build `26200`.
- Public repository: `Saivenkat2005/frigga-cloud-mern-skybook`, branch `main`, commit `78aa76e0db78ccc8f073788d283dc585f2ef022e` observed 2026-12-10.
- Important baseline caveat: the open local folder is not linked to that GitHub commit and currently is not indexed by CodeZero. Do not assert that a CodeZero answer was grounded in the public commit until the clean public source is indexed and the commit identity is confirmed.

## 3. Test approach

1. Establish environment, extension version, active view, repository identity, and privacy boundary.
2. Obtain explicit authorization before adding a repository to the CodeZero team graph. Use a clean copy of the public repository; never include `.env`, credentials, tokens, personal information, or local runtime files.
3. Execute test cases from [Code0-Test-Cases.xlsx](../test-cases/Code0-Test-Cases.xlsx) and retain exact prompts and unaltered responses.
4. Verify claims against source files at the recorded commit. Check names, routes, imports, models, and implementation details independently.
5. Repeat selected equivalent and follow-up prompts to evaluate consistency and correction handling.
6. Record failures with exact reproduction steps and evidence. Classify observations before reporting; do not infer a defect from an expected setup gate.
7. Retest only confirmed defects after an identified change. Never imply a fix without a retest.

## 4. Test data and source-grounding anchors

Use the following source anchors when evaluating responses. Line numbers refer to the current local source observed during preparation; re-verify against the exact indexed GitHub commit before using them as evidence.

| Area | Source anchors |
|---|---|
| Authentication routes/controllers | `server/src/routes/authRoutes.js:15-18`; `server/src/controllers/authController.js:22,44`; `server/src/models/User.js:30` |
| Flight search/admin routes | `server/src/routes/flightRoutes.js:15-21`; `server/src/controllers/flightController.js:147,174` |
| Seat reservation | `server/src/routes/seatRoutes.js:7-8`; `server/src/controllers/seatController.js:19,35`; `server/src/utils/flightInventory.js:19,32`; `server/src/models/Seat.js:33` |
| Booking creation/cancellation | `server/src/routes/bookingRoutes.js:13-16`; `server/src/controllers/bookingController.js:12,154`; `server/src/models/Booking.js:42` |
| Payment persistence | `server/src/controllers/bookingController.js:106,109`; `server/src/models/Payment.js:24`; `server/src/controllers/adminController.js:15-28` |
| Frontend API and auth | `client/src/api/http.js`; `client/src/context/AuthContext.jsx`; `client/src/pages/AuthPage.jsx`; `client/src/pages/FlightPage.jsx` |
| Dependency manifests | `package.json`; `server/package.json`; `client/package.json` |
| Docker/Mongo setup | `docker-compose.yml`; `server/mongo-init.js` |

## 5. Planned coverage

| Category | Planned cases |
|---|---:|
| Installation and configuration | 4 |
| Onboarding and authentication | 3 |
| Repository understanding | 4 |
| File and function investigation | 4 |
| Cross-file investigation | 4 |
| Dependency and relationship investigation | 3 |
| Follow-up and response consistency | 3 |
| Error handling and recovery | 3 |
| Usability and reliability | 2 |
| **Total** | **30** |

## 6. Evaluation and reporting rules

The supplied assessment weights are retained: workflow coverage 15%, bug identification/significance 25%, test-case quality/coverage 20%, reproduction/evidence 15%, analytical skills 15%, and documentation 10%. They are evaluation criteria, not a numeric product score. Do not award a Code0 quality score until sufficient product workflows have executed.

Allowed case statuses are `Pass`, `Fail`, `Blocked`, and `Not Executed`. A pass requires an observed result plus independent verification where applicable. A block means a prerequisite prevents execution; not-executed means the test has not been attempted. A missing CodeZero index is a setup gate, not itself a confirmed defect.

## 7. Entry and exit criteria

**Entry:** extension available in the target VS Code profile; public repository identity recorded; clean test data prepared; no secrets included; explicit authorization obtained for any cloud indexing action.

**Exit:** all 30 cases have a final status or documented block; actual response evidence and source citations are retained for executed response cases; defect triage and retest outcomes are accurate; coverage counts reconcile with the workbook.

## 8. Out of scope

Airline business-function correctness, live airline inventory, real payment processing, and SkyBook application security are not Code0 product tests. No credentials or payment details are to be entered for this assessment.
