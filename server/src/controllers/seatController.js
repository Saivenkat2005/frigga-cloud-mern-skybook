import { randomUUID } from "node:crypto";
import Flight from "../models/Flight.js";
import Seat from "../models/Seat.js";
import { asyncHandler, httpError } from "../utils/asyncHandler.js";
import { expireReservations, reserveSeats } from "../utils/flightInventory.js";

export const getSeats = asyncHandler(async (req, res) => {
  const flight = await Flight.findById(req.params.id).select("_id status");
  if (!flight || flight.status === "inactive") throw httpError(404, "Flight not found.");
  await expireReservations(flight.id);
  const filter = { flightId: flight.id };
  if (req.query.travelClass) filter.seatClass = req.query.travelClass;
  const seats = await Seat.find(filter).select(
    "seatNumber seatClass status reservedUntil"
  ).sort({ seatClass: 1, seatNumber: 1 });
  res.json({ seats });
});

export const reserve = asyncHandler(async (req, res) => {
  const { flightId, seatNumbers, travelClass } = req.body;
  if (!Array.isArray(seatNumbers) || typeof travelClass !== "string") {
    throw httpError(400, "Provide a flight, travel class, and selected seats.");
  }
  const reservationToken = randomUUID();
  const reservation = await reserveSeats({
    flightId,
    seatNumbers,
    seatClass: travelClass,
    userId: req.user.id,
    token: reservationToken,
  });
  res.status(201).json({ reservationToken, ...reservation });
});

export const releaseReservation = asyncHandler(async (req, res) => {
  const seats = await Seat.find({
    reservationToken: req.params.id,
    reservedBy: req.user.id,
    status: "reserved",
  }).select("flightId");
  if (!seats.length) throw httpError(404, "Active reservation not found.");

  const flightId = seats[0].flightId;
  const released = await Seat.updateMany(
    { reservationToken: req.params.id, reservedBy: req.user.id, status: "reserved" },
    {
      $set: {
        status: "available",
        reservedBy: null,
        reservationToken: null,
        reservedUntil: null,
      },
    }
  );
  await Flight.updateOne({ _id: flightId }, { $inc: { availableSeats: released.modifiedCount } });
  res.json({ released: released.modifiedCount });
});
