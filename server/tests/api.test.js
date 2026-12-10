import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "@jest/globals";
import mongoose from "mongoose";
import request from "supertest";
import app from "../src/app.js";
import { connectDatabase } from "../src/config/db.js";
import Flight from "../src/models/Flight.js";
import Payment from "../src/models/Payment.js";
import Seat from "../src/models/Seat.js";
import { getSeatDefinitions } from "../src/utils/flightInventory.js";

let mongo;
let passengerToken;
let secondPassengerToken;
let adminToken;
let flight;

const future = (days, hour) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
};

async function createAccount(name, email, password = "strong-password-123") {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ name, email, password });
  expect(response.status).toBe(201);
  return response.body.token;
}

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret-that-is-long-enough-for-integration";
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
  passengerToken = await createAccount("Sky Passenger", "passenger@example.test");
  secondPassengerToken = await createAccount("Another Passenger", "other@example.test");
  const admin = await request(app)
    .post("/api/auth/register")
    .send({ name: "Test Admin", email: "admin@example.test", password: "admin-password-123" });
  const adminUser = await mongoose.model("User").findById(admin.body.user.id);
  adminUser.role = "admin";
  await adminUser.save();
  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@example.test", password: "admin-password-123" });
  adminToken = login.body.token;

  const layout = [{ seatClass: "economy", rows: 1, columns: ["A", "B"] }];
  const departureTime = future(7, 12);
  flight = await Flight.create({
    flightNumber: "SB900",
    airline: "SkyBook Air",
    source: { city: "New York", airport: "JFK", airportName: "JFK International" },
    destination: { city: "Los Angeles", airport: "LAX", airportName: "Los Angeles International" },
    departureTime,
    arrivalTime: new Date(departureTime.getTime() + 5 * 60 * 60 * 1000),
    duration: 300,
    travelClasses: ["economy"],
    fares: { economy: 125 },
    seatLayout: layout,
    totalSeats: 2,
    availableSeats: 2,
  });
  await Seat.insertMany(getSeatDefinitions(layout).map((seat) => ({ ...seat, flightId: flight.id })));
});

