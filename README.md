# SkyBook - Smart Airline Reservation System

SkyBook is a MERN airline reservation application and the selected public test repository for a **Code0 (CodeZero) VS Code extension QA assessment**. The product under test is Code0; SkyBook is test data and is not the product being assessed.

Repository: [Saivenkat2005/frigga-cloud-mern-skybook](https://github.com/Saivenkat2005/frigga-cloud-mern-skybook)

## Problem statement and objectives

Passengers need one place to search scheduled demonstration flights, compare fares, select seats, make reservations, and manage bookings. SkyBook demonstrates these flows using a React client, an Express REST API, and MongoDB. The QA objective is to assess whether Code0 can understand and investigate this real, multi-module codebase, and whether its responses are accurate when checked against source.

## Main features

- Passenger registration, sign-in, profile management, and role-protected admin operations.
- Flight search, sorting/filtering, schedules, fares, and admin flight management.
- Seat selection and server-side seat reservation/inventory checks.
- Booking creation, PNRs, booking history/details, and eligible cancellation.
- Admin dashboard and booking/passenger management.
- MongoDB-backed persistence and API integration tests.

Flight data is seeded demonstration data, not live airline inventory. Payments remain pending; there is no external payment gateway or real card processing.

## Technologies

| Layer | Technologies |
|---|---|
| Frontend | React, React Router, Axios, Tailwind CSS, Lucide React, Vite |
| Backend | Node.js, Express.js, REST APIs, JWT, bcrypt, Mongoose |
| Database | MongoDB 8 |
| Infrastructure | Docker Compose, persistent named MongoDB volume |
| Testing | Jest, Supertest |

## System architecture

```mermaid
flowchart LR
    Passenger[Passenger or Admin] -->|Browser| React[React + Vite client]
    React -->|JSON over HTTP, JWT for protected requests| API[Express REST API]
    API --> Auth[Authentication and role middleware]
    API --> Controllers[Flight, seat, booking, admin controllers]
    Controllers --> Models[Mongoose models]
    Models --> Mongo[(MongoDB 8)]
    Compose[Docker Compose] -. runs with persistent volume .-> Mongo
    Tests[Jest + Supertest API tests] --> API
```

## Database design

Mongoose models are stored under `server/src/models/`. References connect users, flights, seats, bookings, and payments; passenger details are embedded in a booking. Schemas use timestamps and indexes where defined.

| Collection/model | Purpose and relationships |
|---|---|
| `User` | Passenger/admin identity, unique email, hashed password, and role. |
| `Flight` | Flight number, airline, route, schedule, class/fare and seat-layout/inventory data. A unique compound index covers flight number and departure time. |
| `Seat` | Seat number/class/status for a `Flight`; optional booking and reservation-owner references. A unique compound index prevents duplicate seat numbers per flight. |
| `Booking` | Unique PNR, references to `User` and `Flight`, embedded passenger details, selected seats, fare, booking/payment status. |
| `Payment` | Payment record associated with a booking. The current workflow is pending/demo only and does not represent a verified external charge. |

For exact schema fields and implementation details, inspect the model files; see the [SkyBook application reference](./docs/SkyBook-Application-Reference.md).

## REST API overview

All routes are mounted under `/api`. Admin routes require authentication and the admin role; passenger booking access is scoped to the signed-in user.

| Method | Endpoint | Purpose / access |
|---|---|---|
| POST | `/auth/register` | Register a passenger |
| POST | `/auth/login` | Sign in |
| GET, PATCH | `/auth/me` | Read/update own profile (authenticated) |
| GET | `/flights/search` | Search demonstration flight records |
| GET | `/flights` | List flights |
| GET | `/flights/:id` | Flight details |
| GET | `/flights/:id/seats` | Flight seat inventory |
| POST, PUT, DELETE | `/flights`, `/flights/:id` | Admin create/update/deactivate flights |
| POST | `/seats/reserve` | Reserve seats (authenticated) |
| DELETE | `/seats/reserve/:id` | Release a reservation (authenticated) |
| POST | `/bookings` | Create a booking |
| GET | `/bookings/my` | List own bookings |
| GET | `/bookings/:id` | Read an authorized booking |
| PATCH | `/bookings/:id/cancel` | Cancel an eligible booking |
| GET | `/admin/dashboard` | Admin dashboard statistics |
| GET | `/admin/bookings` | Admin booking list |
| GET | `/admin/passengers` | Admin passenger list |

Route definitions are in `server/src/routes/`; API behavior is implemented in `server/src/controllers/`.

## Docker MongoDB setup

MongoDB 8 is configured in `docker-compose.yml` with authentication, a health check, restart policy, and a persistent `mongodb_data` volume. Use Docker Desktop with Compose; no local MongoDB installation or Atlas account is required.

1. Copy `.env.example` to `.env` and set unique local credentials. Never commit or share `.env`.
2. Start the database: `docker compose up -d mongodb`
3. Check service status: `docker compose ps`
4. Stop the service without deleting persisted data: `docker compose stop mongodb`
5. Start it again: `docker compose start mongodb`

The application connects to the local Docker-published MongoDB port using environment variables. Do not place real credentials in documentation or screenshots.

## Installation and execution

Requirements: Node.js 20.19 or newer, npm, and Docker Desktop with Docker Compose.

```powershell
Copy-Item .env.example .env
# Edit .env and use private, unique local values before starting services.
docker compose up -d mongodb
npm install
npm install --prefix server
npm install --prefix client
npm run seed:flights
npm run dev
```

The Vite client defaults to `http://localhost:5173`; the Express API defaults to `http://localhost:5000/api`. Keep `.env` local and untracked.

## Screenshots and demo video

No screenshots or demo video are currently included. See the [evidence index](./docs/Evidence-Index.md) for what was and was not captured. Do not infer a visual artifact from a test result.

## Testing and validation

The SkyBook application and Code0 assessment are separate test subjects:

- The SkyBook API integration suite previously completed with **6 passing tests**, and the frontend production build succeeded. These checks validate the sample application only.
- For Code0, the extension was observed in the installed-extension list and its CodeZero view opened. The workspace was reported as not indexed. No repository-aware AI prompts were executed, so no Code0 response accuracy or product-quality conclusion is claimed.
- The detailed assessment currently records **30 designed cases: 4 passed setup checks, 0 blocked, 0 failed, and 26 not run**. The clean public clone is indexed with 65 files, but no repository Q&A prompt has been submitted. See the [execution report](./docs/Test-Execution-Report.md), [coverage matrix](./docs/Scenario-Coverage-Matrix.md), and [30-case suite](./docs/Code0-QA-Test-Cases.md).

## Known limitations and future improvements

- No live airline inventory or airline-provider integration.
- No payment gateway; no external charge, refund, or settlement is represented.
- Round trips are handled as separate one-way legs with separate bookings/PNRs.
- Code0 has indexed a separate clean public-repository checkout; the original local workspace must not be uploaded as-is. Repository-aware QA remains unexecuted because no Code0 Q&A prompts have been submitted.
- Future improvements may include completing authorized Code0 execution, capturing consent-safe evidence, and adding a real payment provider only with a documented integration and sandbox.

## Code0 AI-assisted development activities

No genuine Code0 development prompts or responses were captured during this assessment. This README therefore does not claim Code0 authored or assisted with any SkyBook feature. The [usage reflection](./docs/Code0-Usage-Reflection.md) records the current evidence and can be updated after actual Code0 tasks are performed.

## Independent review and understanding

The environment, Code0 view activation, clean-clone index, and SkyBook source were independently observed. SkyBook source files, API route definitions, model relationships, Docker setup, and its application-level test/build results were reviewed separately from Code0. Repository-aware Code0 answers remain unverified because no prompt was submitted. See the [environment report](./docs/Environment-Setup.md), [test plan](./docs/Test-Plan.md), and [final assessment](./docs/Final-Assessment-Summary.md).

## Code0 QA assessment deliverables

| Deliverable | Location |
|---|---|
| Environment and setup report | [docs/Environment-Setup.md](./docs/Environment-Setup.md) |
| Test plan | [docs/Test-Plan.md](./docs/Test-Plan.md) |
| Earlier 30-case workbook draft (not the current status source) | [test-cases/Code0-Test-Cases.xlsx](./test-cases/Code0-Test-Cases.xlsx) |
| Generator for the earlier workbook draft | [test-cases/Generate-Test-Workbook.ps1](./test-cases/Generate-Test-Workbook.ps1) |
| Current 30-case test suite and actual statuses | [docs/Code0-QA-Test-Cases.md](./docs/Code0-QA-Test-Cases.md) |
| Scenario coverage | [docs/Scenario-Coverage-Matrix.md](./docs/Scenario-Coverage-Matrix.md) |
| Execution report | [docs/Test-Execution-Report.md](./docs/Test-Execution-Report.md) |
| Bug reports and triage | [docs/Code0-Bug-Reports.md](./docs/Code0-Bug-Reports.md) |
| Current test summary | [docs/Code0-Test-Summary.md](./docs/Code0-Test-Summary.md) |
| Evidence index | [docs/Evidence-Index.md](./docs/Evidence-Index.md) |
| Code0 usage reflection | [docs/Code0-Usage-Reflection.md](./docs/Code0-Usage-Reflection.md) |
| Final assessment summary | [docs/Final-Assessment-Summary.md](./docs/Final-Assessment-Summary.md) |
| SkyBook technical reference | [docs/SkyBook-Application-Reference.md](./docs/SkyBook-Application-Reference.md) |

## Evidence and privacy

Evidence references distinguish captured observations from planned tests. No screenshot or recording is claimed unless a saved artifact is listed. Never upload `.env`, credentials, private tokens, personal information, or other secrets to GitHub or a Code0 cloud index. `.env.example` contains placeholders, not active secrets.
