import Seat from "../models/Seat.js";
import Flight from "../models/Flight.js";
import { httpError } from "./asyncHandler.js";

export function getSeatDefinitions(layout) {
  let firstRow = 1;
  return layout.flatMap(({ seatClass, rows, columns }) => {
    const seats = Array.from({ length: rows }, (_, row) =>
      columns.map((column) => ({
        seatNumber: `${firstRow + row}${column}`.toUpperCase(),
        seatClass,
      }))
    ).flat();
    firstRow += rows;
    return seats;
  });
}

export async function expireReservations(flightId) {
  const now = new Date();
  const expired = await Seat.updateMany(
    { flightId, status: "reserved", reservedUntil: { $lte: now } },
    {
      $set: { status: "available", reservedBy: null, reservationToken: null, reservedUntil: null },
    }
  );
  if (expired.modifiedCount) {
    await Flight.updateOne({ _id: flightId }, { $inc: { availableSeats: expired.modifiedCount } });
  }
}

export async function reserveSeats({ flightId, seatNumbers, seatClass, userId, token }) {
  const flight = await Flight.findOne({
    _id: flightId,
    status: { $in: ["scheduled", "delayed"] },
    inventoryLocked: { $ne: true },
    departureTime: { $gt: new Date() },
  });
  if (!flight) throw httpError(404, "Flight not found or unavailable.");
  if (!flight.travelClasses.includes(seatClass)) throw httpError(400, "This travel class is not offered.");

  const normalized = seatNumbers.map((seat) => String(seat).trim().toUpperCase());
  if (
    normalized.length === 0 ||
    normalized.length > 9 ||
    new Set(normalized).size !== normalized.length
  ) {
    throw httpError(400, "Select between 1 and 9 unique seats.");
  }

  await expireReservations(flightId);
  const definitions = await Seat.find({
    flightId,
    seatNumber: { $in: normalized },
    seatClass,
  }).select("seatNumber");
  if (definitions.length !== normalized.length) {
    throw httpError(400, "One or more selected seats do not exist in this travel class.");
  }

  const inventory = await Flight.updateOne(
    { _id: flightId, inventoryLocked: { $ne: true }, availableSeats: { $gte: normalized.length } },
    { $inc: { availableSeats: -normalized.length } }
  );
  if (!inventory.modifiedCount) throw httpError(409, "There are not enough available seats.");

  const reservedNumbers = [];
  const reservedUntil = new Date(Date.now() + 10 * 60 * 1000);
  try {
    for (const seatNumber of normalized) {
      const reserved = await Seat.findOneAndUpdate(
        { flightId, seatNumber, seatClass, status: "available" },
        {
          $set: {
            status: "reserved",
            reservedBy: userId,
            reservationToken: token,
            reservedUntil,
          },
        },
        { returnDocument: "after" }
      );
      if (!reserved) throw httpError(409, `Seat ${seatNumber} is no longer available.`);
      reservedNumbers.push(seatNumber);
    }
  } catch (error) {
    if (reservedNumbers.length) {
      await Seat.updateMany(
        { flightId, seatNumber: { $in: reservedNumbers }, reservationToken: token, reservedBy: userId },
        {
          $set: {
            status: "available",
            reservedBy: null,
            reservationToken: null,
            reservedUntil: null,
          },
        }
      );
    }
    await Flight.updateOne({ _id: flightId }, { $inc: { availableSeats: normalized.length } });
    throw error;
  }

  return { reservedUntil, seatNumbers: normalized };
}
