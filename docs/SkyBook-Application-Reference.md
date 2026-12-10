# SkyBook Application Reference

SkyBook is a sample MERN airline reservation application used as Code0's test repository. This document supports source verification only; the airline application is not the product under assessment.

## Local development

Requirements: Node.js 20.19 or newer, npm, and Docker Desktop with Docker Compose.

1. Copy `.env.example` to `.env` and use private, unique local values. Never commit or upload `.env`.
2. Start authenticated MongoDB 8 with `docker compose up -d mongodb`.
3. Install dependencies with `npm install`, `npm install --prefix server`, and `npm install --prefix client`.
4. Seed sample flights using `npm run seed:flights`.
5. Start the frontend/API with `npm run dev`.

The Vite client defaults to `http://localhost:5173`; the Express API defaults to `http://localhost:5000/api`.

## Architecture reference

- `client/`: React, React Router, Axios, Tailwind CSS, and Lucide UI.
- `server/src/routes/`: Express REST routes.
- `server/src/controllers/`: endpoint handling and booking/flight logic.
- `server/src/models/`: Mongoose User, Flight, Seat, Booking, and Payment schemas.
- `server/src/utils/flightInventory.js`: seat hold and inventory logic.
- `docker-compose.yml`: MongoDB 8 service with persistent volume and health check.
- `server/tests/api.test.js`: Jest/Supertest API integration tests.

## Explicit product limitations

Flight schedules/fare data are demonstration records, not live airline inventory. There is no payment gateway; successful external payments are not fabricated, and bookings use a pending-payment workflow. Round-trip legs are booked separately and receive separate PNRs.
