import { randomBytes } from "node:crypto";
import Booking from "../models/Booking.js";
import Flight from "../models/Flight.js";
import Payment from "../models/Payment.js";
import Seat from "../models/Seat.js";
import { asyncHandler, httpError } from "../utils/asyncHandler.js";

function makePnr() {
  return randomBytes(4).toString("hex").toUpperCase();
}

export const createBooking = asyncHandler(async (req, res) => {
  const { flightId, passengers, selectedSeats, travelClass, reservationToken } = req.body;
  if (
    typeof reservationToken !== "string" ||
    !Array.isArray(passengers) ||
    !Array.isArray(selectedSeats) ||
    passengers.length === 0 ||
    passengers.length > 9 ||
    passengers.length !== selectedSeats.length
  ) {
    throw httpError(400, "Assign exactly one selected seat to each passenger.");
  }

  const seatNumbers = selectedSeats.map((seat) => String(seat).trim().toUpperCase());
  const passengerSeats = passengers.map((passenger) =>
    String(passenger.seatNumber || "").trim().toUpperCase()
  );
  if (
    new Set(seatNumbers).size !== seatNumbers.length ||
    passengerSeats.some((seat) => !seatNumbers.includes(seat)) ||
    new Set(passengerSeats).size !== passengerSeats.length
  ) {
    throw httpError(400, "Each passenger must be assigned one unique selected seat.");
  }

  for (const passenger of passengers) {
    if (
      typeof passenger.fullName !== "string" ||
      passenger.fullName.trim().length < 2 ||
      !Number.isInteger(Number(passenger.age)) ||
      Number(passenger.age) < 1 ||
      Number(passenger.age) > 120
    ) {
      throw httpError(400, "Each passenger needs a valid name and age.");
    }
  }

  const flight = await Flight.findOne({
    _id: flightId,
    status: { $in: ["scheduled", "delayed"] },
    inventoryLocked: { $ne: true },
    departureTime: { $gt: new Date() },
  });
  if (!flight) throw httpError(404, "Flight not found or unavailable.");
  if (!flight.travelClasses.includes(travelClass)) {
    throw httpError(400, "This travel class is not offered for the selected flight.");
  }
  const farePerPassenger = flight.fares?.[travelClass];
  if (!Number.isFinite(farePerPassenger) || farePerPassenger < 0) {
    throw httpError(400, "A valid fare is not configured for this travel class.");
  }

  const claim = await Seat.updateMany(
    {
      flightId: flight.id,
      seatNumber: { $in: seatNumbers },
      seatClass: travelClass,
      status: "reserved",
      reservedBy: req.user.id,
      reservationToken,
      reservedUntil: { $gt: new Date() },
    },
    { $set: { status: "booked" } }
  );
  if (claim.modifiedCount !== seatNumbers.length) {
    await Seat.updateMany(
      {
        flightId: flight.id,
        seatNumber: { $in: seatNumbers },
        reservationToken,
        reservedBy: req.user.id,
        bookingId: null,
        status: "booked",
      },
      { $set: { status: "reserved" } }
    );
    throw httpError(409, "Your seat reservation expired or is no longer available. Select seats again.");
  }

  let booking;
  try {
    booking = await Booking.create({
      pnr: makePnr(),
      userId: req.user.id,
      flightId: flight.id,
      passengers: passengers.map((passenger) => ({
        fullName: passenger.fullName.trim(),
        age: Number(passenger.age),
        seatNumber: String(passenger.seatNumber).trim().toUpperCase(),
      })),
      selectedSeats: seatNumbers,
      travelClass,
      totalFare: farePerPassenger * passengers.length,
      bookingStatus: "confirmed",
      paymentStatus: "pending",
    });

    await Payment.create({
      bookingId: booking.id,
      amount: booking.totalFare,
      currency: "USD",
      status: "pending",
    });
    await Seat.updateMany(
      { flightId: flight.id, seatNumber: { $in: seatNumbers }, reservationToken },
      { $set: { bookingId: booking.id, reservedBy: null, reservationToken: null, reservedUntil: null } }
    );
  } catch (error) {
    if (booking) {
      await Payment.deleteOne({ bookingId: booking.id });
      await Booking.deleteOne({ _id: booking.id });
    }
    await Seat.updateMany(
      {
        flightId: flight.id,
        seatNumber: { $in: seatNumbers },
        reservationToken,
        status: "booked",
      },
      { $set: { status: "reserved" } }
    );
    throw error;
  }

  res.status(201).json({ booking, paymentMessage: "Payment is pending; no payment was collected." });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ userId: req.user.id })
    .populate("flightId")
    .sort({ createdAt: -1 });
  res.json({ bookings });
});

export const getBooking = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.userId = req.user.id;
  const booking = await Booking.findOne(filter).populate("flightId").populate("userId", "name email");
  if (!booking) throw httpError(404, "Booking not found.");
  res.json({ booking });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id, userId: req.user.id, bookingStatus: "confirmed" };
  const booking = await Booking.findOne(filter).populate("flightId");
  if (!booking) throw httpError(404, "Eligible booking not found.");
  if (booking.flightId.departureTime <= new Date()) {
    throw httpError(400, "A booking cannot be cancelled after departure.");
  }

  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking.id, userId: req.user.id, bookingStatus: "confirmed" },
    { $set: { bookingStatus: "cancelled" } },
    { returnDocument: "after" }
  );
  if (!cancelled) throw httpError(409, "This booking has already changed.");

  const released = await Seat.updateMany(
    { bookingId: booking.id, status: "booked" },
    { $set: { status: "available", bookingId: null } }
  );
  if (released.modifiedCount) {
    await Flight.updateOne(
      { _id: booking.flightId.id },
      { $inc: { availableSeats: released.modifiedCount } }
    );
  }
  res.json({ booking: cancelled });
});
