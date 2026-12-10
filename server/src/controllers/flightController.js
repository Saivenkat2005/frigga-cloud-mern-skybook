import Booking from "../models/Booking.js";
import Flight from "../models/Flight.js";
import Seat from "../models/Seat.js";
import { asyncHandler, httpError } from "../utils/asyncHandler.js";
import { expireReservations, getSeatDefinitions } from "../utils/flightInventory.js";

const flightFields = [
  "flightNumber",
  "airline",
  "source",
  "destination",
  "departureTime",
  "arrivalTime",
  "travelClasses",
  "fares",
  "seatLayout",
  "status",
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function makeFlightUpdate(body) {
  const values = {};
  for (const field of flightFields) {
    if (Object.hasOwn(body, field)) values[field] = body[field];
  }
  if (values.departureTime && values.arrivalTime) {
    const duration = Math.round(
      (new Date(values.arrivalTime) - new Date(values.departureTime)) / 60000
    );
    if (duration < 1) throw httpError(400, "Arrival must be after departure.");
    values.duration = duration;
  }
  return values;
}

function validateLayoutAndFares(travelClasses, fares, layout) {
  if (
    !Array.isArray(travelClasses) ||
    !Array.isArray(layout) ||
    layout.length === 0 ||
    new Set(travelClasses).size !== travelClasses.length
  ) {
    throw httpError(400, "Provide unique travel classes and a seat layout.");
  }
  const layoutClasses = layout.map((item) => item?.seatClass);
  if (
    layoutClasses.some((seatClass) => !travelClasses.includes(seatClass)) ||
    travelClasses.some((seatClass) => !layoutClasses.includes(seatClass))
  ) {
    throw httpError(400, "Each travel class must have a matching seat layout.");
  }
  if (travelClasses.some((seatClass) => !Number.isFinite(Number(fares?.[seatClass])) || Number(fares[seatClass]) < 0)) {
    throw httpError(400, "Provide a non-negative fare for each travel class.");
  }
}

function validateFlightDates(flight) {
  if (
    !Number.isFinite(new Date(flight.departureTime).getTime()) ||
    !Number.isFinite(new Date(flight.arrivalTime).getTime()) ||
    new Date(flight.arrivalTime) <= new Date(flight.departureTime)
  ) {
    throw httpError(400, "Provide valid flight dates with arrival after departure.");
  }
}

async function replaceInventory(flight, layout) {
  const activeBooking = await Booking.exists({
    flightId: flight.id,
    bookingStatus: "confirmed",
  });
  const activeReservation = await Seat.exists({
    flightId: flight.id,
    status: { $in: ["reserved", "booked"] },
  });
  if (flight.availableSeats !== flight.totalSeats) {
    throw httpError(409, "Seat inventory cannot change while bookings or reservations exist.");
  }
  if (activeBooking || activeReservation) {
    throw httpError(409, "Seat inventory cannot change while bookings or reservations exist.");
  }

  const definitions = getSeatDefinitions(layout);
  if (!definitions.length || definitions.length > 2000) {
    throw httpError(400, "Seat layout must contain between 1 and 2,000 seats.");
  }
  if (new Set(definitions.map((seat) => seat.seatNumber)).size !== definitions.length) {
    throw httpError(400, "Seat numbers must be unique across the flight.");
  }

  await Seat.deleteMany({ flightId: flight.id });
  await Seat.insertMany(definitions.map((seat) => ({ ...seat, flightId: flight.id })));
  flight.seatLayout = layout;
  flight.totalSeats = definitions.length;
  flight.availableSeats = definitions.length;
}

export const listFlights = asyncHandler(async (req, res) => {
  const filter = {};
  if (!req.query.includeInactive || req.user?.role !== "admin") {
    filter.status = { $in: ["scheduled", "delayed"] };
  }
  const flights = await Flight.find(filter).sort({ departureTime: 1 }).limit(200);
  res.json({ flights });
});

function dateRange(date) {
  const start = new Date(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(start.getTime())) throw httpError(400, "Provide a valid departure date.");
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { $gte: start, $lt: end };
}

function buildSearchFilter(source, destination, date, travelClass, passengers) {
  const filter = {
    status: { $in: ["scheduled", "delayed"] },
    availableSeats: { $gte: passengers },
  };
  if (source) {
    filter.$or = [
      { "source.city": new RegExp(escapeRegex(source), "i") },
      { "source.airport": new RegExp(`^${escapeRegex(source)}$`, "i") },
    ];
  }
  if (destination) {
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { "destination.city": new RegExp(escapeRegex(destination), "i") },
          { "destination.airport": new RegExp(`^${escapeRegex(destination)}$`, "i") },
        ],
      },
    ];
  }
  const range = date ? dateRange(date) : { $gte: new Date(), $lt: new Date("9999-12-31T23:59:59.999Z") };
  range.$gte = new Date(Math.max(range.$gte.getTime(), Date.now()));
  filter.departureTime = range;
  if (travelClass) filter.travelClasses = travelClass;
  return filter;
}

