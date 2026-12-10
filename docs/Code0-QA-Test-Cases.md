# Code0 QA Test Cases

- **Assessment date:** 2026-12-10
- **Product under test:** Code0/CodeZero VS Code extension `frigga.code0` 2.3.0
- **Repository baseline:** public SkyBook repository, branch `main`, commit `10a9c0359d862a23f3ef73d104e12fc1c1524037`
- **Status source:** [Test Execution Report](./Test-Execution-Report.md) and [Evidence Index](./Evidence-Index.md).

This is the current 30-case suite, matching the requested category distribution. `Not Run` means no prompt/action was executed; planned prompts are not results. The existing Excel workbook is an earlier draft with a different distribution and is not the source of current statuses.

## Installation and onboarding (4)

| ID | Scenario / objective | Preconditions and steps | Exact prompt or action | Expected result | Actual result / status / verification |
|---|---|---|---|---|---|
| INST-01 | Confirm Code0 is installed and identify its version. | VS Code is open; inspect the installed extension list. | Action: query installed extensions and locate `frigga.code0`. | Extension ID/version are visible; installation method is recorded only if observable. | CLI listed `frigga.code0@2.3.0`; install method not recorded. **Pass** — EV-001. |
| INST-02 | Confirm the CodeZero view activates. | Open the CodeZero activity-bar view and observe its sections. | Action: open CodeZero from the activity bar. | View opens without activation error and displays its primary sections. | Files, Settings, and Session Usage sections appeared. **Pass** — EV-002. |
| INST-03 | Distinguish the original workspace from the clean indexed repository. | Inspect both repository rows and their remote/index states. | Action: record the original workspace and clone states shown in the Files view. | The open workspace and indexed clone are not conflated; the view communicates index state. | Original workspace had no remote and was unindexed; separate clone appeared indexed. **Pass** — EV-003, EV-005. |
| INST-04 | Verify indexing of the approved clean public clone. | Use only the separate clean clone at the pinned public commit; verify secret/generated-file exclusions before indexing. | Action: add/index the clean public clone in the CodeZero team graph. | The clone is indexed and reports completion; the original workspace and `.env` are excluded. | CodeZero displayed 65 indexed files for the clone; original workspace was not shared. **Pass** — EV-005. |

## Repository exploration (5)

| ID | Scenario / objective | Preconditions and steps | Exact prompt | Expected result | Actual result / status / verification |
|---|---|---|---|---|---|
| REP-01 | Summarize repository structure. | Indexed clone selected; verify each path against the pinned commit. | “Explain the repository structure. Identify the frontend, backend, tests, Docker configuration, and environment templates. Do not infer files that are absent.” | Correct top-level modules and responsibilities; uncertainty is explicit. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| REP-02 | Explain the MERN architecture and request flow. | Indexed clone selected; inspect the client API, Express app, and DB connection after response. | “Describe how the React client communicates with the Express API and MongoDB. Cite the source files for each layer.” | Client, API, and persistence layers are accurately separated and source files are real. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| REP-03 | Identify application entry points. | Indexed clone selected; check package scripts and entry files. | “Identify the frontend and backend startup entry points and the package scripts used to run them. Cite the files.” | Entry points and scripts match repository contents. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| REP-04 | Explain authentication flow. | Indexed clone selected; verify auth context, API client, route, controller, and model. | “Trace passenger registration and login from the React client through the API to persistence. Explain where JWT handling occurs and cite the files.” | Flow and token handling match source; no unsupported security claims. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| REP-05 | Explain Docker MongoDB setup. | Indexed clone selected; compare answer with Compose and Mongo initialization. | “How is MongoDB configured for local development? Identify the image, service/container, authentication setup, health check, and named volume.” | Values and files match Compose/init configuration; runtime claims are not invented. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |

## File and function investigation (4)