afterEach(async () => {
  await mongoose.model("Booking").deleteMany({});
  await mongoose.model("Payment").deleteMany({});
  await Seat.updateMany(
    { flightId: flight.id },
    {
      $set: {
        status: "available",
        bookingId: null,
        reservedBy: null,
        reservationToken: null,
        reservedUntil: null,
      },
    }
  );
  await Flight.updateOne({ _id: flight.id }, { $set: { availableSeats: 2 } });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("SkyBook REST API", () => {
  it("registers passengers, hashes passwords, and returns authenticated profile data", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ name: "New Passenger", email: "new@example.test", password: "password-1234" });
    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe("passenger");

    const stored = await mongoose.model("User").findOne({ email: "new@example.test" }).select("+password");
    expect(stored.password).not.toBe("password-1234");
    const profile = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${response.body.token}`);
    expect(profile.status).toBe(200);
    expect(profile.body.user.email).toBe("new@example.test");
  });

  it("protects flight management and admin reporting endpoints", async () => {
    const publicResponse = await request(app).get("/api/flights");
    const passengerResponse = await request(app)
      .post("/api/flights")
      .set("Authorization", `Bearer ${passengerToken}`)
      .send({});
    const adminResponse = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(publicResponse.status).toBe(200);
    expect(passengerResponse.status).toBe(403);
    expect(adminResponse.status).toBe(200);
    expect(adminResponse.body.stats.verifiedRevenue).toBe(0);
  });

  it("prevents seat double booking and restricts booking details to their owner", async () => {
    const reservation = await request(app)
      .post("/api/seats/reserve")
      .set("Authorization", `Bearer ${passengerToken}`)
      .send({ flightId: flight.id, seatNumbers: ["1A"], travelClass: "economy" });
    expect(reservation.status).toBe(201);

    const competingReservation = await request(app)
      .post("/api/seats/reserve")
      .set("Authorization", `Bearer ${secondPassengerToken}`)
      .send({ flightId: flight.id, seatNumbers: ["1A"], travelClass: "economy" });
    expect(competingReservation.status).toBe(409);

    const bookingResponse = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${passengerToken}`)
      .send({
        flightId: flight.id,
        passengers: [{ fullName: "Sky Passenger", age: 30, seatNumber: "1A" }],
        selectedSeats: ["1A"],
        travelClass: "economy",
        reservationToken: reservation.body.reservationToken,
      });
    expect(bookingResponse.status).toBe(201);
    expect(bookingResponse.body.booking.totalFare).toBe(125);
    expect(bookingResponse.body.booking.paymentStatus).toBe("pending");

    const payment = await Payment.findOne({ bookingId: bookingResponse.body.booking._id });
    expect(payment.amount).toBe(125);
    expect(payment.currency).toBe("USD");
    expect(payment.status).toBe("pending");
    expect(payment.transactionReference).toBeNull();

    const dashboard = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(dashboard.body.stats.verifiedRevenue).toBe(0);

    const otherPassengerRead = await request(app)
      .get(`/api/bookings/${bookingResponse.body.booking._id}`)
      .set("Authorization", `Bearer ${secondPassengerToken}`);
    expect(otherPassengerRead.status).toBe(404);
  });

  it("rejects a passenger-seat mismatch without consuming the seat hold", async () => {
    const reservation = await request(app)
      .post("/api/seats/reserve")
      .set("Authorization", `Bearer ${passengerToken}`)
      .send({ flightId: flight.id, seatNumbers: ["1B"], travelClass: "economy" });
    const response = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${passengerToken}`)
      .send({
        flightId: flight.id,
        passengers: [{ fullName: "Sky Passenger", age: 30, seatNumber: "1A" }],
        selectedSeats: ["1B"],
        travelClass: "economy",
        reservationToken: reservation.body.reservationToken,
      });
    expect(response.status).toBe(400);

    const seats = await request(app).get(`/api/flights/${flight.id}/seats`);
    expect(seats.body.seats.find((seat) => seat.seatNumber === "1B").status).toBe("reserved");
  });

  it("cancels an upcoming booking and restores its seat inventory", async () => {
    const reservation = await request(app)
      .post("/api/seats/reserve")
      .set("Authorization", `Bearer ${passengerToken}`)
      .send({ flightId: flight.id, seatNumbers: ["1A"], travelClass: "economy" });
    const bookingResponse = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${passengerToken}`)
      .send({
        flightId: flight.id,
        passengers: [{ fullName: "Sky Passenger", age: 30, seatNumber: "1A" }],
        selectedSeats: ["1A"],
        travelClass: "economy",
        reservationToken: reservation.body.reservationToken,
      });

    const cancelled = await request(app)
      .patch(`/api/bookings/${bookingResponse.body.booking._id}/cancel`)
      .set("Authorization", `Bearer ${passengerToken}`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.booking.bookingStatus).toBe("cancelled");

    const seat = await Seat.findOne({ flightId: flight.id, seatNumber: "1A" });
    const updatedFlight = await Flight.findById(flight.id);
    expect(seat.status).toBe("available");
    expect(updatedFlight.availableSeats).toBe(2);
  });

  it("lets administrators create, update, and deactivate flight schedules", async () => {
    const departureTime = future(10, 10);
    const payload = {
      flightNumber: "SB901",
      airline: "SkyBook Air",
      source: { city: "Boston", airport: "BOS", airportName: "Boston Logan" },
      destination: { city: "Chicago", airport: "ORD", airportName: "O'Hare" },
      departureTime,
      arrivalTime: new Date(departureTime.getTime() + 2 * 60 * 60 * 1000),
      travelClasses: ["economy"],
      fares: { economy: 175 },
      seatLayout: [{ seatClass: "economy", rows: 1, columns: ["A", "B"] }],
    };
    const created = await request(app)
      .post("/api/flights")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(payload);
    expect(created.status).toBe(201);
    expect(created.body.flight.totalSeats).toBe(2);

    const reservation = await request(app)
      .post("/api/seats/reserve")
      .set("Authorization", `Bearer ${passengerToken}`)
      .send({
        flightId: created.body.flight._id,
        seatNumbers: ["1A"],
        travelClass: "economy",
      });
    expect(reservation.status).toBe(201);

    const blockedInventoryChange = await request(app)
      .put(`/api/flights/${created.body.flight._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        travelClasses: ["economy"],
        seatLayout: [{ seatClass: "economy", rows: 2, columns: ["A", "B"] }],
      });
    expect(blockedInventoryChange.status).toBe(409);

    const released = await request(app)
      .delete(`/api/seats/reserve/${reservation.body.reservationToken}`)
      .set("Authorization", `Bearer ${passengerToken}`);
    expect(released.status).toBe(200);

    const inventory = await request(app)
      .put(`/api/flights/${created.body.flight._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        travelClasses: ["economy"],
        seatLayout: [{ seatClass: "economy", rows: 2, columns: ["A", "B"] }],
      });
    expect(inventory.status).toBe(200);
    expect(inventory.body.flight.totalSeats).toBe(4);
    expect(inventory.body.flight.availableSeats).toBe(4);

    const updated = await request(app)
      .put(`/api/flights/${created.body.flight._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ fares: { economy: 199 } });
    expect(updated.status).toBe(200);
    expect(updated.body.flight.fares.economy).toBe(199);

    const deactivated = await request(app)
      .delete(`/api/flights/${created.body.flight._id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deactivated.status).toBe(200);
    expect(deactivated.body.flight.status).toBe("inactive");
  });
});