export const searchFlights = asyncHandler(async (req, res) => {
  const { source = "", destination = "", departureDate, returnDate, travelClass } = req.query;
  const passengers = Number(req.query.passengers || 1);
  const validClasses = ["economy", "business", "first"];
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > 9) {
    throw httpError(400, "Passenger count must be between 1 and 9.");
  }
  if (travelClass && !validClasses.includes(travelClass)) {
    throw httpError(400, "Choose economy, business, or first class.");
  }
  if (returnDate && departureDate && returnDate < departureDate) {
    throw httpError(400, "Return date must be on or after the departure date.");
  }

  const flights = await Flight.find(
    buildSearchFilter(source, destination, departureDate, travelClass, passengers)
  ).sort({ departureTime: 1 });

  let returnFlights = [];
  if (returnDate) {
    returnFlights = await Flight.find(
      buildSearchFilter(destination, source, returnDate, travelClass, passengers)
    ).sort({ departureTime: 1 });
  }
  res.json({ flights, returnFlights, tripType: returnDate ? "roundTrip" : "oneWay" });
});

export const getFlight = asyncHandler(async (req, res) => {
  const flight = await Flight.findById(req.params.id);
  if (!flight || flight.status === "inactive") throw httpError(404, "Flight not found.");
  res.json({ flight });
});

export const createFlight = asyncHandler(async (req, res) => {
  const values = makeFlightUpdate(req.body);
  validateFlightDates(values);
  if (!Array.isArray(values.seatLayout) || values.seatLayout.length === 0) {
    throw httpError(400, "Provide a seat layout for at least one travel class.");
  }
  validateLayoutAndFares(values.travelClasses, values.fares, values.seatLayout);
  const definitions = getSeatDefinitions(values.seatLayout);
  values.duration = Math.round(
    (new Date(values.arrivalTime) - new Date(values.departureTime)) / 60000
  );
  values.totalSeats = definitions.length;
  values.availableSeats = definitions.length;
  const flight = await Flight.create(values);
  try {
    await Seat.insertMany(definitions.map((seat) => ({ ...seat, flightId: flight.id })));
  } catch (error) {
    await Flight.deleteOne({ _id: flight.id });
    throw error;
  }
  res.status(201).json({ flight });
});

export const updateFlight = asyncHandler(async (req, res) => {
  const flight = await Flight.findById(req.params.id);
  if (!flight) throw httpError(404, "Flight not found.");
  const values = makeFlightUpdate(req.body);
  const merged = { ...flight.toObject(), ...values };
  validateFlightDates(merged);

  if (values.travelClasses || values.fares || values.seatLayout) {
    validateLayoutAndFares(
      values.travelClasses || flight.travelClasses,
      values.fares || flight.fares,
      values.seatLayout || flight.seatLayout
    );
  }
  if (values.seatLayout) {
    if (!Array.isArray(values.seatLayout)) throw httpError(400, "Provide a valid seat layout.");
    const inventoryLock = await Flight.updateOne(
      { _id: flight.id, inventoryLocked: { $ne: true } },
      { $set: { inventoryLocked: true } }
    );
    if (!inventoryLock.modifiedCount) throw httpError(409, "Seat inventory is currently being updated.");
    try {
      await expireReservations(flight.id);
      const currentInventory = await Flight.findById(flight.id);
      flight.availableSeats = currentInventory.availableSeats;
      flight.totalSeats = currentInventory.totalSeats;
      await replaceInventory(flight, values.seatLayout);
    } finally {
      await Flight.updateOne({ _id: flight.id }, { $set: { inventoryLocked: false } });
    }
    delete values.seatLayout;
  }
  Object.assign(flight, values);
  if (values.departureTime || values.arrivalTime) {
    flight.duration = Math.round(
      (new Date(flight.arrivalTime) - new Date(flight.departureTime)) / 60000
    );
  }
  await flight.save();
  res.json({ flight });
});

export const deactivateFlight = asyncHandler(async (req, res) => {
  const flight = await Flight.findByIdAndUpdate(
    req.params.id,
    { $set: { status: "inactive" } },
    { returnDocument: "after", runValidators: true }
  );
  if (!flight) throw httpError(404, "Flight not found.");
  res.json({ flight });
});