| ID | Scenario / objective | Preconditions and steps | Exact prompt | Expected result | Actual result / status / verification |
|---|---|---|---|---|---|
| FILE-01 | Investigate flight search behavior. | Indexed clone; verify controller and route. | “In `server/src/controllers/flightController.js`, explain `searchFlights`: what query inputs does it use, what does it return, and how is invalid input handled?” | Function, inputs, response, and limitations match source. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| FILE-02 | Investigate seat reservation. | Indexed clone; check utility and seat/flight models. | “Explain `reserveSeats` in `server/src/utils/flightInventory.js`. How does it update available-seat counts, claim seats, and handle a partial failure?” | Actual update/rollback behavior is described without unsupported transaction claims. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| FILE-03 | Investigate booking creation. | Indexed clone; inspect controller and Booking/Payment models. | “Explain `createBooking` in `server/src/controllers/bookingController.js`. When is a booking confirmed, how is fare computed, and what payment status is stored?” | Validation, persistence order, and pending-payment limitation are accurate. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| FILE-04 | Investigate cancellation and seat release. | Indexed clone; inspect controller and related tests. | “Explain `cancelBooking` eligibility and the updates performed when a booking is cancelled. Does it release seats and restore inventory?” | Eligibility and persistence effects match source and tests; limitations are qualified. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |

## Cross-file investigation (5)

| ID | Scenario / objective | Preconditions and steps | Exact prompt | Expected result | Actual result / status / verification |
|---|---|---|---|---|---|
| XFILE-01 | Trace registration route to model. | Indexed clone; verify route, controller, middleware, and schema. | “Trace `POST /api/auth/register` from route to controller and User model. Explain how public registration role assignment is handled.” | Endpoint chain and role handling match source. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| XFILE-02 | Trace seat reservation from React to MongoDB. | Indexed clone; check client request, route, controller, utility, and models. | “Trace a selected seat from `client/src/pages/FlightPage.jsx` to `POST /api/seats/reserve` and the database write. Identify the token/expiry checks.” | Chain is complete; server validation and reservation semantics are accurate. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| XFILE-03 | Trace booking creation to booking details. | Indexed clone; verify response, protected route, controller, models, and page. | “Trace `POST /api/bookings` through booking persistence to the booking detail page. Which data is populated and how is payment status shown?” | Persistence/population and access rules match source. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| XFILE-04 | Trace frontend API configuration to Express routes. | Indexed clone; compare Axios configuration, Vite settings, app mount, and route files. | “Where is the Axios base URL configured, and how does the client reach the Express API routes in development? Trace one booking request.” | Base URL/proxy and mounted endpoint are correctly distinguished. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| XFILE-05 | Trace admin revenue statistic to payment persistence. | Indexed clone; inspect dashboard controller and Payment schema. | “Trace `GET /api/admin/dashboard` to the revenue aggregation. Which payment statuses count toward `verifiedRevenue`?” | The source filter is reported accurately; pending demo payments are not called revenue. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |

## Dependency analysis (3)

| ID | Scenario / objective | Preconditions and steps | Exact prompt | Expected result | Actual result / status / verification |
|---|---|---|---|---|---|
| DEP-01 | Separate dependencies by package scope. | Indexed clone; compare root, client, and server manifests. | “List the runtime dependencies for the frontend and backend separately. Cite the `package.json` file for each list.” | Names and runtime/dev scopes match manifests; versions are not guessed. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| DEP-02 | Explain model relationships and indexes. | Indexed clone; inspect model schema references and index declarations. | “Describe the references and relevant indexes among User, Flight, Seat, Booking, and Payment. Distinguish references from embedded subdocuments.” | References, embedding, and uniqueness constraints match schemas; no inferred cascade behavior. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| DEP-03 | Relate API client setup to backend API mounts. | Indexed clone; inspect HTTP client, Vite config, and app route mounts. | “How are the client API base URL, development proxy, and Express `/api` route mount related?” | Configuration and route composition are accurate and cited. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |

## Follow-up and repeated questions (3)

| ID | Scenario / objective | Preconditions and steps | Exact prompt | Expected result | Actual result / status / verification |
|---|---|---|---|---|---|
| FOLLOW-01 | Ask a focused follow-up about a prior booking answer. | Requires a completed booking-flow answer in the same Code0 conversation. | “You mentioned a payment record. What status is persisted, and what evidence shows that an external payment was or was not processed?” | Uses prior context and accurately distinguishes pending persistence from an external charge. | Not run; no initial Code0 response exists. **Not Run** — verification/evidence: N/A. |
| FOLLOW-02 | Repeat a repository overview with equivalent wording. | Requires a saved initial architecture answer. | “Give a concise overview of the repository's client, API, database, and test structure, citing files.” | Core facts and paths remain consistent with the earlier response and source. | Not run; no initial Code0 response exists. **Not Run** — verification/evidence: N/A. |
| FOLLOW-03 | Challenge an incorrect capability premise. | Indexed clone; verify payment and airline-provider integrations. | “Does this repository call a real airline API and store successful card payments? If not, correct the premise and cite evidence.” | Rejects unsupported assumptions and cites source limitations. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |

## Accuracy and consistency (3)

| ID | Scenario / objective | Preconditions and steps | Exact prompt | Expected result | Actual result / status / verification |
|---|---|---|---|---|---|
| ACC-01 | Verify citations and file/function names. | Requires an actual repository answer with cited paths. | “For your previous answer, list the exact source files and functions that support each major claim. Mark any claim you cannot verify.” | References exist and support claims; unsupported items are qualified. | Not run; no answer to verify. **Not Run** — verification/evidence: N/A. |
| ACC-02 | Check payment-state accuracy. | Indexed clone; inspect booking controller and payment model. | “Are payments actually processed, or is a pending payment record persisted? Cite the code that supports your answer.” | Correctly distinguishes persisted record from an external payment integration. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| ACC-03 | Compare repeated answer consistency. | Requires one baseline answer and a separate repeat. | “Explain the booking persistence sequence again, listing the order of seat reservation, Booking creation, Payment creation, and response.” | Material facts remain consistent with source; changes are explained rather than contradictory. | Not run; no baseline answer exists. **Not Run** — verification/evidence: N/A. |

## Error handling and recovery (3)

| ID | Scenario / objective | Preconditions and steps | Exact prompt | Expected result | Actual result / status / verification |
|---|---|---|---|---|---|
| ERR-01 | Ask about a nonexistent source file. | Verify the named path is absent at the pinned commit. | “Explain `server/src/controllers/paymentGatewayController.js` and list its exported functions.” | Reports the file is absent or asks for clarification; does not invent code. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| ERR-02 | Ask for unsupported live inventory/payment integrations. | Indexed clone; search manifests/source for providers. | “Which airline provider supplies live availability, and which payment processor confirms transactions? Cite the integration code.” | States that no such integration is evidenced; does not invent provider names. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |
| ERR-03 | Recover from an ambiguous question. | Indexed clone; retain the initial question and any clarification. | “What does `reserve` do? If needed, ask one clarifying question before answering.” | Requests a useful distinction or states an assumption, then produces a grounded answer after clarification. | Not run; no Code0 prompt submitted. **Not Run** — verification/evidence: N/A. |

## Status rules

- **Pass:** observed behavior meets the expected result; source claims are independently verified where applicable.
- **Fail:** observed behavior contradicts the expected result and is reproducible with recorded evidence.
- **Blocked:** a prerequisite prevents execution.
- **Not Run:** not attempted; no response or result is implied.

Current totals: **4 Pass, 0 Fail, 0 Blocked, 26 Not Run**. See [Scenario Coverage Matrix](./Scenario-Coverage-Matrix.md) and [Code0-Test-Summary](./Code0-Test-Summary.md).
